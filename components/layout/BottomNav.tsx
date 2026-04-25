'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Coffee, CalendarDays, User, BookOpen } from 'lucide-react'

const items = [
  { href: '/',                icon: Home,         label: 'خانه'      },
  { href: '/services',        icon: Coffee,        label: 'خدمات'     },
  { href: '/my-reservations', icon: BookOpen,      label: 'رزروهای من' },
  { href: '/events',          icon: CalendarDays,  label: 'رویدادها'  },
  { href: '/profile',         icon: User,          label: 'پروفایل'   },
]

export default function BottomNav() {
  const path = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-[#1a1a1a]/95 backdrop-blur-md border-t border-[#2a2a2a] z-40 safe-bottom">
      <div className="flex items-center justify-around px-2 h-16">
        {items.map(({ href, icon: Icon, label }) => {
          const active = path === href
          return (
            <Link
              key={href}
              href={href}
              className={`
                flex flex-col items-center gap-0.5 p-2 rounded-xl transition-all min-w-[56px]
                ${active ? 'text-[#c8a97e]' : 'text-gray-500 hover:text-gray-300'}
              `}
            >
              <Icon size={22} strokeWidth={active ? 2.5 : 1.5} />
              <span className="text-[10px] font-medium">{label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}