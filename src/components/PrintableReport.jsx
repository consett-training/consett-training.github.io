function formatDate(iso) {
  if (!iso) return '—'
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}

function statusFor(record) {
  if (!record.expiryDate) return { label: 'No Expiry', className: 'bg-gray-100 text-gray-600' }
  const daysLeft = Math.ceil((new Date(record.expiryDate) - new Date()) / (1000 * 60 * 60 * 24))
  if (daysLeft <= 30) return { label: `${daysLeft}d left`, className: 'bg-amber-100 text-amber-700' }
  return { label: 'Valid', className: 'bg-green-100 text-green-700' }
}

/**
 * Builds the "only valid entries" row set for a single training type:
 * every colleague with a record for that training whose expiry has not passed
 * (compliant, expiring-soon, and no-expiry records — expired records are excluded).
 */
export function buildValidRows(training, colleagues) {
  const today = new Date()
  return colleagues
    .flatMap(c => (c.trainings ?? [])
      .filter(t => t.trainingId === training.id)
      .map(record => ({ colleague: c, record })))
    .filter(({ record }) => !record.expiryDate || new Date(record.expiryDate) >= today)
    .sort((a, b) => a.colleague.name.localeCompare(b.colleague.name))
}

function ReportSection({ training, rows, isLast }) {
  return (
    <section className={`print-section ${isLast ? '' : 'pb-2'}`}>
      <div className="flex items-center justify-between border-b-2 border-black pb-3 mb-4">
        <h2 className="text-xl font-bold">{training.name}</h2>
        <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
          {training.hasExpiry ? 'Has Expiry' : 'No Expiry'} · {rows.length} valid record{rows.length !== 1 ? 's' : ''}
        </span>
      </div>

      {rows.length === 0 ? (
        <p className="text-sm text-gray-400 italic">No valid staff records for this training.</p>
      ) : (
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="text-left text-[10px] uppercase tracking-wider text-gray-500">
              <th className="py-2 pr-3 font-semibold border-b border-gray-200">Name</th>
              <th className="py-2 pr-3 font-semibold border-b border-gray-200">Department</th>
              <th className="py-2 pr-3 font-semibold border-b border-gray-200">Completed</th>
              <th className="py-2 pr-3 font-semibold border-b border-gray-200">Expires</th>
              <th className="py-2 pr-3 font-semibold border-b border-gray-200 text-right">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ colleague, record }) => {
              const status = statusFor(record)
              return (
                <tr key={record.id} className="print-row">
                  <td className="py-2 pr-3 border-b border-gray-100 font-medium">{colleague.name}</td>
                  <td className="py-2 pr-3 border-b border-gray-100 text-gray-500">{colleague.department}</td>
                  <td className="py-2 pr-3 border-b border-gray-100 text-gray-500">{formatDate(record.dateCompleted)}</td>
                  <td className="py-2 pr-3 border-b border-gray-100 text-gray-500">{formatDate(record.expiryDate)}</td>
                  <td className="py-2 pr-3 border-b border-gray-100 text-right">
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${status.className}`}>
                      {status.label}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
    </section>
  )
}

/**
 * sections: [{ training, rows }]
 * Rendered off-screen (see #print-area CSS rules) and only shown to the OS print/PDF dialog.
 */
export default function PrintableReport({ title, sections }) {
  return (
    <div id="print-area">
      <div className="px-2">
        <header className="flex items-center justify-between border-b-4 border-black pb-4 mb-8">
          <div>
            <div className="font-bold tracking-tight text-lg leading-none">Consett Training</div>
            <div className="text-xs text-gray-400 mt-1">{title}</div>
          </div>
          <div className="text-right text-xs text-gray-400">
            Generated {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })}
          </div>
        </header>

        <div className="space-y-8">
          {sections.map((section, i) => (
            <ReportSection
              key={section.training.id}
              training={section.training}
              rows={section.rows}
              isLast={i === sections.length - 1}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
