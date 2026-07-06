import { useState, useMemo, useEffect } from 'react'
import { Icons } from '../components/Icons'
import { Button } from '../components/UI'
import PrintableReport, { buildValidRows } from '../components/PrintableReport'
import MergeReportModal from '../components/MergeReportModal'

function formatDate(iso) {
  if (!iso) return '—'
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}

function StatusBadge({ daysLeft, isExpired }) {
  if (isExpired) return (
    <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-red-100 text-red-700">Expired</span>
  )
  if (daysLeft !== null && daysLeft <= 30) return (
    <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-100 text-amber-700">{daysLeft}d left</span>
  )
  if (daysLeft !== null) return (
    <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-green-100 text-green-700">Valid</span>
  )
  return (
    <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-gray-100 text-gray-600">No Expiry</span>
  )
}

export default function TrainingTypesView({ trainings, colleagues }) {
  const [selectedId, setSelectedId] = useState(null)
  const [filter, setFilter] = useState('all') // 'all' | 'compliant' | 'expiring' | 'expired'
  const [mergeModalOpen, setMergeModalOpen] = useState(false)
  const [printJob, setPrintJob] = useState(null) // { title, sections } | null

  const selectedTraining = trainings.find(t => t.id === selectedId) ?? null

  useEffect(() => {
    if (!printJob) return
    const handleAfterPrint = () => setPrintJob(null)
    window.addEventListener('afterprint', handleAfterPrint)
    const timer = setTimeout(() => window.print(), 50)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('afterprint', handleAfterPrint)
    }
  }, [printJob])

  const printSingle = () => {
    if (!selectedTraining) return
    setPrintJob({
      title: selectedTraining.name,
      sections: [{ training: selectedTraining, rows: buildValidRows(selectedTraining, colleagues) }],
    })
  }

  const generateMergedReport = (chosenTrainings) => {
    setMergeModalOpen(false)
    if (chosenTrainings.length === 0) return
    setPrintJob({
      title: 'Combined Training Report',
      sections: chosenTrainings.map(t => ({ training: t, rows: buildValidRows(t, colleagues) })),
    })
  }

  const staffBreakdown = useMemo(() => {
    if (!selectedTraining) return []
    const today = new Date()

    return colleagues
      .filter(c => (c.trainings ?? []).some(t => t.trainingId === selectedId))
      .map(c => {
        const record = (c.trainings ?? []).find(t => t.trainingId === selectedId)

        if (!record.expiryDate) return { colleague: c, status: 'compliant', record, daysLeft: null, isExpired: false }

        const daysLeft = Math.ceil((new Date(record.expiryDate) - today) / (1000 * 60 * 60 * 24))
        const isExpired = daysLeft < 0
        const status = isExpired ? 'expired' : daysLeft <= 30 ? 'expiring' : 'compliant'

        return { colleague: c, status, record, daysLeft: isExpired ? null : daysLeft, isExpired }
      })
      .sort((a, b) => {
        const order = { expired: 0, expiring: 1, compliant: 2 }
        return order[a.status] - order[b.status]
      })
  }, [selectedId, selectedTraining, colleagues])

  const counts = useMemo(() => {
    const c = { compliant: 0, expiring: 0, expired: 0 }
    staffBreakdown.forEach(s => c[s.status]++)
    return c
  }, [staffBreakdown])

  const filtered = useMemo(() => {
    if (filter === 'all') return staffBreakdown
    return staffBreakdown.filter(s => s.status === filter)
  }, [staffBreakdown, filter])

  const filterTabs = [
    { id: 'all', label: 'All', count: staffBreakdown.length },
    { id: 'compliant', label: 'Compliant', count: counts.compliant },
    { id: 'expiring', label: 'Expiring', count: counts.expiring },
    { id: 'expired', label: 'Expired', count: counts.expired },
  ]

  return (
    <div className="h-full flex flex-col md:flex-row gap-6 animate-fadeIn">
      {/* Left: training type list */}
      <div className="w-full md:w-72 bg-white border border-gray-100 rounded-[2rem] p-5 shadow-sm flex flex-col shrink-0">
        <div className="flex items-center justify-between px-1 mb-4">
          <h2 className="text-xl font-bold">Training Types</h2>
          <button
            onClick={() => setMergeModalOpen(true)}
            title="Merge multiple training types into one A4 report"
            className="p-2 rounded-xl text-gray-400 hover:text-black hover:bg-gray-100 transition-colors"
          >
            <Icons.Layers />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {trainings.length === 0 && (
            <p className="text-xs text-gray-400 italic px-2 mt-2">No training types configured.</p>
          )}
          {trainings.map(t => {
            const records = colleagues.flatMap(c => (c.trainings ?? []).filter(r => r.trainingId === t.id))
            const today = new Date()
            const expiredCount = records.filter(r => r.expiryDate && new Date(r.expiryDate) < today).length
            const isActive = selectedId === t.id

            return (
              <button
                key={t.id}
                onClick={() => { setSelectedId(t.id); setFilter('all') }}
                className={`w-full text-left p-4 rounded-2xl transition-all duration-200 border ${
                  isActive
                    ? 'bg-black text-white border-black shadow-md'
                    : 'bg-white text-black border-transparent hover:border-gray-200 hover:bg-gray-50'
                }`}
              >
                <div className="font-semibold text-sm">{t.name}</div>
                <div className={`text-xs mt-1 flex items-center gap-2 ${isActive ? 'text-gray-300' : 'text-gray-500'}`}>
                  <span>{records.length} record{records.length !== 1 ? 's' : ''}</span>
                  {expiredCount > 0 && (
                    <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${isActive ? 'bg-red-500 text-white' : 'bg-red-100 text-red-600'}`}>
                      {expiredCount} expired
                    </span>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Right: staff compliance */}
      <div className="flex-1 bg-white border border-gray-100 rounded-[2rem] p-8 shadow-sm flex flex-col overflow-hidden">
        {!selectedTraining ? (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400 gap-3">
            <Icons.Certificate />
            <p className="text-sm font-medium">Select a training type to see who is compliant</p>
          </div>
        ) : (
          <div className="flex-1 flex flex-col animate-fadeIn">
            {/* Header */}
            <div className="border-b border-gray-100 pb-6 mb-6">
              <div className="flex items-start justify-between">
                <div>
                  <span className="inline-block px-3 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs font-semibold mb-3 tracking-wide uppercase">
                    {selectedTraining.hasExpiry ? 'Has Expiry' : 'No Expiry'}
                  </span>
                  <h2 className="text-3xl font-bold">{selectedTraining.name}</h2>
                </div>
                <Button variant="secondary" onClick={printSingle}>
                  <Icons.Printer /> Print Report
                </Button>
              </div>

              {/* Stat pills */}
              <div className="flex flex-wrap gap-3 mt-5">
                {[
                  { label: 'Compliant', value: counts.compliant, colour: 'bg-green-100 text-green-700' },
                  { label: 'Expiring soon', value: counts.expiring, colour: 'bg-amber-100 text-amber-700' },
                  { label: 'Expired', value: counts.expired, colour: 'bg-red-100 text-red-700' },
                ].map(s => (
                  <div key={s.label} className={`px-4 py-2 rounded-xl text-sm font-semibold ${s.colour}`}>
                    {s.value} {s.label}
                  </div>
                ))}
              </div>
            </div>

            {/* Filter tabs */}
            <div className="flex gap-1.5 mb-5 flex-wrap">
              {filterTabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    filter === tab.id
                      ? 'bg-black text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {tab.label} <span className={`ml-1 ${filter === tab.id ? 'opacity-70' : 'opacity-50'}`}>{tab.count}</span>
                </button>
              ))}
            </div>

            {/* Staff list */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {filtered.length === 0 && (
                <p className="text-sm text-gray-400 italic">No staff in this category.</p>
              )}
              {filtered.map(({ colleague, status, record, daysLeft, isExpired }) => (
                <div
                  key={colleague.id}
                  className={`p-4 rounded-2xl border flex items-center justify-between gap-4 ${
                    status === 'expired' ? 'bg-red-50/40 border-red-100' :
                    status === 'expiring' ? 'bg-amber-50/40 border-amber-100' :
                    'bg-white border-gray-100'
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm">{colleague.name}</div>
                    <div className="text-xs text-gray-400 mt-0.5">{colleague.department}</div>
                    <div className="text-xs text-gray-500 mt-1">
                      Completed: {formatDate(record.dateCompleted)}
                    </div>
                  </div>
                  <div className="text-right shrink-0 flex flex-col items-end gap-1.5">
                    <StatusBadge daysLeft={daysLeft} isExpired={isExpired} />
                    {record?.expiryDate && (
                      <span className="text-[10px] text-gray-400">
                        {isExpired ? 'Expired' : 'Expires'} {formatDate(record.expiryDate)}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {mergeModalOpen && (
        <MergeReportModal
          trainings={trainings}
          onClose={() => setMergeModalOpen(false)}
          onGenerate={generateMergedReport}
        />
      )}

      {printJob && <PrintableReport title={printJob.title} sections={printJob.sections} />}
    </div>
  )
}
