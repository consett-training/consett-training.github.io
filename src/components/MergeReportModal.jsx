import { useState } from 'react'
import { Icons } from './Icons'
import { Button } from './UI'

export default function MergeReportModal({ trainings, onClose, onGenerate }) {
  const [selected, setSelected] = useState(() => new Set())

  const toggle = (id) => {
    setSelected(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
      <div
        className="relative bg-white rounded-[2rem] shadow-2xl w-full max-w-lg max-h-[80vh] flex flex-col animate-fadeIn"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-8 pb-5 border-b border-gray-100">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Reports</span>
            <h2 className="text-2xl font-bold mt-0.5">Merge into one A4</h2>
            <p className="text-sm text-gray-400 mt-1">Pick the training types to include. Missing types are simply skipped.</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-black transition-colors shrink-0"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 pt-5 space-y-2">
          {trainings.length === 0 && (
            <p className="text-sm text-gray-400 italic">No training types configured.</p>
          )}
          {trainings.map(t => {
            const checked = selected.has(t.id)
            return (
              <label
                key={t.id}
                className={`flex items-center gap-3 p-4 rounded-2xl border cursor-pointer transition-all ${
                  checked ? 'bg-black text-white border-black' : 'bg-white border-gray-100 hover:border-gray-300'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle(t.id)}
                  className="w-4 h-4 rounded accent-black shrink-0"
                />
                <span className="font-medium text-sm flex-1">{t.name}</span>
                <span className={`text-[10px] uppercase tracking-wider font-semibold ${checked ? 'text-gray-300' : 'text-gray-400'}`}>
                  {t.hasExpiry ? 'Has Expiry' : 'No Expiry'}
                </span>
              </label>
            )
          })}
        </div>

        <div className="p-8 pt-5 border-t border-gray-100 flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button
            variant="primary"
            onClick={() => onGenerate(trainings.filter(t => selected.has(t.id)))}
            className={selected.size === 0 ? 'opacity-40 pointer-events-none' : ''}
          >
            <Icons.Printer size={14} /> Generate PDF
          </Button>
        </div>
      </div>
    </div>
  )
}
