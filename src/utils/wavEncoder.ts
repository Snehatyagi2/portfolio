export function encodeWav(samples: Float32Array[], sourceSampleRate: number, targetSampleRate = 16000): Blob {
  let totalLength = 0;
  for (const s of samples) totalLength += s.length;
  const merged = new Float32Array(totalLength);
  let offset = 0;
  for (const s of samples) {
    merged.set(s, offset);
    offset += s.length;
  }

  // Downsample to 16kHz mono PCM for Sarvam saaras:v4
  const ratio = sourceSampleRate / targetSampleRate;
  const outLength = Math.max(1, Math.floor(merged.length / ratio));
  const pcm = new Int16Array(outLength);
  for (let i = 0; i < outLength; i += 1) {
    const start = Math.floor(i * ratio);
    const end = Math.min(merged.length, Math.floor((i + 1) * ratio));
    let sum = 0;
    let count = 0;
    for (let j = start; j < end; j += 1) {
      sum += merged[j];
      count += 1;
    }
    const val = Math.max(-1, Math.min(1, count > 0 ? sum / count : 0));
    pcm[i] = val < 0 ? val * 0x8000 : val * 0x7fff;
  }

  const buffer = new ArrayBuffer(44 + pcm.length * 2);
  const view = new DataView(buffer);
  const writeStr = (pos: number, str: string) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(pos + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + pcm.length * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, targetSampleRate, true);
  view.setUint32(28, targetSampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, pcm.length * 2, true);

  let p = 44;
  for (let i = 0; i < pcm.length; i += 1, p += 2) {
    view.setInt16(p, pcm[i], true);
  }
  return new Blob([buffer], { type: 'audio/wav' });
}
