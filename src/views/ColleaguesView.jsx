import { useState, useEffect, useMemo } from 'react'
import { Icons } from '../components/Icons'
import { Button, Input, Select } from '../components/UI'

function formatDate(iso) {
  if (!iso) return '—'
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}

export default function ColleaguesView({ colleagues, trainings, departments, actions }) {
  const { updateColleague, deleteColleague, addTrainingRecord, removeTrainingRecord } = actions

  const [selectedId, setSelectedId] = useState(null)
  const [isAddingTraining, setIsAddingTraining] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [search, setSearch] = useState('')
  const [saving, setSaving] = useState(false)

  const [newTId, setNewTId] = useState('')
  const [newTCompleted, setNewTCompleted] = useState('')
  const [newTExpiry, setNewTExpiry] = useState('')

  const [editName, setEditName] = useState('')
  const [editDept, setEditDept] = useState('')

  const selectedColleague = colleagues.find(c => c.id === selectedId) ?? null

  useEffect(() => {
    setIsAddingTraining(false)
    setIsEditingProfile(false)
    setShowDeleteConfirm(false)
  }, [selectedId])

  const departmentOptions = useMemo(() => {
    const opts = departments.map(d => ({ value: d, label: d }))
    if (!opts.find(o => o.value === 'Unassigned')) opts.push({ value: 'Unassigned', label: 'Unassigned' })
    return opts
  }, [departments])

  const filteredColleagues = useMemo(() => {
    if (!search.trim()) return colleagues
    const q = search.toLowerCase()
    return colleagues.filter(c => c.name.toLowerCase().includes(q) || c.department.toLowerCase().includes(q))
  }, [colleagues, search])

  const selectedTrainingDef = trainings.find(t => t.id === newTId)

  const handleAddTraining = async (e) => {
    e.preventDefault()
    if (!selectedColleague || !newTId || !newTCompleted) return
    setSaving(true)
    const record = {
      id: 'r' + Math.random().toString(36).substr(2, 9),
      trainingId: newTId,
      dateCompleted: newTCompleted,
      expiryDate: selectedTrainingDef?.hasExpiry ? newTExpiry : null,
    }
    await addTrainingRecord(selectedId, record)
    setIsAddingTraining(false)
    setNewTId('')
    setNewTCompleted('')
    setNewTExpiry('')
    setSaving(false)
  }

  const handleRemoveTraining = async (recordId) => {
    await removeTrainingRecord(selectedId, recordId)
  }

  const handleDeleteColleague = async () => {
    await deleteColleague(selectedId)
    setSelectedId(null)
  }

  const handleStartEdit = () => {
    setEditName(selectedColleague.name)
    setEditDept(selectedColleague.department)
    setIsEditingProfile(true)
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    if (!editName || !editDept) return
    setSaving(true)
    await updateColleague(selectedId, { name: editName, department: editDept })
    setIsEditingProfile(false)
    setSaving(false)
  }

  return (
    <div className="h-full flex flex-col md:flex-row gap-6 animate-fadeIn">
      {/* Left: directory */}
      <div className="w-full md:w-72 bg-white border border-gray-100 rounded-[2rem] p-5 shadow-sm flex flex-col">
        <h2 className="text-xl font-bold mb-4 px-1">Staff Directory</h2>
        <div className="mb-3">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search staff..."
            className="w-full px-4 py-2 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-black"
          />
        </div>
        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {filteredColleagues.length === 0 && (
            <p className="text-xs text-gray-400 italic px-2 mt-2">No staff found.</p>
          )}
          {filteredColleagues.map(c => (
            <button
              key={c.id}
              onClick={() => setSelectedId(c.id)}
              className={`w-full text-left p-4 rounded-2xl transition-all duration-200 border ${
                selectedId === c.id
                  ? 'bg-black text-white border-black shadow-md'
                  : 'bg-white text-black border-transparent hover:border-gray-200 hover:bg-gray-50'
              }`}
            >
              <div className="font-semibold text-sm">{c.name}</div>
              <div className={`text-xs mt-0.5 ${selectedId === c.id ? 'text-gray-300' : 'text-gray-500'}`}>
                {c.department}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Right: detail */}
      <div className="flex-1 bg-white border border-gray-100 rounded-[2rem] p-8 shadow-sm flex flex-col overflow-hidden">
        {!selectedColleague ? (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400 gap-3">
            <Icons.Users />
            <p className="text-sm font-medium">Select a colleague to view their training records</p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto animate-fadeIn">
            {/* Profile header */}
            <div className="flex justify-between items-start border-b border-gray-100 pb-6 mb-6">
              {isEditingProfile ? (
                <form onSubmit={handleSaveProfile} className="space-y-4 w-full max-w-md">
                  <Input label="Full Name" value={editName} onChange={e => setEditName(e.target.value)} required />
                  <Select label="Department" value={editDept} onChange={e => setEditDept(e.target.value)} options={departmentOptions} required />
                  <div className="flex gap-2">
                    <Button type="submit" disabled={saving}>Save Changes</Button>
                    <Button variant="ghost" onClick={() => setIsEditingProfile(false)}>Cancel</Button>
                  </div>
                </form>
              ) : (
                <div>
                  <span className="inline-block px-3 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs font-semibold mb-3 tracking-wide uppercase">
                    {selectedColleague.department}
                  </span>
                  <h2 className="text-3xl font-bold">{selectedColleague.name}</h2>
                  <p className="text-sm text-gray-400 mt-1">
                    {(selectedColleague.trainings ?? []).length} training record{(selectedColleague.trainings ?? []).length !== 1 ? 's' : ''}
                  </p>
                </div>
              )}

              {!isEditingProfile && (
                <div>
                  {showDeleteConfirm ? (
                    <div className="flex items-center gap-2 bg-red-50 p-2 rounded-xl border border-red-100 animate-fadeIn">
                      <span className="text-xs text-red-600 font-medium px-2">Are you sure?</span>
                      <Button variant="ghost" onClick={() => setShowDeleteConfirm(false)} className="!px-2 !py-1.5 text-xs bg-white border border-gray-200">Cancel</Button>
                      <Button variant="danger" onClick={handleDeleteColleague} className="!px-2 !py-1.5 text-xs">Delete</Button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <Button variant="secondary" onClick={handleStartEdit}><Icons.Edit /> Edit</Button>
                      <Button variant="ghost" onClick={() => setShowDeleteConfirm(true)} className="text-red-500 hover:bg-red-50 hover:text-red-600 border border-transparent hover:border-red-100">
                        <Icons.Trash />
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Training records */}
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Icons.Certificate /> Training Records
              </h3>
              {!isAddingTraining && (
                <Button variant="secondary" onClick={() => setIsAddingTraining(true)}>
                  <Icons.Plus /> Add Record
                </Button>
              )}
            </div>

            {isAddingTraining && (
              <form onSubmit={handleAddTraining} className="bg-gray-50 p-5 rounded-2xl border border-gray-200 mb-6 space-y-4 animate-fadeIn">
                <h4 className="font-semibold text-sm">Assign New Training</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Select
                    label="Training Type"
                    value={newTId}
                    onChange={e => setNewTId(e.target.value)}
                    options={trainings.map(t => ({ value: t.id, label: t.name }))}
                    required
                  />
                  <Input label="Date Completed" type="date" value={newTCompleted} onChange={e => setNewTCompleted(e.target.value)} required />
                  {selectedTrainingDef?.hasExpiry && (
                    <div className="md:col-span-2">
                      <Input label="Expiry Date" type="date" value={newTExpiry} onChange={e => setNewTExpiry(e.target.value)} required />
                    </div>
                  )}
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <Button variant="ghost" onClick={() => setIsAddingTraining(false)}>Cancel</Button>
                  <Button type="submit" disabled={saving}>Save Record</Button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {(selectedColleague.trainings ?? []).length === 0 ? (
                <p className="text-sm text-gray-400 italic">No training records yet.</p>
              ) : (
                (selectedColleague.trainings ?? []).map(t => {
                  const def = trainings.find(x => x.id === t.trainingId)
                  const isExpired = t.expiryDate && new Date(t.expiryDate) < new Date()
                  const daysLeft = t.expiryDate
                    ? Math.ceil((new Date(t.expiryDate) - new Date()) / (1000 * 60 * 60 * 24))
                    : null
                  const isUrgent = daysLeft !== null && daysLeft >= 0 && daysLeft <= 30

                  return (
                    <div key={t.id} className={`p-4 rounded-2xl border flex items-center justify-between gap-4 group ${isExpired ? 'bg-red-50/40 border-red-100' : 'bg-white border-gray-100'}`}>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-sm flex items-center gap-2 flex-wrap">
                          {def?.name ?? 'Unknown'}
                          {isExpired && <span className="px-2 py-0.5 bg-red-100 text-red-600 text-[10px] rounded-md font-bold uppercase tracking-wider">Expired</span>}
                          {isUrgent && <span className="px-2 py-0.5 bg-amber-100 text-amber-600 text-[10px] rounded-md font-bold uppercase tracking-wider">{daysLeft}d left</span>}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">Completed: {formatDate(t.dateCompleted)}</div>
                      </div>
                      <div className="text-right shrink-0">
                        {t.expiryDate ? (
                          <>
                            <div className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Expires</div>
                            <div className={`text-sm ${isExpired ? 'text-red-600 font-medium' : 'text-gray-900'}`}>{formatDate(t.expiryDate)}</div>
                          </>
                        ) : (
                          <span className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-lg">No Expiry</span>
                        )}
                      </div>
                      <button
                        onClick={() => handleRemoveTraining(t.id)}
                        className="text-gray-300 hover:text-red-500 transition-colors p-1.5 rounded-lg hover:bg-red-50 opacity-0 group-hover:opacity-100"
                        title="Remove record"
                      >
                        <Icons.Trash />
                      </button>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
