'use client'
import Link from 'next/link'
import { Coffee } from 'lucide-react'

export default function Navbar() {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-[#1a1a1a]/90 backdrop-blur-md border-b border-[#2a2a2a]">
      <div className="max-w-md mx-auto flex items-center justify-between px-4 h-14">
        <Link href="/" className="flex items-center gap-2">
          <Coffee className="text-[#c8a97e]" size={24} />
          <span className="font-bold text-[#c8a97e] text-lg">کافه غفور</span>
        </Link>
      </div>
    </header>
  )
}