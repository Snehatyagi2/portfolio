import React, { useEffect, useRef } from 'react';
import { voiceEngine } from '../lib/voiceEngine';
import type { CloneStatus } from './CloneWebGLScene';

interface InteractiveCloneHeadProps {
  status: CloneStatus;
  className?: string;
}

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

// Renders clone-head.png with:
// 1. Body/shoulders completely STILL (no floating)
// 2. Subtle neck & head-only movement while talking (masked cleanly above collar y < 0.63)
// 3. Real-time lip movement synced to voice energy while talking
// 4. Subtle eye pupils following the cursor ONLY when NOT talking
const FRAG = `
precision highp float;
varying vec2 vUv;

uniform sampler2D uTex;
uniform vec2 uLook;       // -0.5..0.5 cursor offset
uniform float uTime;
uniform float uMouthOpen; // 0..1 live speech formant energy
uniform float uAudio;     // 0..1 live RMS amplitude
uniform float uSpeaking;  // 0..1 smoothed speaking flag
uniform vec2 uHeadTilt;   // x = yaw shift, y = nod shift (ONLY active while speaking)

void main() {
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);

  // Mask so ONLY head & neck move (shoulders below y=0.65 stay 100% still!)
  float headNeckMask = smoothstep(0.67, 0.52, uv.y);
  vec2 headPivot = vec2(0.5, 0.62);
  vec2 p = uv - headPivot;

  // Subtle conversational head/neck tilt & nod while talking (organic, non-robotic)
  float angle = uHeadTilt.x * 0.028 * headNeckMask * uSpeaking;
  float ca = cos(angle);
  float sa = sin(angle);
  vec2 rotP = vec2(p.x * ca - p.y * sa, p.x * sa + p.y * ca);
  vec2 baseUv = headPivot + rotP + vec2(uHeadTilt.x * 0.008, uHeadTilt.y * 0.009) * headNeckMask * uSpeaking;

  // Real iris/pupil UV gaze shift inside the eye sockets when NOT talking
  float idleWeight = 1.0 - smoothstep(0.05, 0.35, uSpeaking);
  vec2 gaze = clamp(uLook, vec2(-0.5), vec2(0.5)) * vec2(0.013, 0.008) * idleWeight;
  vec2 leftEyeC = vec2(0.422, 0.342);
  vec2 rightEyeC = vec2(0.578, 0.342);
  float eyeMaskL = exp(-dot((baseUv - leftEyeC) * vec2(1.0, 1.55), (baseUv - leftEyeC) * vec2(1.0, 1.55)) * 1800.0);
  float eyeMaskR = exp(-dot((baseUv - rightEyeC) * vec2(1.0, 1.55), (baseUv - rightEyeC) * vec2(1.0, 1.55)) * 1800.0);
  baseUv -= gaze * (eyeMaskL + eyeMaskR);

  // Localized lip & lower-jaw articulation while speaking
  vec2 mouthCenter = vec2(0.5, 0.525);
  vec2 m = baseUv - mouthCenter;
  float lipMask = exp(-((m.x * m.x) / 0.0046 + (m.y * m.y) / 0.00095));
  float jawMask = exp(-((m.x * m.x) / 0.011 + pow(max(0.0, baseUv.y - 0.56), 2.0) / 0.0045)) * step(0.50, baseUv.y);

  float openAmt = uMouthOpen * uSpeaking;
  vec2 warpedUv = baseUv;
  if (m.y < 0.0) {
    warpedUv.y += openAmt * 0.010 * lipMask;
  } else {
    warpedUv.y -= openAmt * 0.022 * lipMask;
  }
  warpedUv.y -= openAmt * 0.007 * jawMask;

  vec3 col = texture2D(uTex, clamp(warpedUv, 0.0, 1.0)).rgb;
  float luma = dot(col, vec3(0.299, 0.587, 0.114));

  // Inner dark oral cavity shadow + subtle inner lip shimmer when speaking
  float cavityDist = (m.x * m.x) / (0.0020 + openAmt * 0.0012) + (m.y * m.y) / max(0.00001, (0.00008 + openAmt * 0.00075));
  float cavity = exp(-cavityDist * 2.2) * smoothstep(0.04, 0.25, openAmt);
  col *= (1.0 - cavity * 0.85);

  float lipEdge = exp(-pow(abs(cavityDist - 0.85), 2.0) * 6.0) * openAmt;
  col += vec3(0.58, 0.85, 0.98) * lipEdge * (0.28 + uAudio * 0.42);

  // Complete background knockout: pure black pixels -> alpha 0
  float radialEdge = smoothstep(0.5, 0.43, length(uv - vec2(0.5, 0.48)));
  float fgAlpha = smoothstep(0.015, 0.095, luma) * radialEdge;

  gl_FragColor = vec4(col, fgAlpha);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

export const InteractiveCloneHead: React.FC<InteractiveCloneHeadProps> = ({
  status,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const statusRef = useRef<CloneStatus>(status);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: false,
      antialias: true,
    });
    if (!gl) return;

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };
    img.src = '/clone-head.png';

    const uLook = gl.getUniformLocation(prog, 'uLook');
    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uMouthOpen = gl.getUniformLocation(prog, 'uMouthOpen');
    const uAudio = gl.getUniformLocation(prog, 'uAudio');
    const uSpeaking = gl.getUniformLocation(prog, 'uSpeaking');
    const uHeadTilt = gl.getUniformLocation(prog, 'uHeadTilt');

    const pointer = { tx: 0, ty: 0, x: 0, y: 0 };
    let smoothMouth = 0;
    let smoothAudio = 0;
    let smoothSpeaking = 0;
    let animId = 0;
    const start = performance.now();

    const onPointerMove = (e: PointerEvent) => {
      pointer.tx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
      pointer.ty = e.clientY / Math.max(1, window.innerHeight) - 0.5;
    };

    const onPointerLeave = () => {
      pointer.tx = 0;
      pointer.ty = 0;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);

    const render = (now: number) => {
      const t = (now - start) * 0.001;
      const current = statusRef.current;

      pointer.x += (pointer.tx - pointer.x) * 0.1;
      pointer.y += (pointer.ty - pointer.y) * 0.1;

      const isSpeaking = current === 'SPEAKING' ? 1.0 : 0.0;
      smoothSpeaking += (isSpeaking - smoothSpeaking) * 0.14;

      const { rms, mid } = voiceEngine.getEnergy();
      const targetMouth =
        current === 'SPEAKING'
          ? Math.max(mid, rms * 0.85, 0.08 + Math.abs(Math.sin(t * 9.5)) * 0.16)
          : 0;
      smoothMouth += (targetMouth - smoothMouth) * 0.28;
      smoothAudio += (rms - smoothAudio) * 0.24;

      // Organic human-like conversational head motion (prosody-driven, non-repetitive)
      const organicDrift = Math.sin(t * 0.73) * 0.5 + Math.sin(t * 1.31 + 1.4) * 0.3 + Math.sin(t * 0.41 + 2.7) * 0.2;
      const headYaw = current === 'SPEAKING' ? organicDrift * (0.35 + smoothAudio * 0.55) : 0;
      const headNod = current === 'SPEAKING' ? (smoothMouth - 0.12) * 0.75 + Math.sin(t * 1.15) * 0.15 : 0;

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      gl.uniform2f(uLook, pointer.x, pointer.y);
      gl.uniform1f(uTime, t);
      gl.uniform1f(uMouthOpen, Math.min(1, smoothMouth));
      gl.uniform1f(uAudio, Math.min(1, smoothAudio));
      gl.uniform1f(uSpeaking, smoothSpeaking);
      gl.uniform2f(uHeadTilt, headYaw, headNod);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    };
  }, []);

  return (
    <div className={`relative select-none ${className}`}>
      <canvas
        ref={canvasRef}
        width={512}
        height={512}
        className="h-full w-full object-contain"
        aria-label="Interactive AI clone"
      />
    </div>
  );
};
