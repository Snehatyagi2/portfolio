import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface CloneHead3DProps {
  status: 'IDLE' | 'LISTENING' | 'THINKING' | 'SPEAKING';
  pointerRef: React.MutableRefObject<{ nx: number; ny: number }>;
  className?: string;
}

// Custom Fresnel + chromatic-dispersion smoked-glass shader matching the uploaded reference sheet:
// Pure dark translucent interior so the stars & wave ribbons pass behind seamlessly,
// crisp silver-white contour edge, and subtle iridescent rainbow refraction on rims & speaking lips.
const glassVertexShader = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;
  uniform float uTime;
  uniform float uSpeak;
  uniform float uBlink;

  void main() {
    vec3 p = position;
    vLocalPos = p;

    // Gentle speaking-driven displacement right around the lips & lower jaw
    float mouthMask = exp(-pow((p.y + 0.255) / 0.13, 2.0)) * exp(-pow(p.x / 0.24, 2.0)) * smoothstep(0.25, 0.65, p.z);
    float jawDrop = smoothstep(-0.22, -0.58, p.y) * smoothstep(0.05, 0.55, p.z);
    p.y -= jawDrop * uSpeak * 0.055;
    p.z += mouthMask * sin(uTime * 11.0) * uSpeak * 0.014;

    // Subtle upper-eyelid blink depression when blinking
    float eyeY = abs(p.y - 0.145);
    float eyeX = min(abs(p.x - 0.235), abs(p.x + 0.235));
    float lidMask = exp(-pow(eyeY / 0.065, 2.0)) * exp(-pow(eyeX / 0.11, 2.0)) * smoothstep(0.35, 0.68, p.z);
    p.y -= lidMask * uBlink * 0.018;

    vec4 worldPos = modelMatrix * vec4(p, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const glassFragmentShader = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;
  uniform float uTime;
  uniform float uSpeak;
  uniform float uListen;
  uniform float uPointerX;
  uniform float uPointerY;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(vViewDir);
    float ndotv = clamp(dot(N, V), 0.0, 1.0);

    // Sharp outer Fresnel silhouette + softer inner contour sheen
    float fresnel = pow(1.0 - ndotv, 2.6);
    float rimSharp = pow(1.0 - ndotv, 5.2);

    // Subtle chromatic dispersion across top crown, temples, and cheeks
    float angle = atan(N.y, N.x) + uTime * 0.18 + uPointerX * 0.8 + uPointerY * 0.4;
    vec3 irid = vec3(
      0.5 + 0.5 * sin(angle * 2.0 + 0.0),
      0.5 + 0.5 * sin(angle * 2.0 + 2.1),
      0.5 + 0.5 * sin(angle * 2.0 + 4.2)
    );

    // Dark obsidian smoked-glass core lighting (calm & sculptural, matching reference frames 12–33)
    vec3 keyDir = normalize(vec3(0.25 + uPointerX * 0.3, 0.85, 0.75));
    vec3 fillDir = normalize(vec3(-0.7, 0.25, 0.5));
    float keySpec = pow(max(dot(reflect(-keyDir, N), V), 0.0), 28.0);
    float fillSpec = pow(max(dot(reflect(-fillDir, N), V), 0.0), 14.0);
    float diff = max(dot(N, keyDir), 0.0);

    // Subtle forehead/crown iridescent sheen matching reference contact sheet
    float crownMask = smoothstep(0.32, 0.86, vLocalPos.y) * smoothstep(0.0, 0.6, vLocalPos.z + 0.25);
    float mouthMask = exp(-pow((vLocalPos.y + 0.255) / 0.11, 2.0)) * exp(-pow(vLocalPos.x / 0.22, 2.0)) * smoothstep(0.3, 0.7, vLocalPos.z);

    vec3 baseCol = vec3(0.045, 0.048, 0.056) + vec3(0.09, 0.095, 0.11) * diff;
    vec3 rimCol = mix(vec3(0.76, 0.8, 0.86), irid, 0.34 + crownMask * 0.45 + uListen * 0.18);
    vec3 speakLipGlow = irid * mouthMask * uSpeak * 0.85;

    vec3 color = baseCol
      + rimCol * fresnel * (0.72 + uListen * 0.2)
      + vec3(0.95, 0.97, 1.0) * rimSharp * 0.85
      + vec3(0.85, 0.9, 1.0) * keySpec * 0.45
      + irid * fillSpec * 0.22
      + irid * crownMask * fresnel * 0.52
      + speakLipGlow;

    // Fade softly at very bottom of jaw/neck so there is zero hard cut or box
    float bottomFade = smoothstep(-0.98, -0.58, vLocalPos.y);
    float alpha = (0.34 + fresnel * 0.66 + rimSharp * 0.25 + mouthMask * uSpeak * 0.3) * bottomFade;

    gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.96));
  }
`;

export const CloneHead3D: React.FC<CloneHead3DProps> = ({ status, pointerRef, className = '' }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const statusRef = useRef(status);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const width = container.clientWidth || 320;
    const height = container.clientHeight || 360;

    const camera = new THREE.PerspectiveCamera(31, width / height, 0.1, 100);
    camera.position.set(0, 0.02, 3.85);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    container.appendChild(renderer.domElement);

    const uniforms = {
      uTime: { value: 0 },
      uSpeak: { value: 0 },
      uListen: { value: 0 },
      uBlink: { value: 0 },
      uPointerX: { value: 0 },
      uPointerY: { value: 0 },
    };

    const glassMat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: glassVertexShader,
      fragmentShader: glassFragmentShader,
      transparent: true,
      depthWrite: true,
    });

    const contourLineMat = new THREE.MeshBasicMaterial({
      color: 0xd4dbe6,
      transparent: true,
      opacity: 0.42,
    });

    const eyelidMat = new THREE.MeshBasicMaterial({
      color: 0x0b0d12,
      transparent: true,
      opacity: 0.92,
    });

    const eyeInteriorMat = new THREE.MeshBasicMaterial({
      color: 0x161922,
      transparent: true,
      opacity: 0.88,
    });

    const pupilMat = new THREE.MeshBasicMaterial({
      color: 0x9ca7ba,
      transparent: true,
      opacity: 0.72,
    });

    // Neck pivot anchored at base — body stays stiff (NO shoulders, NO box, NO vertical float)
    const neckPivot = new THREE.Group();
    neckPivot.position.set(0, -0.52, 0);
    scene.add(neckPivot);

    // Minimal subtle neck taper fading softly underneath the jaw
    const neckGeo = new THREE.CylinderGeometry(0.24, 0.3, 0.45, 32, 8, true);
    const neckMesh = new THREE.Mesh(neckGeo, glassMat);
    neckMesh.position.set(0, -0.1, -0.12);
    neckPivot.add(neckMesh);

    // Head pivot (calm idle, subtle organic prosody only when speaking)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.56, 0.02);
    neckPivot.add(headGroup);

    // High-resolution sculpted human face/head geometry matching the smooth smoked-glass mask in the reference
    const faceGeo = new THREE.SphereGeometry(0.76, 72, 64);
    const pos = faceGeo.attributes.position;
    for (let i = 0; i < pos.count; i += 1) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);

      // Human cranial proportions (smooth tall oval matching reference)
      y *= 1.18;
      x *= 0.83;
      z *= 0.92;

      // Narrow temples slightly and soften forehead
      if (y > 0.25 && z > 0.0) {
        x *= 1.0 - Math.min(0.08, (y - 0.25) * 0.12);
      }

      // Smooth cheekbones
      const cheekMask =
        Math.exp(-Math.pow((y - 0.0) / 0.2, 2)) *
        Math.exp(-Math.pow((Math.abs(x) - 0.34) / 0.16, 2)) *
        THREE.MathUtils.smoothstep(z, 0.18, 0.58);
      z += cheekMask * 0.055;

      // Taper jaw and chin smoothly into a sculpted egg-oval
      if (y < -0.08) {
        const t = Math.min(1, (-0.08 - y) / 0.82);
        x *= 1.0 - t * 0.36;
        if (z > 0) z *= 1.0 - t * 0.14;
      }

      // Subtle brow ridge
      if (y > 0.18 && y < 0.32 && z > 0.35) {
        const brow = Math.exp(-Math.pow((y - 0.245) / 0.06, 2)) * Math.exp(-Math.pow(x / 0.38, 2));
        z += brow * 0.048;
      }

      // Recessed orbital eye sockets (matching reference smoked-glass mask)
      const leftEyeDist = Math.hypot((x + 0.225) / 0.135, (y - 0.135) / 0.082);
      const rightEyeDist = Math.hypot((x - 0.225) / 0.135, (y - 0.135) / 0.082);
      const eyeSocket = Math.max(0, 1 - Math.min(leftEyeDist, rightEyeDist));
      if (z > 0.25 && eyeSocket > 0) {
        z -= Math.pow(eyeSocket, 1.8) * 0.095;
      }

      // Sculpted nose bridge + tip + soft nostrils
      if (y > -0.18 && y < 0.23 && z > 0.32) {
        const bridge =
          Math.exp(-Math.pow(x / 0.062, 2)) *
          THREE.MathUtils.smoothstep(y, -0.16, 0.02) *
          (1.0 - THREE.MathUtils.smoothstep(y, 0.12, 0.26));
        const tip = Math.exp(-Math.pow(x / 0.078, 2) - Math.pow((y + 0.095) / 0.058, 2));
        const wingL = Math.exp(-Math.pow((x + 0.085) / 0.042, 2) - Math.pow((y + 0.115) / 0.036, 2));
        const wingR = Math.exp(-Math.pow((x - 0.085) / 0.042, 2) - Math.pow((y + 0.115) / 0.036, 2));
        z += bridge * 0.095 + tip * 0.078 + (wingL + wingR) * 0.032;
      }

      // Subtle philtrum groove above upper lip
      if (y > -0.24 && y < -0.12 && z > 0.35) {
        const phil = Math.exp(-Math.pow(x / 0.038, 2) - Math.pow((y + 0.18) / 0.05, 2));
        z -= phil * 0.018;
      }

      // Sculpted subtle upper & lower lips
      if (y > -0.35 && y < -0.19 && z > 0.35) {
        const lipSpan = Math.exp(-Math.pow(x / 0.165, 2));
        const upperL = Math.exp(-Math.pow((y + 0.232) / 0.024, 2)) * lipSpan;
        const lowerL = Math.exp(-Math.pow((y + 0.285) / 0.028, 2)) * lipSpan * 0.9;
        const partLine = Math.exp(-Math.pow((y + 0.258) / 0.012, 2)) * lipSpan;
        z += upperL * 0.036 + lowerL * 0.034 - partLine * 0.022;
      }

      // Soft chin pad
      if (y < -0.32 && y > -0.56 && z > 0.28) {
        const chinPad = Math.exp(-Math.pow(x / 0.14, 2) - Math.pow((y + 0.44) / 0.09, 2));
        z += chinPad * 0.038;
      }

      pos.setXYZ(i, x, y, z);
    }
    faceGeo.computeVertexNormals();

    const faceMesh = new THREE.Mesh(faceGeo, glassMat);
    headGroup.add(faceMesh);

    // Subtle sculpted brow contours (thin chrome lines, calm expression)
    const makeBrow = (xOff: number, tilt: number) => {
      const geo = new THREE.CapsuleGeometry(0.012, 0.175, 6, 12);
      geo.rotateZ(Math.PI / 2);
      const mesh = new THREE.Mesh(geo, contourLineMat);
      mesh.position.set(xOff, 0.262, 0.565);
      mesh.rotation.z = tilt;
      mesh.scale.set(1, 0.55, 0.55);
      headGroup.add(mesh);
    };
    makeBrow(-0.225, 0.06);
    makeBrow(0.225, -0.06);

    // Subtle almond eyes + real blinking upper/lower eyelids + gaze-tracking irises
    const makeEye = (xOff: number) => {
      const group = new THREE.Group();
      group.position.set(xOff, 0.138, 0.515);

      const eyeBase = new THREE.Mesh(new THREE.SphereGeometry(0.072, 20, 16), eyeInteriorMat);
      eyeBase.scale.set(1.22, 0.6, 0.35);
      group.add(eyeBase);

      const gazeGroup = new THREE.Group();
      const iris = new THREE.Mesh(new THREE.RingGeometry(0.016, 0.034, 24), pupilMat);
      iris.position.set(0, 0, 0.028);
      gazeGroup.add(iris);
      const pupilDot = new THREE.Mesh(
        new THREE.CircleGeometry(0.017, 18),
        new THREE.MeshBasicMaterial({ color: 0x050608 })
      );
      pupilDot.position.set(0, 0, 0.029);
      gazeGroup.add(pupilDot);
      group.add(gazeGroup);

      // Eyelid curtains that smoothly close every 2–4 seconds
      const upperLid = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.06), eyelidMat);
      upperLid.position.set(0, 0.052, 0.034);
      group.add(upperLid);

      const lowerLid = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.045), eyelidMat);
      lowerLid.position.set(0, -0.048, 0.034);
      group.add(lowerLid);

      headGroup.add(group);
      return { gazeGroup, upperLid, lowerLid };
    };

    const leftEye = makeEye(-0.222);
    const rightEye = makeEye(0.222);

    // Subtle dark oral parting line & lip shimmer opening when speaking
    const mouthCavity = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 22, 12),
      new THREE.MeshBasicMaterial({ color: 0x040507, transparent: true, opacity: 0.92 })
    );
    mouthCavity.position.set(0, -0.258, 0.625);
    mouthCavity.scale.set(1.18, 0.08, 0.16);
    headGroup.add(mouthCavity);

    const lipGlowMat = new THREE.MeshBasicMaterial({
      color: 0x8be9fd,
      transparent: true,
      opacity: 0.0,
    });
    const lowerLipEdge = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.14, 4, 12), lipGlowMat);
    lowerLipEdge.geometry.rotateZ(Math.PI / 2);
    lowerLipEdge.position.set(0, -0.282, 0.642);
    headGroup.add(lowerLipEdge);

    // Subtle jawline rim curve hint (pure elegance, zero boxy outline)
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 320;
      const h = container.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const smooth = { nx: 0, ny: 0 };
    let speakLevel = 0;
    let listenLevel = 0;
    let blinkVal = 0;
    let nextBlinkAt = performance.now() + 2400 + Math.random() * 1400;
    let blinkPhaseStart = -1;
    let doubleBlinkPending = false;
    let rafId = 0;
    const startTime = performance.now();

    const animate = (now: number) => {
      const t = (now - startTime) / 1000;
      const target = pointerRef.current;
      smooth.nx += (target.nx - smooth.nx) * 0.065;
      smooth.ny += (target.ny - smooth.ny) * 0.065;

      const s = statusRef.current;
      const speaking = s === 'SPEAKING';
      const listening = s === 'LISTENING';

      speakLevel += ((speaking ? 1 : 0) - speakLevel) * 0.1;
      listenLevel += ((listening ? 1 : 0) - listenLevel) * 0.08;

      // Natural human blinking every 2–4 seconds (with occasional natural double-blink)
      if (blinkPhaseStart < 0 && now >= nextBlinkAt) {
        blinkPhaseStart = now;
        doubleBlinkPending = Math.random() < 0.18;
      }
      if (blinkPhaseStart >= 0) {
        const elapsed = (now - blinkPhaseStart) / 1000;
        const duration = 0.155; // realistic human blink (~155ms)
        if (elapsed <= duration) {
          blinkVal = Math.sin((elapsed / duration) * Math.PI);
        } else {
          blinkVal = 0;
          blinkPhaseStart = -1;
          if (doubleBlinkPending) {
            doubleBlinkPending = false;
            nextBlinkAt = now + 220;
          } else {
            nextBlinkAt = now + 2000 + Math.random() * 2000; // 2–4 seconds
          }
        }
      } else {
        blinkVal = 0;
      }

      // Apply upper & lower eyelid closure
      const uLidY = 0.052 - blinkVal * 0.036;
      const lLidY = -0.048 + blinkVal * 0.025;
      leftEye.upperLid.position.y = uLidY;
      rightEye.upperLid.position.y = uLidY;
      leftEye.lowerLid.position.y = lLidY;
      rightEye.lowerLid.position.y = lLidY;

      // Eyes smoothly follow cursor gaze
      const gx = smooth.nx * 0.028;
      const gy = -smooth.ny * 0.016;
      leftEye.gazeGroup.position.set(gx, gy, 0);
      rightEye.gazeGroup.position.set(gx, gy, 0);

      // Calm, grounded neck & head movement:
      // Idle/Listening: neck + head softly track cursor
      // Speaking: calm, composed micro-nods & slow yaw drift
      const targetNeckY = speaking
        ? Math.sin(t * 0.85) * 0.065 + smooth.nx * 0.18
        : smooth.nx * 0.34;
      const targetNeckX = speaking
        ? Math.sin(t * 1.4) * 0.032 + smooth.ny * 0.1
        : smooth.ny * 0.18;
      neckPivot.rotation.y += (targetNeckY - neckPivot.rotation.y) * 0.07;
      neckPivot.rotation.x += (targetNeckX - neckPivot.rotation.x) * 0.07;

      const targetHeadX = speaking ? Math.sin(t * 3.1) * 0.026 + Math.sin(t * 1.6) * 0.016 : 0;
      const targetHeadZ = speaking ? Math.sin(t * 1.2) * 0.018 : smooth.nx * 0.04;
      headGroup.rotation.x += (targetHeadX - headGroup.rotation.x) * 0.09;
      headGroup.rotation.z += (targetHeadZ - headGroup.rotation.z) * 0.08;

      // Natural calm lip articulation matching human speech rhythm
      const syllable = speaking
        ? Math.max(
            0,
            Math.sin(t * 8.4) * 0.5 + Math.sin(t * 13.1) * 0.25 + Math.sin(t * 3.6) * 0.35
          )
        : 0;

      mouthCavity.scale.y = 0.06 + syllable * 0.58;
      mouthCavity.scale.x = 1.16 - syllable * 0.12;
      mouthCavity.position.y = -0.258 - syllable * 0.01;
      lowerLipEdge.position.y = -0.282 - syllable * 0.02;
      lipGlowMat.opacity = syllable * 0.28;

      // Update Fresnel smoked-glass shader uniforms
      uniforms.uTime.value = t;
      uniforms.uSpeak.value = speakLevel * (0.45 + syllable * 0.75);
      uniforms.uListen.value = listenLevel;
      uniforms.uBlink.value = blinkVal;
      uniforms.uPointerX.value = smooth.nx;
      uniforms.uPointerY.value = smooth.ny;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      glassMat.dispose();
      faceGeo.dispose();
      neckGeo.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [pointerRef]);

  return (
    <div
      ref={containerRef}
      className={`pointer-events-none select-none ${className}`}
      aria-label="Interactive smoked-glass 3D clone of Tyagi"
    />
  );
};
