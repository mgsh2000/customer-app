import { ReactNode } from 'react'

interface Props {
  children: ReactNode
  className?: string
  onClick?: () => void
}

export default function Card({ children, className = '', onClick }: Props) {
  return (
    <div
      onClick={onClick}
      className={`
        bg-[#2a2a2a] rounded-2xl p-4 border border-[#3a3a3a]
        ${onClick ? 'cursor-pointer hover:border-[#c8a97e]/50 transition-colors' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  )
}