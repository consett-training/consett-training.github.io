import { useEffect, useState, useCallback } from 'react'
import {
  collection, doc,
  onSnapshot,
  addDoc, setDoc, deleteDoc, updateDoc,
  getDocs, writeBatch,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '../firebase'
import { INITIAL_DEPARTMENTS, INITIAL_TRAININGS, INITIAL_COLLEAGUES } from '../data/defaults'

// Seed Firestore with default data if collections are empty
async function seedIfEmpty() {
  const batch = writeBatch(db)
  let seeded = false

  const tSnap = await getDocs(collection(db, 'trainings'))
  if (tSnap.empty) {
    INITIAL_TRAININGS.forEach(t => {
      batch.set(doc(db, 'trainings', t.id), { name: t.name, hasExpiry: t.hasExpiry })
    })
    seeded = true
  }

  const cSnap = await getDocs(collection(db, 'colleagues'))
  if (cSnap.empty) {
    INITIAL_COLLEAGUES.forEach(c => {
      batch.set(doc(db, 'colleagues', c.id), {
        name: c.name,
        department: c.department,
        trainings: c.trainings,
      })
    })
    seeded = true
  }

  const dSnap = await getDocs(collection(db, 'config'))
  if (dSnap.empty) {
    batch.set(doc(db, 'config', 'departments'), { list: INITIAL_DEPARTMENTS })
    seeded = true
  }

  if (seeded) await batch.commit()
}

export function useFirestoreData() {
  const [trainings, setTrainings] = useState([])
  const [colleagues, setColleagues] = useState([])
  const [departments, setDepartments] = useState([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    seedIfEmpty()

    const unsubT = onSnapshot(collection(db, 'trainings'), snap => {
      setTrainings(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    })

    const unsubC = onSnapshot(collection(db, 'colleagues'), snap => {
      setColleagues(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    })

    const unsubD = onSnapshot(doc(db, 'config', 'departments'), snap => {
      if (snap.exists()) setDepartments(snap.data().list ?? [])
    })

    // Mark ready after first data arrives
    const timer = setTimeout(() => setReady(true), 800)

    return () => {
      unsubT()
      unsubC()
      unsubD()
      clearTimeout(timer)
    }
  }, [])

  // --- Trainings ---
  const addTraining = useCallback(async ({ name, hasExpiry }) => {
    await addDoc(collection(db, 'trainings'), { name, hasExpiry })
  }, [])

  const deleteTraining = useCallback(async (id) => {
    await deleteDoc(doc(db, 'trainings', id))
    // Remove that training from all colleagues
    const snap = await getDocs(collection(db, 'colleagues'))
    const batch = writeBatch(db)
    snap.docs.forEach(d => {
      const c = d.data()
      const filtered = (c.trainings ?? []).filter(t => t.trainingId !== id)
      if (filtered.length !== (c.trainings ?? []).length) {
        batch.update(doc(db, 'colleagues', d.id), { trainings: filtered })
      }
    })
    await batch.commit()
  }, [])

  // --- Colleagues ---
  const addColleague = useCallback(async ({ name, department }) => {
    await addDoc(collection(db, 'colleagues'), { name, department, trainings: [] })
  }, [])

  const updateColleague = useCallback(async (id, data) => {
    await updateDoc(doc(db, 'colleagues', id), data)
  }, [])

  const deleteColleague = useCallback(async (id) => {
    await deleteDoc(doc(db, 'colleagues', id))
  }, [])

  const addTrainingRecord = useCallback(async (colleagueId, record) => {
    const snap = await getDocs(collection(db, 'colleagues'))
    const cdoc = snap.docs.find(d => d.id === colleagueId)
    if (!cdoc) return
    const existing = cdoc.data().trainings ?? []
    await updateDoc(doc(db, 'colleagues', colleagueId), {
      trainings: [...existing, record],
    })
  }, [])

  const removeTrainingRecord = useCallback(async (colleagueId, recordId) => {
    const snap = await getDocs(collection(db, 'colleagues'))
    const cdoc = snap.docs.find(d => d.id === colleagueId)
    if (!cdoc) return
    const updated = (cdoc.data().trainings ?? []).filter(t => t.id !== recordId)
    await updateDoc(doc(db, 'colleagues', colleagueId), { trainings: updated })
  }, [])

  // --- Departments ---
  const setDepartmentList = useCallback(async (list) => {
    await setDoc(doc(db, 'config', 'departments'), { list })
  }, [])

  const addDepartment = useCallback(async (name) => {
    await setDoc(doc(db, 'config', 'departments'), { list: [...departments, name] })
  }, [departments])

  const deleteDepartment = useCallback(async (name) => {
    const newList = departments.filter(d => d !== name)
    await setDoc(doc(db, 'config', 'departments'), { list: newList })
    // Move affected colleagues to Unassigned
    const snap = await getDocs(collection(db, 'colleagues'))
    const batch = writeBatch(db)
    snap.docs.forEach(d => {
      if (d.data().department === name) {
        batch.update(doc(db, 'colleagues', d.id), { department: 'Unassigned' })
      }
    })
    await batch.commit()
  }, [departments])

  return {
    trainings, colleagues, departments, ready,
    addTraining, deleteTraining,
    addColleague, updateColleague, deleteColleague,
    addTrainingRecord, removeTrainingRecord,
    addDepartment, deleteDepartment, setDepartmentList,
  }
}
