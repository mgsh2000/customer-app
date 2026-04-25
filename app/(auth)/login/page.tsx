'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { customerApi } from '@/lib/api'
import { saveTokens } from '@/lib/auth'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { useToast } from '@/hooks/useToast'
import { Phone, Coffee, User } from 'lucide-react'

// مراحل فرم
type Step = 'phone' | 'register'

export default function LoginPage() {
  const router = useRouter()
  const toast = useToast()

  const [step, setStep] = useState<Step>('phone')
  const [loading, setLoading] = useState(false)

  // مرحله ۱
  const [phone, setPhone] = useState('')
  const [phoneError, setPhoneError] = useState('')

  // مرحله ۲
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('male')

  // ── مرحله ۱: بررسی شماره ──
  const handlePhoneSubmit = async () => {
    setPhoneError('')

    if (!/^09[0-9]{9}$/.test(phone)) {
      setPhoneError('شماره موبایل معتبر نیست (مثال: 09121234567)')
      return
    }

    setLoading(true)
    try {
      const { data } = await customerApi.login(phone)

      if (!data.is_new_customer) {
        // مشتری موجود → ذخیره توکن و رفتن به خانه
        saveTokens(data.access_token, data.refresh_token)
        toast.success(`خوش آمدید ${data.customer?.first_name || ''}!`)
        router.replace('/')
      } else {
        // مشتری جدید → رفتن به مرحله ثبت‌نام
        setStep('register')
      }
    } catch (err: any) {
      toast.error(
        err.response?.data?.detail || 'خطا در ارتباط با سرور'
      )
    } finally {
      setLoading(false)
    }
  }

  // ── مرحله ۲: ثبت‌نام ──
  const handleRegister = async () => {
    if (!firstName.trim()) {
      toast.error('نام را وارد کنید')
      return
    }
    if (!lastName.trim()) {
      toast.error('نام خانوادگی را وارد کنید')
      return
    }

    setLoading(true)
    try {
      const { data } = await customerApi.register({
        phone_number: phone,
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        gender,
      })

      saveTokens(data.access_token, data.refresh_token)
      toast.success('ثبت‌نام با موفقیت انجام شد!')
      router.replace('/')
    } catch (err: any) {
      const detail = err.response?.data?.detail
      if (typeof detail === 'string') {
        toast.error(detail)
      } else if (Array.isArray(detail)) {
        toast.error(detail[0]?.msg || 'خطا در ثبت‌نام')
      } else {
        toast.error('خطا در ثبت‌نام')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent, action: () => void) => {
    if (e.key === 'Enter') action()
  }

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-6 bg-[#1a1a1a]">
      <div className="w-full max-w-sm space-y-8">

        {/* ── Logo ── */}
        <div className="text-center space-y-3">
          <div className="w-20 h-20 bg-[#c8a97e]/20 rounded-3xl flex items-center justify-center mx-auto">
            <Coffee className="text-[#c8a97e]" size={40} />
          </div>
          <h1 className="text-2xl font-bold text-white">کافه غفور</h1>

          {step === 'phone' && (
            <p className="text-gray-400 text-sm">
              برای رزرو، شماره موبایل خود را وارد کنید
            </p>
          )}
          {step === 'register' && (
            <p className="text-gray-400 text-sm">
              اطلاعات خود را تکمیل کنید
            </p>
          )}
        </div>

        {/* ── Step 1: Phone ── */}
        {step === 'phone' && (
          <div className="space-y-4">
            <Input
              label="شماره موبایل"
              type="tel"
              placeholder="09121234567"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value)
                setPhoneError('')
              }}
              onKeyDown={(e) => handleKeyDown(e, handlePhoneSubmit)}
              error={phoneError}
              icon={<Phone size={16} />}
              maxLength={11}
              dir="ltr"
              autoFocus
            />
            <Button
              fullWidth
              size="lg"
              loading={loading}
              onClick={handlePhoneSubmit}
            >
              ادامه
            </Button>
          </div>
        )}

        {/* ── Step 2: Register ── */}
        {step === 'register' && (
          <div className="space-y-4">

            {/* نمایش شماره */}
            <div className="flex items-center gap-2 bg-[#2a2a2a] rounded-xl px-4 py-3">
              <Phone size={16} className="text-[#c8a97e]" />
              <span className="text-sm text-gray-300 dir-ltr">{phone}</span>
              <button
                onClick={() => setStep('phone')}
                className="mr-auto text-xs text-[#c8a97e] hover:underline"
              >
                تغییر
              </button>
            </div>

            <Input
              label="نام"
              placeholder="علی"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              icon={<User size={16} />}
              autoFocus
            />

            <Input
              label="نام خانوادگی"
              placeholder="محمدی"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, handleRegister)}
            />

            {/* جنسیت */}
            <div className="space-y-1.5">
              <label className="block text-sm text-gray-300">جنسیت</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: 'male',   label: 'آقا'  },
                  { value: 'female', label: 'خانم' },
                  { value: 'other',  label: 'سایر' },
                ].map(({ value, label }) => (
                  <button
                    key={value}
                    onClick={() => setGender(value as typeof gender)}
                    className={`
                      py-2.5 rounded-xl border text-sm font-medium transition-all
                      ${gender === value
                        ? 'border-[#c8a97e] bg-[#c8a97e]/20 text-[#c8a97e]'
                        : 'border-[#3a3a3a] text-gray-400 hover:border-gray-500'
                      }
                    `}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <Button
              fullWidth
              size="lg"
              loading={loading}
              onClick={handleRegister}
            >
              ثبت‌نام و ورود
            </Button>

            <Button
              fullWidth
              variant="ghost"
              onClick={() => setStep('phone')}
              disabled={loading}
            >
              بازگشت
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}