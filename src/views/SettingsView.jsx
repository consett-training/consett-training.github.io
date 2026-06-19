import { useState, useMemo } from 'react'
import { Icons } from '../components/Icons'
import { Button, Input, Select } from '../components/UI'

function Toast({ message }) {
  if (!message) return null
  return (
    <div className="fixed bottom-6 right-6 z-50 p-4 bg-black text-white rounded-2xl text-sm font-medium shadow-xl animate-fadeIn flex items-center gap-3">
      {message}
    </div>
  )
}

export default function SettingsView({ trainings, colleagues, departments, actions }) {
  const { addTraining, deleteTraining, addColleague, addDepartment, deleteDepartment } = actions

  const [tName, setTName] = useState('')
  const [tHasExpiry, setTHasExpiry] = useState(true)

  const [cName, setCName] = useState('')
  const [cDept, setCDept] = useState('')

  const [deptName, setDeptName] = useState('')

  const [toast, setToast] = useState('')
  const [toastTimer, setToastTimer] = useState(null)

  const notify = (msg) => {
    if (toastTimer) clearTimeout(toastTimer)
    setToast(msg)
    const t = setTimeout(() => setToast(''), 4000)
    setToastTimer(t)
  }

  const handleAddTraining = async (e) => {
    e.preventDefault()
    if (!tName.trim()) return
    await addTraining({ name: tName.trim(), hasExpiry: tHasExpiry })
    setTName('')
    setTHasExpiry(true)
    notify(`Training type "${tName.trim()}" added`)
  }

  const handleDeleteTraining = async (id, name) => {
    await deleteTraining(id)
    notify(`Deleted training type "${name}". Existing records removed.`)
  }

  const handleAddColleague = async (e) => {
    e.preventDefault()
    if (!cName.trim() || !cDept) return
    await addColleague({ name: cName.trim(), department: cDept })
    notify(`Added colleague "${cName.trim()}"`)
    setCName('')
    setCDept('')
  }

  const handleAddDept = async (e) => {
    e.preventDefault()
    const clean = deptName.trim()
    if (!clean) return
    if (departments.some(d => d.toLowerCase() === clean.toLowerCase()) || clean.toLowerCase() === 'unassigned') {
      notify(`Department "${clean}" already exists`)
      return
    }
    await addDepartment(clean)
    setDeptName('')
    notify(`Added department "${clean}"`)
  }

  const handleDeleteDept = async (dept) => {
    await deleteDepartment(dept)
    notify(`Deleted "${dept}". Affected staff moved to Unassigned.`)
  }

  const deptOptions = useMemo(() => departments.map(d => ({ value: d, label: d })), [departments])

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-black">Configuration</h1>
        <p className="text-gray-500 mt-1 text-sm">Manage training types, departments, and register new staff members.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Training Types */}
        <div className="bg-white border border-gray-100 rounded-[2rem] p-8 shadow-sm">
          <h2 className="text-xl font-bold mb-6">Training Types</h2>
          <form onSubmit={handleAddTraining} className="space-y-4 mb-6">
            <Input label="Training Name" value={tName} onChange={e => setTName(e.target.value)} placeholder="e.g. Advanced First Aid" required />
            <label className="flex items-center gap-3 cursor-pointer select-none">
              <div className="relative flex items-center">
                <input type="checkbox" checked={tHasExpiry} onChange={e => setTHasExpiry(e.target.checked)} className="sr-only peer" />
                <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-black" />
              </div>
              <span className="text-sm font-medium text-gray-700">Certificate has an expiry date</span>
            </label>
            <Button type="submit"><Icons.Plus /> Create Training</Button>
          </form>

          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {trainings.length === 0 && <p className="text-xs text-gray-400 italic">No training types yet.</p>}
            {trainings.map(t => (
              <div key={t.id} className="flex justify-between items-center p-3 rounded-xl border border-gray-100 bg-gray-50/50 hover:border-gray-300 transition-colors">
                <div>
                  <span className="text-sm font-medium">{t.name}</span>
                  <span className="ml-2 text-[10px] text-gray-400 uppercase tracking-wider">{t.hasExpiry ? 'expires' : 'no expiry'}</span>
                </div>
                <button onClick={() => handleDeleteTraining(t.id, t.name)} className="text-red-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition-colors" title="Delete">
                  <Icons.Trash />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Departments */}
        <div className="bg-white border border-gray-100 rounded-[2rem] p-8 shadow-sm">
          <h2 className="text-xl font-bold mb-4">Departments</h2>
          <form onSubmit={handleAddDept} className="flex gap-2 mb-6">
            <div className="flex-1">
              <Input value={deptName} onChange={e => setDeptName(e.target.value)} placeholder="e.g. Tech Support" required />
            </div>
            <Button type="submit" className="self-end shrink-0"><Icons.Plus /> Add</Button>
          </form>
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {departments.length === 0 && <p className="text-xs text-gray-400 italic">No departments yet.</p>}
            {departments.map((dept, i) => {
              const count = colleagues.filter(c => c.department === dept).length
              return (
                <div key={i} className="flex justify-between items-center p-3 rounded-xl border border-gray-100 bg-gray-50/50 hover:border-gray-300 transition-colors">
                  <div>
                    <span className="text-sm font-medium">{dept}</span>
                    <span className="ml-2 text-xs text-gray-400">{count} staff</span>
                  </div>
                  <button onClick={() => handleDeleteDept(dept)} className="text-red-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition-colors" title="Delete">
                    <Icons.Trash />
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Add Colleague */}
      <div className="bg-white border border-gray-100 rounded-[2rem] p-8 shadow-sm">
        <h2 className="text-xl font-bold mb-6">Add New Staff Member</h2>
        <form onSubmit={handleAddColleague} className="grid grid-cols-1 md:grid-cols-3 gap-5 items-end">
          <div>
            <Input label="Full Name" value={cName} onChange={e => setCName(e.target.value)} placeholder="e.g. Jane Doe" required />
          </div>
          <div>
            <Select label="Department" value={cDept} onChange={e => setCDept(e.target.value)} options={deptOptions} required />
          </div>
          <div>
            <Button type="submit" className="w-full"><Icons.Plus /> Add Staff Member</Button>
          </div>
        </form>
      </div>

      {/* Staff overview */}
      <div className="bg-white border border-gray-100 rounded-[2rem] p-8 shadow-sm">
        <h2 className="text-xl font-bold mb-4">All Staff ({colleagues.length})</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-72 overflow-y-auto pr-1">
          {colleagues.length === 0 && <p className="text-xs text-gray-400 italic">No staff registered yet.</p>}
          {colleagues.map(c => (
            <div key={c.id} className="flex justify-between items-center p-3 rounded-xl border border-gray-100 bg-gray-50/50">
              <div>
                <div className="text-sm font-semibold">{c.name}</div>
                <div className="text-xs text-gray-400">{c.department} · {(c.trainings ?? []).length} record{(c.trainings ?? []).length !== 1 ? 's' : ''}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Toast message={toast} />
    </div>
  )
}
