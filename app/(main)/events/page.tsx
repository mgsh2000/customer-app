'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { eventApi } from '@/lib/api'
import { getPhone, isLoggedIn } from '@/lib/auth'
import { useToast } from '@/hooks/useToast'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import type { Event } from '@/types'
import { CalendarDays, Clock, Users, PartyPopper } from 'lucide-react'

export default function EventsPage() {
  const router = useRouter()
  const toast = useToast()

  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Event | null>(null)
  const [registering, setRegistering] = useState(false)

  useEffect(() => {
    eventApi.list().then((r) => setEvents(r.data)).finally(() => setLoading(false))
  }, [])

  const handleRegister = async () => {
    if (!isLoggedIn()) { router.push('/login'); return }
    if (!selected) return

    const phone = getPhone()
    if (!phone) { router.push('/login'); return }

    setRegistering(true)
    try {
      await eventApi.register(selected.id, phone)
      toast.success('ثبت‌نام در رویداد انجام شد')
      setSelected(null)
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'خطا در ثبت‌نام')
    } finally {
      setRegistering(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-[#c8a97e] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="px-4 pt-6 space-y-4">
      <h1 className="text-xl font-bold">رویدادها</h1>

      {events.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-500 space-y-3">
          <PartyPopper size={48} className="opacity-30" />
          <p>رویدادی وجود ندارد</p>
        </div>
      ) : (
        events.map((ev) => (
          <Card key={ev.id} className="space-y-3">
            <div>
              <h3 className="font-semibold">{ev.name}</h3>
              {ev.description && (
                <p className="text-gray-400 text-sm mt-1">{ev.description}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 text-sm text-gray-400">
              <span className="flex items-center gap-1">
                <CalendarDays size={13} className="text-[#c8a97e]" />
                {new Date(ev.event_date).toLocaleDateString('fa-IR')}
              </span>
              <span className="flex items-center gap-1">
                <Clock size={13} className="text-[#c8a97e]" />
                {ev.event_time.slice(0, 5)}
              </span>
              <span className="flex items-center gap-1 col-span-2">
                <Users size={13} className="text-[#c8a97e]" />
                {ev.involved_services_count} خدمت درگیر
              </span>
            </div>

            <Button
              fullWidth
              variant="outline"
              onClick={() => setSelected(ev)}
            >
              ثبت‌نام در رویداد
            </Button>
          </Card>
        ))
      )}

      {/* Modal تأیید */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title="تأیید ثبت‌نام"
      >
        <div className="space-y-5">
          <div className="bg-[#3a3a3a] rounded-xl p-4 space-y-2">
            <p className="font-semibold">{selected?.name}</p>
            <p className="text-sm text-gray-400 flex items-center gap-1">
              <CalendarDays size={13} />
              {selected && new Date(selected.event_date).toLocaleDateString('fa-IR')}
              {' — '}
              {selected?.event_time.slice(0, 5)}
            </p>
          </div>
          <p className="text-gray-400 text-sm">
            آیا از ثبت‌نام در این رویداد مطمئن هستید؟
          </p>
          <div className="flex gap-3">
            <Button
              variant="outline"
              fullWidth
              onClick={() => setSelected(null)}
            >
              انصراف
            </Button>
            <Button
              fullWidth
              loading={registering}
              onClick={handleRegister}
            >
              تأیید
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}