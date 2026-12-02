// ─── IndexedDB storage for assessment recordings ─────────────────────────────
// Audio blobs are too large for localStorage; metadata lives in localStorage.

import type { AssessmentRecording } from './types'

const DB_NAME = 'bansuri-assessments'
const DB_VERSION = 1
const STORE = 'recordings'
const META_KEY = 'bansuri-assessment-meta'

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE)
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

export async function saveRecordingBlob(id: string, blob: Blob): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    tx.objectStore(STORE).put(blob, id)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

export async function getRecordingBlob(id: string): Promise<Blob | null> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly')
    const req = tx.objectStore(STORE).get(id)
    req.onsuccess = () => resolve((req.result as Blob) ?? null)
    req.onerror = () => reject(req.error)
  })
}

export async function deleteRecordingBlob(id: string): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    tx.objectStore(STORE).delete(id)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

// ─── Metadata index (localStorage) ───────────────────────────────────────────

export function loadAssessmentMeta(): AssessmentRecording[] {
  try {
    const raw = localStorage.getItem(META_KEY)
    return raw ? (JSON.parse(raw) as AssessmentRecording[]) : []
  } catch {
    return []
  }
}

export function saveAssessmentMeta(records: AssessmentRecording[]): void {
  try {
    localStorage.setItem(META_KEY, JSON.stringify(records))
  } catch {
    // best-effort
  }
}

export function addAssessmentRecord(record: AssessmentRecording): AssessmentRecording[] {
  const records = loadAssessmentMeta()
  records.unshift(record)
  // Keep at most 100 records for sanity; blobs for pruned records should be
  // deleted by the caller.
  const pruned = records.slice(0, 100)
  saveAssessmentMeta(pruned)
  return pruned
}

export function deleteAssessmentRecord(id: string): AssessmentRecording[] {
  const records = loadAssessmentMeta().filter((r) => r.id !== id)
  saveAssessmentMeta(records)
  return records
}
