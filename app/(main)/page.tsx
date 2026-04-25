'use client'
import { useEffect, useState } from 'react'
import { serviceApi, eventApi, cafeApi } from '@/lib/api'
import { isLoggedIn } from '@/lib/auth'
import Link from 'next/link'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import { Coffee, CalendarDays, ChevronLeft, Phone, Clock, MapPin } from 'lucide-react'
import type { Service, Event, CafeInfo } from '@/types'
import GallerySection from '@/components/sections/Gallery'

export default function LandingPage() {
  const [services, setServices] = useState<Service[]>([])
  const [events, setEvents] = useState<Event[]>([])
  const [CafeInfo, setCafeInfo] = useState<CafeInfo>()
  const loggedIn = isLoggedIn()

  useEffect(() => {
    serviceApi.list(0, 4).then(r => setServices(r.data))
    eventApi.list(0, 3).then(r => setEvents(r.data))
    cafeApi.get().then((res)=>{
      setCafeInfo(res.data)
    }) 
  }, [])

  return (
    <div className="space-y-8">
      {/* ── Hero ── */}
      <section className="relative h-72 mx-4 mt-4 rounded-3xl overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#c8a97e]/20 to-[#1a1a1a] z-10" />
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/images/hero.jpg')" }}
        />
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center p-6 space-y-4">
          <div className="p-3 bg-[#c8a97e]/20 rounded-2xl backdrop-blur-sm">
            <Coffee className="text-[#c8a97e]" size={36} />
          </div>
          <h1 className="text-3xl font-bold text-white">{CafeInfo?.name}</h1>
          <p className="text-gray-300 text-sm">{CafeInfo?.about}</p>
          {!loggedIn && (
            <Link href="/login">
              <Button size="sm">رزرو آنلاین</Button>
            </Link>
          )}
        </div>
      </section>

      {/* ── Info ── */}
      <section className="px-4 grid grid-cols-3 gap-3">
        {[
          { icon: Clock, label: '۸ صبح تا ۱۲ شب', sub: 'ساعت کاری' },
          { icon: MapPin, label:CafeInfo?.address, sub: 'آدرس' },
          { icon: Phone, label: CafeInfo?.phone, sub: 'تلفن' },
        ].map(({ icon: Icon, label, sub }) => (
          <Card key={sub} className="text-center space-y-1">
            <Icon className="text-[#c8a97e] mx-auto" size={20} />
            <p className="text-xs font-semibold text-white">{label}</p>
            <p className="text-[10px] text-gray-400">{sub}</p>
          </Card>
        ))}
      </section>

      {/* ── Gallery ── */}
      <GallerySection />

      {/* ── Services Preview ── */}
      <section className="px-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-lg">خدمات ما</h2>
          <Link href="/services" className="text-[#c8a97e] text-sm flex items-center gap-1">
            همه <ChevronLeft size={16} />
          </Link>
        </div>
        <div className="space-y-2">
          {services.map((s) => (
            <Card key={s.id} className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-sm">{s.name}</p>
                <p className="text-gray-400 text-xs mt-0.5">
                  {s.duration_minutes} دقیقه
                </p>
              </div>
              <div className="text-left">
                <p className="text-[#c8a97e] font-bold text-sm">
                  {s.price.toLocaleString('fa-IR')} ت
                </p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* ── Events Preview ── */}
      <section className="px-4 space-y-3 pb-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-lg">رویدادها</h2>
          <Link href="/events" className="text-[#c8a97e] text-sm flex items-center gap-1">
            همه <ChevronLeft size={16} />
          </Link>
        </div>
        <div className="space-y-2">
          {events.map((ev) => (
            <Card key={ev.id} className="space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold text-sm">{ev.name}</p>
                  <p className="text-gray-400 text-xs mt-0.5 flex items-center gap-1">
                    <CalendarDays size={12} />
                    {new Date(ev.event_date).toLocaleDateString('fa-IR')}
                  </p>
                </div>
                <Link href="/events">
                  <Button size="sm" variant="outline">ثبت‌نام</Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  )
}