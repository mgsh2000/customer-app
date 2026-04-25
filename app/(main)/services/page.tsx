'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { serviceApi, scheduleApi, reservationApi } from '@/lib/api'
import { getPhone, isLoggedIn } from '@/lib/auth'
import { useToast } from '@/hooks/useToast'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Modal from '@/components/ui/Modal'
import type { Service, TimeSlot } from '@/types'
import { Clock, DollarSign, ChevronLeft, CalendarDays } from 'lucide-react'

export default function ServicesPage() {
  const router = useRouter()
  const toast = useToast()

  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)

  // ── Modal رزرو ──
  const [selected, setSelected] = useState<Service | null>(null)
  const [date, setDate] = useState('')
  const [slots, setSlots] = useState<TimeSlot[]>([])
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null)
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [reserving, setReserving] = useState(false)

  useEffect(() => {
    serviceApi.list().then((r) => setServices(r.data)).finally(() => setLoading(false))
  }, [])

  const openReserve = (service: Service) => {
    if (!isLoggedIn()) {
      router.push('/login')
      return
    }
    setSelected(service)
    setDate('')
    setSlots([])
    setSelectedSlot(null)
  }

  const loadSlots = async () => {
    if (!selected || !date) return
    setSlotsLoading(true)
    try {
      const { data } = await scheduleApi.getAvailableSlots(selected.id, date)
      setSlots(data.available_slots)
      if (data.available_slots.length === 0) {
        toast.error('در این تاریخ ظرفیت خالی وجود ندارد')
      }
    } catch {
      toast.error('خطا در دریافت زمان‌های خالی')
    } finally {
      setSlotsLoading(false)
    }
  }

  useEffect(() => {
    if (date) loadSlots()
  }, [date])

  const handleReserve = async () => {
    if (!selected || !date || !selectedSlot) return
    const phone = getPhone()
    if (!phone) { router.push('/login'); return }

    setReserving(true)
    try {
      await reservationApi.create({
        customer_phone: phone,
        service_id: selected.id,
        reservation_date: date,
        reservation_time: selectedSlot,
      })
      toast.success('رزرو با موفقیت ثبت شد')
      setSelected(null)
      router.push('/my-reservations')
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'خطا در ثبت رزرو')
    } finally {
      setReserving(false)
    }
  }

  const today = new Date().toISOString().split('T')[0]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-[#c8a97e] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="px-4 pt-6 space-y-4">
      <h1 className="text-xl font-bold">خدمات کافه</h1>

      {services.map((service) => (
        <Card key={service.id} className="space-y-3">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <h3 className="font-semibold">{service.name}</h3>
              {service.description && (
                <p className="text-gray-400 text-sm">{service.description}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm text-gray-400">
            <span className="flex items-center gap-1">
              <Clock size={14} className="text-[#c8a97e]" />
              {service.duration_minutes} دقیقه
            </span>
            <span className="flex items-center gap-1">
              <DollarSign size={14} className="text-[#c8a97e]" />
              {service.price.toLocaleString('fa-IR')} تومان
            </span>
          </div>

          <div className="text-xs text-gray-500 flex items-center gap-1">
            <Clock size={12} />
            {service.working_hour_start.slice(0, 5)} تا{' '}
            {service.working_hour_end.slice(0, 5)}
          </div>

          <Button
            fullWidth
            onClick={() => openReserve(service)}
          >
            رزرو این خدمت
          </Button>
        </Card>
      ))}

      {/* Modal رزرو */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={`رزرو: ${selected?.name}`}
      >
        <div className="space-y-4">
          {/* انتخاب تاریخ */}
          <div className="space-y-1.5">
            <label className="block text-sm text-gray-300 flex items-center gap-1">
              <CalendarDays size={15} /> انتخاب تاریخ
            </label>
            <input
              type="date"
              min={today}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-[#3a3a3a] border border-[#4a4a4a] rounded-xl px-4 py-3 text-white outline-none focus:border-[#c8a97e]"
            />
          </div>

          {/* انتخاب ساعت */}
          {date && (
            <div className="space-y-2">
              <label className="block text-sm text-gray-300">
                انتخاب ساعت
              </label>
              {slotsLoading ? (
                <div className="flex justify-center py-4">
                  <div className="w-6 h-6 border-2 border-[#c8a97e] border-t-transparent rounded-full animate-spin" />
                </div>
              ) : slots.length > 0 ? (
                <div className="grid grid-cols-3 gap-2">
                  {slots.map((slot) => (
                    <button
                      key={slot.start_time}
                      onClick={() => setSelectedSlot(slot.start_time)}
                      className={`
                        py-2 rounded-xl border text-sm transition-all
                        ${selectedSlot === slot.start_time
                          ? 'border-[#c8a97e] bg-[#c8a97e]/20 text-[#c8a97e]'
                          : 'border-[#3a3a3a] text-gray-300 hover:border-gray-500'
                        }
                      `}
                    >
                      {slot.start_time.slice(0, 5)}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 text-sm py-3">
                  ظرفیت خالی وجود ندارد
                </p>
              )}
            </div>
          )}

          <Button
            fullWidth
            loading={reserving}
            disabled={!selectedSlot}
            onClick={handleReserve}
          >
            تأیید رزرو
          </Button>
        </div>
      </Modal>
    </div>
  )
}