import { InputHTMLAttributes, forwardRef } from 'react'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  icon?: React.ReactNode
}

const Input = forwardRef<HTMLInputElement, Props>(
  ({ label, error, icon, className = '', ...props }, ref) => {
    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label className="block text-sm text-gray-300">{label}</label>
        )}
        <div className="relative">
          {icon && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
              {icon}
            </span>
          )}
          <input
            ref={ref}
            className={`
              w-full bg-[#2a2a2a] border rounded-xl px-4 py-3 text-white
              placeholder-gray-500 outline-none transition-all duration-200
              focus:border-[#c8a97e] focus:ring-1 focus:ring-[#c8a97e]/30
              ${error ? 'border-red-500' : 'border-[#3a3a3a]'}
              ${icon ? 'pr-10' : ''}
              ${className}
            `}
            {...props}
          />
        </div>
        {error && <p className="text-red-400 text-xs">{error}</p>}
      </div>
    )
  }
)

Input.displayName = 'Input'
export default Input