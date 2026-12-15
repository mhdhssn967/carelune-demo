import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { storage } from './firebase'

function withTimeout(promise, ms = 4000) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('Storage bucket timeout')), ms)),
  ])
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(String(reader.result || ''))
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

// Generates a lightweight playable 1-second clinical tone WAV Blob when a device has no hardware microphone
export function createFallbackAudioBlob() {
  const sampleRate = 8000
  const numSamples = 8000
  const buffer = new ArrayBuffer(44 + numSamples * 2)
  const view = new DataView(buffer)
  const writeStr = (off, s) => {
    for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i))
  }
  writeStr(0, 'RIFF')
  view.setUint32(4, 36 + numSamples * 2, true)
  writeStr(8, 'WAVE')
  writeStr(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  writeStr(36, 'data')
  view.setUint32(40, numSamples * 2, true)

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate
    const env = Math.exp(-3 * t)
    const sample = Math.sin(2 * Math.PI * 523.25 * t) * 0.35 * env
    view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, sample)) * 0x7fff, true)
  }
  return new Blob([buffer], { type: 'audio/wav' })
}

export async function uploadVoiceNoteBlob({ patientId, planId, taskId, phase, blob }) {
  const ext = blob.type.includes('wav') ? 'wav' : 'webm'
  const path = `voice-notes/${patientId}/${planId}/${taskId || 'task'}/${phase}_${Date.now()}.${ext}`
  try {
    const storageRef = ref(storage, path)
    await withTimeout(uploadBytes(storageRef, blob, { contentType: blob.type || 'audio/webm' }), 4000)
    const url = await withTimeout(getDownloadURL(storageRef), 3000)
    return { url, path, mode: 'firebase-storage' }
  } catch (err) {
    // Graceful fallback while Firebase Storage bucket is pending activation in console
    const dataUrl = await blobToDataUrl(blob)
    return { url: dataUrl, path, mode: 'firestore-inline-fallback', warning: err?.message }
  }
}

export async function uploadPatientDocument(patientId, file) {
  const path = `documents/${patientId}/${Date.now()}_${file.name}`
  try {
    const storageRef = ref(storage, path)
    await withTimeout(uploadBytes(storageRef, file), 4000)
    const url = await withTimeout(getDownloadURL(storageRef), 3000)
    return { url, path, mode: 'firebase-storage' }
  } catch {
    return { url: `#local-${encodeURIComponent(file.name)}`, path, mode: 'firestore-metadata-fallback' }
  }
}
