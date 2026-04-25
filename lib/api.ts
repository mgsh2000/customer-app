import axios from 'axios'
import Cookies from 'js-cookie'

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// ── Request interceptor ──
api.interceptors.request.use((config) => {
  const token = Cookies.get('access_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// ── Response interceptor ──
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config

    if (error.response?.status === 401 && !original._retry) {
      original._retry = true
      const refresh = Cookies.get('refresh_token')

      if (refresh) {
        try {
          const { data } = await axios.post(`${BASE_URL}/auth/refresh`, {
            refresh_token: refresh,
          })
          Cookies.set('access_token', data.access_token, { expires: 1 })
          Cookies.set('refresh_token', data.refresh_token, { expires: 7 })
          original.headers.Authorization = `Bearer ${data.access_token}`
          return api(original)
        } catch {
          Cookies.remove('access_token')
          Cookies.remove('refresh_token')
          if (typeof window !== 'undefined') {
            window.location.href = '/login'
          }
        }
      }
    }

    return Promise.reject(error)
  }
)

// ─────────────────────────────────────────────
// Customer Auth
// ─────────────────────────────────────────────
export const customerApi = {
  /**
   * بررسی وجود مشتری با شماره تماس.
   * اگر موجود باشد → توکن برمی‌گرداند (is_new_customer: false)
   * اگر نباشد → is_new_customer: true (توکن خالی)
   */
  login: (phone_number: string) =>
    api.post('/customers/login', { phone_number }),

  /**
   * ثبت‌نام مشتری جدید + دریافت توکن
   */
  register: (data: {
    phone_number: string
    first_name: string
    last_name: string
    gender: string
  }) => api.post('/customers/register', data),

  /**
   * اطلاعات مشتری لاگین کرده (نیاز به توکن)
   */
  getMe: () => api.get('/customers/me'),

  /**
   * ویرایش پروفایل (نیاز به توکن)
   */
  updateMe: (data: Partial<{
    first_name: string
    last_name: string
    gender: string
  }>) => api.patch('/customers/me', data),

  /**
   * دریافت مشتری با شماره — فقط ادمین
   */
  getByPhone: (phone: string) => api.get(`/customers/${phone}`),
}

// ─────────────────────────────────────────────
// Services
// ─────────────────────────────────────────────
export const serviceApi = {
  list: (skip = 0, limit = 20) =>
    api.get(`/services/?skip=${skip}&limit=${limit}`),

  get: (id: number) => api.get(`/services/${id}`),
}

// ─────────────────────────────────────────────
// Schedule
// ─────────────────────────────────────────────
export const scheduleApi = {
  getAvailableSlots: (serviceId: number, date: string, buffer = 0) =>
    api.get(
      `/schedule/services/${serviceId}/available-slots` +
      `?target_date=${date}&buffer_minutes=${buffer}`
    ),
}

// ─────────────────────────────────────────────
// Reservations
// ─────────────────────────────────────────────
export const reservationApi = {
  create: (data: {
    customer_phone: string
    service_id: number
    reservation_date: string
    reservation_time: string
  }) => api.post('/reservations/', data),

  myReservations: () => api.get('/reservations/my'),

  cancel: (id: number) => api.patch(`/reservations/${id}/cancel`),
}

// ─────────────────────────────────────────────
// Events
// ─────────────────────────────────────────────
export const eventApi = {
  list: (skip = 0, limit = 20) =>
    api.get(`/events/?skip=${skip}&limit=${limit}`),

  get: (id: number) => api.get(`/events/${id}`),

  myEvents: () => api.get('/events/my'),

  register: (eventId: number) =>
    api.post(`/events/${eventId}/register`),

  cancelRegistration: (eventId: number) =>
    api.delete(`/events/${eventId}/register`),
}

// ─── Cafe Info ───
export const cafeApi = {
  get: () => api.get('/cafe/') ,
}

// ─── Gallery ───
export const galleryApi = {
  list: (params?: { category?: string }) =>
    api.get('/gallery/', { params: { active_only: true, ...params } }),
}

export default api