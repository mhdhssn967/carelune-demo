import { create } from 'zustand'
import { collection, doc, setDoc, onSnapshot, query, where } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { useCareStore } from './useCareStore'

let callUnsub = null

function fsWriteCall(callId, payload) {
  try {
    setDoc(doc(db, 'videoCalls', callId), payload, { merge: true }).catch(() => {})
  } catch {}
}

export const useCallStore = create((set, get) => ({
  callOpen: false,
  activeCall: null,
  liveCalls: [],

  initCallSync: () => {
    if (callUnsub) return
    try {
      const q = query(collection(db, 'videoCalls'), where('status', '==', 'live'))
      callUnsub = onSnapshot(
        q,
        snap => {
          const calls = snap.docs.map(d => ({ id: d.id, ...d.data() }))
          const cur = get().activeCall
          const refreshedCur = cur ? calls.find(c => c.id === cur.id) || cur : null
          set({ liveCalls: calls, ...(cur && refreshedCur ? { activeCall: refreshedCur } : {}) })
        },
        () => {}
      )
    } catch {}
  },

  startCall: (info = {}, actor = null) => {
    const roomCode = `cl-meet-${(info?.patientId || 'care').toLowerCase()}-${Date.now().toString(36).slice(-4)}`
    const doctor = info?.doctor || actor?.name || 'Dr. Rahul Menon'
    const patient = info?.patient || 'John Mathew'
    const senior = info?.senior || 'Dr. Michael Thomas'
    const participants = [
      { name: doctor, role: 'Operational Doctor', monitoring: false },
      { name: patient, role: 'Patient', monitoring: false },
      { name: senior, role: 'Senior Doctor', monitoring: true },
      { name: 'Dr. Sarah Wilson', role: 'Super Admin', monitoring: true },
    ]
    const roomDoc = {
      id: roomCode,
      roomCode,
      status: 'live',
      patient,
      patientId: info?.patientId || 'CL-1001',
      doctor,
      senior,
      superAdmin: 'Dr. Sarah Wilson',
      participants,
      messages: [
        {
          sender: 'Carelune WebRTC Bridge',
          role: 'system',
          text: `Monitored room ${roomCode} started. ${senior} & Super Admin notified.`,
          at: new Date().toISOString(),
        },
      ],
      startedAt: new Date().toISOString(),
    }

    set(s => ({
      callOpen: true,
      activeCall: roomDoc,
      liveCalls: [roomDoc, ...s.liveCalls.filter(c => c.id !== roomDoc.id)],
    }))
    fsWriteCall(roomCode, roomDoc)

    useCareStore.getState().logAudit({
      action: 'VIDEO_CALL_STARTED',
      actor: actor?.name || doctor,
      role: actor?.role || 'doctor',
      target: `${patient} (${roomCode})`,
      details: `Started monitored consultation with ${senior} & Super Admin`,
    })
  },

  joinAsMonitor: (callDoc, actor) => {
    const note = {
      sender: actor?.name || 'Supervisor',
      role: actor?.role || 'admin',
      text: `${actor?.name || 'Supervisor'} joined silently in monitoring mode.`,
      at: new Date().toISOString(),
    }
    const updated = {
      ...callDoc,
      messages: [...(callDoc.messages || []), note],
    }
    set({ callOpen: true, activeCall: updated })
    fsWriteCall(callDoc.id, updated)
  },

  sendCallMessage: (text, actor) => {
    const cur = get().activeCall
    if (!cur || !text.trim()) return
    const msg = {
      sender: actor?.name || 'Clinician',
      role: actor?.role || 'doctor',
      text: text.trim(),
      at: new Date().toISOString(),
    }
    const updated = { ...cur, messages: [...(cur.messages || []), msg] }
    set({ activeCall: updated })
    fsWriteCall(cur.id, updated)
  },

  minimizeCall: () => set({ callOpen: false }),

  endCall: actor => {
    const cur = get().activeCall
    if (cur) {
      const ended = { ...cur, status: 'ended', endedAt: new Date().toISOString() }
      fsWriteCall(cur.id, ended)
      useCareStore.getState().logAudit({
        action: 'VIDEO_CALL_ENDED',
        actor: actor?.name || cur.doctor,
        role: actor?.role || 'doctor',
        target: `${cur.patient} (${cur.roomCode})`,
        details: 'Completed monitored video consultation',
      })
    }
    set(s => ({
      callOpen: false,
      activeCall: null,
      liveCalls: cur ? s.liveCalls.filter(c => c.id !== cur.id) : s.liveCalls,
    }))
  },
}))
