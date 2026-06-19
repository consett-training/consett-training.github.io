import { useMemo, useState } from 'react'
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import { Icons } from '../components/Icons'

const DEPT_COLOURS = [
  '#111827', '#6b7280', '#d1d5db', '#374151',
  '#9ca3af', '#1f2937', '#4b5563', '#e5e7eb',
]

const STATUS_COLOURS = {
  valid: '#22c55e',
  expiringSoon: '#f59e0b',
  expired: '#ef4444',
  noExpiry: '#d1d5db',
}

function formatDate(iso) {
  if (!iso) return '—'
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-lg text-sm">
        <span className="font-semibold">{payload[0].name}</span>
        <span className="text-gray-500 ml-2">{payload[0].value} records</span>
      </div>
    )
  }
  return null
}

function DepartmentModal({ dept, colleagues, trainings, onClose }) {
  const members = colleagues.filter(c => c.department === dept)
  const today = new Date()

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
      <div
        className="relative bg-white rounded-[2rem] shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col animate-fadeIn"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-8 pb-5 border-b border-gray-100">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Department</span>
            <h2 className="text-2xl font-bold mt-0.5">{dept}</h2>
            <p className="text-sm text-gray-400 mt-1">{members.length} staff member{members.length !== 1 ? 's' : ''}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-black transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {/* Staff list */}
        <div className="flex-1 overflow-y-auto p-8 pt-5 space-y-4">
          {members.length === 0 && (
            <p className="text-sm text-gray-400 italic">No staff in this department.</p>
          )}
          {members.map(member => (
            <div key={member.id} className="border border-gray-100 rounded-2xl p-5">
              <div className="font-bold text-base mb-3">{member.name}</div>
              {(member.trainings ?? []).length === 0 ? (
                <p className="text-xs text-gray-400 italic">No training records.</p>
              ) : (
                <div className="space-y-2">
                  {(member.trainings ?? []).map(t => {
                    const def = trainings.find(x => x.id === t.trainingId)
                    const isExpired = t.expiryDate && new Date(t.expiryDate) < today
                    const daysLeft = t.expiryDate
                      ? Math.ceil((new Date(t.expiryDate) - today) / (1000 * 60 * 60 * 24))
                      : null
                    const isUrgent = daysLeft !== null && !isExpired && daysLeft <= 30

                    return (
                      <div key={t.id} className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-sm ${isExpired ? 'bg-red-50 border border-red-100' : 'bg-gray-50 border border-gray-100'}`}>
                        <span className="font-medium">{def?.name ?? 'Unknown'}</span>
                        <div className="flex items-center gap-2">
                          {t.expiryDate && (
                            <span className="text-xs text-gray-400">{formatDate(t.expiryDate)}</span>
                          )}
                          {isExpired && <span className="px-2 py-0.5 bg-red-100 text-red-700 text-[10px] font-bold rounded-md uppercase">Expired</span>}
                          {isUrgent && <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-[10px] font-bold rounded-md uppercase">{daysLeft}d left</span>}
                          {!isExpired && !isUrgent && t.expiryDate && <span className="px-2 py-0.5 bg-green-100 text-green-700 text-[10px] font-bold rounded-md uppercase">Valid</span>}
                          {!t.expiryDate && <span className="px-2 py-0.5 bg-gray-200 text-gray-600 text-[10px] font-bold rounded-md uppercase">No Expiry</span>}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function DashboardView({ colleagues, trainings, departments }) {
  const [activeDept, setActiveDept] = useState(null)
  const upcomingExpiries = useMemo(() => {
    const records = []
    const today = new Date()
    colleagues.forEach(c => {
      c.trainings.forEach(t => {
        if (t.expiryDate) {
          const expDate = new Date(t.expiryDate)
          const diffDays = Math.ceil((expDate - today) / (1000 * 60 * 60 * 24))
          records.push({
            colleague: c,
            training: trainings.find(tr => tr.id === t.trainingId),
            expiryDate: t.expiryDate,
            daysRemaining: diffDays,
            dateObj: expDate,
          })
        }
      })
    })
    return records.sort((a, b) => a.dateObj - b.dateObj)
  }, [colleagues, trainings])

  // Per-department pie: training status breakdown (expired / expiring / valid / no-expiry)
  const departmentPieData = useMemo(() => {
    const allDepts = [...departments]
    if (colleagues.some(c => c.department === 'Unassigned')) allDepts.push('Unassigned')
    const today = new Date()

    return allDepts.map(dept => {
      const members = colleagues.filter(c => c.department === dept)
      let expired = 0, expiringSoon = 0, valid = 0, noExpiry = 0

      members.forEach(m => {
        m.trainings.forEach(t => {
          if (!t.expiryDate) { noExpiry++; return }
          const days = Math.ceil((new Date(t.expiryDate) - today) / (1000 * 60 * 60 * 24))
          if (days < 0) expired++
          else if (days <= 30) expiringSoon++
          else valid++
        })
      })

      const total = expired + expiringSoon + valid + noExpiry
      const slices = [
        { name: 'Valid', value: valid, color: STATUS_COLOURS.valid },
        { name: 'Expiring ≤30d', value: expiringSoon, color: STATUS_COLOURS.expiringSoon },
        { name: 'Expired', value: expired, color: STATUS_COLOURS.expired },
        { name: 'No Expiry', value: noExpiry, color: STATUS_COLOURS.noExpiry },
      ].filter(s => s.value > 0)

      return { dept, total, members: members.length, slices }
    }).filter(d => d.total > 0 || d.members > 0)
  }, [colleagues, departments])

  // Overall training-type breakdown pie
  const trainingTypePieData = useMemo(() => {
    const counts = {}
    colleagues.forEach(c => {
      c.trainings.forEach(t => {
        const def = trainings.find(x => x.id === t.trainingId)
        if (!def) return
        counts[def.name] = (counts[def.name] || 0) + 1
      })
    })
    return Object.entries(counts).map(([name, value]) => ({ name, value }))
  }, [colleagues, trainings])

  const totalStaff = colleagues.length
  const totalRecords = colleagues.reduce((s, c) => s + c.trainings.length, 0)
  const expiredCount = upcomingExpiries.filter(r => r.daysRemaining < 0).length
  const expiringSoonCount = upcomingExpiries.filter(r => r.daysRemaining >= 0 && r.daysRemaining <= 30).length

  return (
    <div className="space-y-8 animate-fadeIn">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-black">Dashboard</h1>
        <p className="text-gray-500 mt-1 text-sm">Overview of staff training statuses and expiring certificates.</p>
      </header>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Staff', value: totalStaff, sub: 'registered' },
          { label: 'Training Records', value: totalRecords, sub: 'total entries' },
          { label: 'Expired', value: expiredCount, sub: 'need renewal', highlight: expiredCount > 0 ? 'text-red-600' : '' },
          { label: 'Expiring Soon', value: expiringSoonCount, sub: 'within 30 days', highlight: expiringSoonCount > 0 ? 'text-amber-600' : '' },
        ].map(card => (
          <div key={card.label} className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
            <div className={`text-3xl font-bold ${card.highlight || 'text-black'}`}>{card.value}</div>
            <div className="text-sm font-semibold text-black mt-1">{card.label}</div>
            <div className="text-xs text-gray-400 mt-0.5">{card.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Expiry Timeline */}
        <div className="bg-white border border-gray-100 rounded-[2rem] p-6 shadow-sm flex flex-col h-[480px]">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 bg-black text-white rounded-xl"><Icons.Alert /></div>
            <h2 className="text-lg font-semibold">Expiry Timeline</h2>
          </div>
          <div className="flex-1 overflow-y-auto pr-2">
            {upcomingExpiries.length === 0 ? (
              <p className="text-gray-400 text-sm text-center mt-10">No expiring trainings found.</p>
            ) : (
              <div className="space-y-3">
                {upcomingExpiries.map((record, i) => {
                  const isExpired = record.daysRemaining < 0
                  const isUrgent = !isExpired && record.daysRemaining <= 30
                  let badge = 'bg-gray-100 text-gray-700'
                  if (isExpired) badge = 'bg-red-100 text-red-700 font-semibold'
                  else if (isUrgent) badge = 'bg-amber-100 text-amber-700 font-semibold'

                  return (
                    <div key={i} className="flex items-center justify-between p-4 rounded-2xl border border-gray-100 hover:border-gray-300 transition-colors bg-gray-50/50">
                      <div>
                        <div className="font-semibold text-sm">{record.colleague.name}</div>
                        <div className="text-xs text-gray-500 mt-0.5">{record.training?.name}</div>
                        <div className="text-[10px] text-gray-400 mt-0.5">{record.colleague.department}</div>
                      </div>
                      <div className="text-right flex flex-col items-end gap-1">
                        <span className={`text-xs px-2.5 py-1 rounded-lg ${badge}`}>
                          {isExpired ? `Expired ${Math.abs(record.daysRemaining)}d ago` : `${record.daysRemaining}d left`}
                        </span>
                        <span className="text-[10px] text-gray-400">{formatDate(record.expiryDate)}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Overall Training Type Pie */}
        <div className="bg-white border border-gray-100 rounded-[2rem] p-6 shadow-sm flex flex-col h-[480px]">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 bg-gray-100 text-black rounded-xl"><Icons.PieChart /></div>
            <h2 className="text-lg font-semibold">Training Type Distribution</h2>
          </div>
          {trainingTypePieData.length === 0 ? (
            <p className="text-gray-400 text-sm text-center mt-10">No training records yet.</p>
          ) : (
            <div className="flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={trainingTypePieData}
                    cx="50%"
                    cy="45%"
                    innerRadius={60}
                    outerRadius={110}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {trainingTypePieData.map((_, index) => (
                      <Cell key={index} fill={DEPT_COLOURS[index % DEPT_COLOURS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend
                    iconType="circle"
                    iconSize={8}
                    formatter={value => <span className="text-xs text-gray-700">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Department Breakdown with per-dept pie charts */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gray-100 rounded-xl text-black"><Icons.Building /></div>
          <h2 className="text-xl font-semibold">Department Breakdown</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {departmentPieData.map(dept => (
            <div
              key={dept.dept}
              onClick={() => setActiveDept(dept.dept)}
              className="bg-white border border-gray-100 rounded-[2rem] p-6 shadow-sm cursor-pointer hover:border-gray-300 hover:shadow-md transition-all duration-200"
            >
              <div className="flex justify-between items-center mb-1">
                <h3 className="font-bold text-base">{dept.dept}</h3>
                <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2.5 py-1 rounded-lg">
                  {dept.members} staff
                </span>
              </div>
              <p className="text-xs text-gray-400 mb-4">{dept.total} training records</p>

              {dept.slices.length === 0 ? (
                <p className="text-xs text-gray-400 italic">No training records assigned.</p>
              ) : (
                <>
                  <div style={{ height: 180 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={dept.slices}
                          cx="50%"
                          cy="50%"
                          innerRadius={45}
                          outerRadius={75}
                          paddingAngle={2}
                          dataKey="value"
                        >
                          {dept.slices.map((slice, idx) => (
                            <Cell key={idx} fill={slice.color} />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {dept.slices.map((s, idx) => (
                      <div key={idx} className="flex items-center gap-1.5 text-xs text-gray-600">
                        <span className="w-2 h-2 rounded-full inline-block" style={{ background: s.color }} />
                        {s.name} <span className="font-semibold text-black">({s.value})</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          ))}
          {departmentPieData.length === 0 && (
            <p className="text-gray-400 text-sm col-span-full">No departments with staff yet.</p>
          )}
        </div>
      </div>

      {activeDept && (
        <DepartmentModal
          dept={activeDept}
          colleagues={colleagues}
          trainings={trainings}
          onClose={() => setActiveDept(null)}
        />
      )}
    </div>
  )
}
