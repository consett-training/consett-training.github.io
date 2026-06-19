export const Button = ({ children, onClick, variant = 'primary', className = '', type = 'button' }) => {
  const base = 'px-4 py-2 rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 text-sm'
  const variants = {
    primary: 'bg-black text-white hover:bg-gray-800 active:scale-95 shadow-md',
    secondary: 'bg-white text-black border border-gray-200 hover:border-black hover:bg-gray-50 active:scale-95',
    danger: 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 active:scale-95',
    ghost: 'bg-transparent text-gray-600 hover:bg-gray-100 hover:text-black',
  }
  return (
    <button type={type} onClick={onClick} className={`${base} ${variants[variant]} ${className}`}>
      {children}
    </button>
  )
}

export const Input = ({ label, type = 'text', value, onChange, placeholder, required = false }) => (
  <div className="flex flex-col gap-1.5 w-full">
    {label && <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{label}</label>}
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-black text-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all"
    />
  </div>
)

export const Select = ({ label, value, onChange, options, required = false }) => (
  <div className="flex flex-col gap-1.5 w-full">
    {label && <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{label}</label>}
    <select
      value={value}
      onChange={onChange}
      required={required}
      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-black text-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all appearance-none"
    >
      <option value="" disabled>Select an option...</option>
      {options.map(opt => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  </div>
)
