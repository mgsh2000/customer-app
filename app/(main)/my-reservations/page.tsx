'use client'
import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { reservationApi, eventApi } from '@/lib/api'
import { isLoggedIn } from '@/lib/auth'
import { useToast } from '@/hooks/useToast'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import type { Reservation, Event } from '@/types'
import {
  Clock,
  CalendarDays,
  Coffee,
  AlertCircle,
  PartyPopper,
  Filter,
  ChevronDown,
} from 'lucide-react'

// ── تب ──
type Tab = 'reservations' | 'events'

// ── فیلتر رزرو ──
type ReservationFilter = 'all' | 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'past'

// ── فیلتر رویداد ──
type EventFilter = 'all' | 'upcoming' | 'past'

// ── وضعیت رزرو ──
const statusMap: Record<string, { label: string; color: string }> = {
  pending:   { label: 'در انتظار',  color: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20' },
  confirmed: { label: 'تأیید شده', color: 'text-green-400  bg-green-400/10  border-green-400/20'  },
  cancelled: { label: 'لغو شده',   color: 'text-red-400    bg-red-400/10    border-red-400/20'    },
  completed: { label: 'انجام شده', color: 'text-blue-400   bg-blue-400/10   border-blue-400/20'   },
  no_show:   { label: 'عدم حضور',  color: 'text-gray-400   bg-gray-400/10   border-gray-400/20'   },
}

// ── فیلترهای رزرو ──
const reservationFilters: { value: ReservationFilter; label: string }[] = [
  { value: 'all',       label: 'همه'         },
  { value: 'pending',   label: 'در انتظار'   },
  { value: 'confirmed', label: 'تأیید شده'   },
  { value: 'completed', label: 'انجام شده'   },
  { value: 'cancelled', label: 'لغو شده'     },
  { value: 'past',      label: 'گذشته'       },
]

// ── فیلترهای رویداد ──
const eventFilters: { value: EventFilter; label: string }[] = [
  { value: 'all',      label: 'همه'    },
  { value: 'upcoming', label: 'آینده'  },
  { value: 'past',     label: 'گذشته'  },
]

export default function MyReservationsPage() {
  const router  = useRouter()
  const toast   = useToast()

  const [tab, setTab]                           = useState<Tab>('reservations')
  const [reservations, setReservations]         = useState<Reservation[]>([])
  const [events, setEvents]                     = useState<Event[]>([])
  const [loading, setLoading]                   = useState(true)
  const [cancelling, setCancelling]             = useState<number | null>(null)
  const [cancellingEvent, setCancellingEvent]   = useState<number | null>(null)
  const [resFilter, setResFilter]               = useState<ReservationFilter>('all')
  const [evFilter, setEvFilter]                 = useState<EventFilter>('all')
  const [showResFilter, setShowResFilter]       = useState(false)
  const [showEvFilter, setShowEvFilter]         = useState(false)

  useEffect(() => {
    if (!isLoggedIn()) { router.push('/login'); return }
    loadAll()
  }, [])

  const loadAll = async () => {
    setLoading(true)
    try {
      const [resRes, evRes] = await Promise.all([
        reservationApi.myReservations(),
        eventApi.myEvents(),
      ])
      setReservations(resRes.data)
      setEvents(evRes.data)
    } catch {
      toast.error('خطا در دریافت اطلاعات')
    } finally {
      setLoading(false)
    }
  }

  // ── فیلتر رزروها ──
  const filteredReservations = useCallback((): Reservation[] => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    return reservations.filter((r) => {
      const rDate = new Date(r.reservation_date)

      if (resFilter === 'past') {
        return rDate < today
      }
      if (resFilter === 'all') return true
      return r.status === resFilter
    })
  }, [reservations, resFilter])

  // ── فیلتر رویدادها ──
  const filteredEvents = useCallback((): Event[] => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    return events.filter((ev) => {
      const evDate = new Date(ev.event_date)

      if (evFilter === 'upcoming') return evDate >= today
      if (evFilter === 'past')     return evDate < today
      return true
    })
  }, [events, evFilter])

  // ── لغو رزرو ──
  const handleCancelReservation = async (id: number) => {
    setCancelling(id)
    try {
      await reservationApi.cancel(id)
      toast.success('رزرو لغو شد')
      setReservations((prev) =>
        prev.map((r) => r.id === id ? { ...r, status: 'cancelled' } : r)
      )
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'خطا در لغو رزرو')
    } finally {
      setCancelling(null)
    }
  }

  // ── لغو ثبت‌نام رویداد ──
  const handleCancelEvent = async (eventId: number) => {
    setCancellingEvent(eventId)
    try {
      await eventApi.cancelRegistration(eventId)
      toast.success('ثبت‌نام لغو شد')
      setEvents((prev) => prev.filter((ev) => ev.id !== eventId))
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'خطا در لغو ثبت‌نام')
    } finally {
      setCancellingEvent(null)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-[#c8a97e] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const resData = filteredReservations()
  const evData  = filteredEvents()

  return (
    <div className="px-4 pt-6 space-y-4 pb-6">

      {/* ── عنوان ── */}
      <h1 className="text-xl font-bold">رزروها و رویدادهای من</h1>

      {/* ── تب ── */}
      <div className="flex bg-[#2a2a2a] rounded-2xl p-1 gap-1">
        <button
          onClick={() => setTab('reservations')}
          className={`
            flex-1 py-2.5 rounded-xl text-sm font-medium transition-all
            ${tab === 'reservations'
              ? 'bg-[#c8a97e] text-black'
              : 'text-gray-400 hover:text-white'
            }
          `}
        >
          رزروها
          {reservations.length > 0 && (
            <span className={`
              mr-1.5 text-xs px-1.5 py-0.5 rounded-full
              ${tab === 'reservations' ? 'bg-black/20' : 'bg-[#3a3a3a]'}
            `}>
              {reservations.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setTab('events')}
          className={`
            flex-1 py-2.5 rounded-xl text-sm font-medium transition-all
            ${tab === 'events'
              ? 'bg-[#c8a97e] text-black'
              : 'text-gray-400 hover:text-white'
            }
          `}
        >
          رویدادها
          {events.length > 0 && (
            <span className={`
              mr-1.5 text-xs px-1.5 py-0.5 rounded-full
              ${tab === 'events' ? 'bg-black/20' : 'bg-[#3a3a3a]'}
            `}>
              {events.length}
            </span>
          )}
        </button>
      </div>

      {/* ══════════════════════════════════════
          تب رزروها
      ══════════════════════════════════════ */}
      {tab === 'reservations' && (
        <div className="space-y-3">

          {/* ── فیلتر رزرو ── */}
          <div className="relative">
            <button
              onClick={() => setShowResFilter(!showResFilter)}
              className="flex items-center gap-2 bg-[#2a2a2a] border border-[#3a3a3a] rounded-xl px-4 py-2.5 text-sm w-full"
            >
              <Filter size={15} className="text-[#c8a97e]" />
              <span className="flex-1 text-right">
                {reservationFilters.find(f => f.value === resFilter)?.label}
              </span>
              <ChevronDown
                size={15}
                className={`text-gray-400 transition-transform ${showResFilter ? 'rotate-180' : ''}`}
              />
            </button>

            {showResFilter && (
              <div className="absolute top-full mt-1 left-0 right-0 bg-[#2a2a2a] border border-[#3a3a3a] rounded-xl overflow-hidden z-20 shadow-xl">
                {reservationFilters.map((f) => (
                  <button
                    key={f.value}
                    onClick={() => {
                      setResFilter(f.value)
                      setShowResFilter(false)
                    }}
                    className={`
                      w-full text-right px-4 py-3 text-sm transition-colors
                      ${resFilter === f.value
                        ? 'text-[#c8a97e] bg-[#c8a97e]/10'
                        : 'text-gray-300 hover:bg-[#3a3a3a]'
                      }
                    `}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── لیست رزروها ── */}
          {resData.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-500 space-y-3">
              <Coffee size={44} className="opacity-30" />
              <p className="text-sm">رزروی یافت نشد</p>
              {resFilter === 'all' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => router.push('/services')}
                >
                  رزرو خدمت
                </Button>
              )}
            </div>
          ) : (
            resData.map((r) => {
              const st       = statusMap[r.status]
              const canCancel = ['pending', 'confirmed'].includes(r.status)
              const isPast   = new Date(r.reservation_date) < new Date(
                new Date().setHours(0, 0, 0, 0)
              )

              return (
                <Card key={r.id} className="space-y-3">
                  {/* سربرگ */}
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-sm">
                      {r.service?.name ?? `خدمت #${r.service_id}`}
                    </h3>
                    <span className={`
                      text-xs px-2.5 py-1 rounded-full font-medium border
                      ${st.color}
                    `}>
                      {st.label}
                    </span>
                  </div>

                  {/* اطلاعات */}
                  <div className="grid grid-cols-2 gap-2 text-sm text-gray-400">
                    <span className="flex items-center gap-1.5">
                      <CalendarDays size={13} className="text-[#c8a97e]" />
                      {new Date(r.reservation_date).toLocaleDateString('fa-IR')}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock size={13} className="text-[#c8a97e]" />
                      {r.reservation_time.slice(0, 5)}
                    </span>
                  </div>

                  {/* نشانگر گذشته */}
                  {isPast && r.status !== 'cancelled' && (
                    <p className="text-xs text-gray-500 border-t border-[#3a3a3a] pt-2">
                      این رزرو گذشته است
                    </p>
                  )}

                  {/* دکمه لغو */}
                  {canCancel && !isPast && (
                    <Button
                      fullWidth
                      variant="danger"
                      size="sm"
                      loading={cancelling === r.id}
                      onClick={() => handleCancelReservation(r.id)}
                    >
                      <AlertCircle size={15} />
                      لغو رزرو
                    </Button>
                  )}
                </Card>
              )
            })
          )}
        </div>
      )}

      {/* ══════════════════════════════════════
          تب رویدادها
      ══════════════════════════════════════ */}
      {tab === 'events' && (
        <div className="space-y-3">

          {/* ── فیلتر رویداد ── */}
          <div className="relative">
            <button
              onClick={() => setShowEvFilter(!showEvFilter)}
              className="flex items-center gap-2 bg-[#2a2a2a] border border-[#3a3a3a] rounded-xl px-4 py-2.5 text-sm w-full"
            >
              <Filter size={15} className="text-[#c8a97e]" />
              <span className="flex-1 text-right">
                {eventFilters.find(f => f.value === evFilter)?.label}
              </span>
              <ChevronDown
                size={15}
                className={`text-gray-400 transition-transform ${showEvFilter ? 'rotate-180' : ''}`}
              />
            </button>

            {showEvFilter && (
              <div className="absolute top-full mt-1 left-0 right-0 bg-[#2a2a2a] border border-[#3a3a3a] rounded-xl overflow-hidden z-20 shadow-xl">
                {eventFilters.map((f) => (
                  <button
                    key={f.value}
                    onClick={() => {
                      setEvFilter(f.value)
                      setShowEvFilter(false)
                    }}
                    className={`
                      w-full text-right px-4 py-3 text-sm transition-colors
                      ${evFilter === f.value
                        ? 'text-[#c8a97e] bg-[#c8a97e]/10'
                        : 'text-gray-300 hover:bg-[#3a3a3a]'
                      }
                    `}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── لیست رویدادها ── */}
          {evData.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-500 space-y-3">
              <PartyPopper size={44} className="opacity-30" />
              <p className="text-sm">رویدادی یافت نشد</p>
              {evFilter === 'all' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => router.push('/events')}
                >
                  مشاهده رویدادها
                </Button>
              )}
            </div>
          ) : (
            evData.map((ev) => {
              const isPast = new Date(ev.event_date) < new Date(
                new Date().setHours(0, 0, 0, 0)
              )

              return (
                <Card key={ev.id} className="space-y-3">
                  {/* سربرگ */}
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-sm">{ev.name}</h3>
                    <span className={`
                      text-xs px-2.5 py-1 rounded-full border font-medium
                      ${isPast
                        ? 'text-gray-400 bg-gray-400/10 border-gray-400/20'
                        : 'text-green-400 bg-green-400/10 border-green-400/20'
                      }
                    `}>
                      {isPast ? 'گذشته' : 'آینده'}
                    </span>
                  </div>

                  {/* توضیحات */}
                  {ev.description && (
                    <p className="text-gray-400 text-xs">{ev.description}</p>
                  )}

                  {/* اطلاعات */}
                  <div className="grid grid-cols-2 gap-2 text-sm text-gray-400">
                    <span className="flex items-center gap-1.5">
                      <CalendarDays size={13} className="text-[#c8a97e]" />
                      {new Date(ev.event_date).toLocaleDateString('fa-IR')}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock size={13} className="text-[#c8a97e]" />
                      {ev.event_time.slice(0, 5)}
                    </span>
                  </div>

                  {/* دکمه لغو ثبت‌نام */}
                  {!isPast && (
                    <Button
                      fullWidth
                      variant="danger"
                      size="sm"
                      loading={cancellingEvent === ev.id}
                      onClick={() => handleCancelEvent(ev.id)}
                    >
                      <AlertCircle size={15} />
                      لغو ثبت‌نام
                    </Button>
                  )}
                </Card>
              )
            })
          )}
        </div>
      )}
    </div>
  )
}