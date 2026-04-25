'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { customerApi } from '@/lib/api'
import { useToast } from '@/hooks/useToast'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Card from '@/components/ui/Card'
import { User, Phone, LogOut, Edit2, Check, X } from 'lucide-react'

const genderLabels = { male: 'آقا', female: 'خانم', other: 'سایر' }

export default function ProfilePage() {
  const router = useRouter()
  const toast  = useToast()
  const { customer, loading, isLoggedIn, signOut, setCustomer } = useAuth()

  const [editing, setEditing] = useState(false)
  const [saving,  setSaving]  = useState(false)

  const [firstName, setFirstName] = useState('')
  const [lastName,  setLastName]  = useState('')
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('male')

  useEffect(() => {
    if (!loading && !isLoggedIn) router.push('/login')
  }, [loading, isLoggedIn])

  // وقتی customer لود شد، فرم را پر کن
  useEffect(() => {
    if (customer) {
      setFirstName(customer.first_name)
      setLastName(customer.last_name)
      setGender(customer.gender)
    }
  }, [customer])

  const handleEdit = () => {
    // بازگشت به مقادیر اولیه وقتی ویرایش باز می‌شود
    if (customer) {
      setFirstName(customer.first_name)
      setLastName(customer.last_name)
      setGender(customer.gender)
    }
    setEditing(true)
  }

  const handleCancel = () => {
    // ریست فرم
    if (customer) {
      setFirstName(customer.first_name)
      setLastName(customer.last_name)
      setGender(customer.gender)
    }
    setEditing(false)
  }

  const handleSave = async () => {
    if (!customer) return

    if (!firstName.trim() || !lastName.trim()) {
      toast.error('نام و نام خانوادگی نمی‌توانند خالی باشند')
      return
    }

    setSaving(true)
    try {
      // ارسال فقط فیلدهای تغییر یافته
      const payload: Record<string, string> = {}

      if (firstName.trim() !== customer.first_name)
        payload.first_name = firstName.trim()

      if (lastName.trim() !== customer.last_name)
        payload.last_name = lastName.trim()

      if (gender !== customer.gender)
        payload.gender = gender

      if (Object.keys(payload).length === 0) {
        toast.error('تغییری ایجاد نشده است')
        setEditing(false)
        return
      }

      const { data } = await customerApi.updateMe(payload)
      setCustomer(data)
      setEditing(false)
      toast.success('پروفایل بروزرسانی شد')
    } catch (err: any) {
      const detail = err.response?.data?.detail
      if (typeof detail === 'string') {
        toast.error(detail)
      } else {
        toast.error('خطا در ذخیره اطلاعات')
      }
    } finally {
      setSaving(false)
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
    <div className="px-4 pt-6 space-y-6 pb-6">

      {/* ── آواتار ── */}
      <div className="flex flex-col items-center gap-3">
        <div className="w-24 h-24 rounded-3xl bg-[#c8a97e]/20 flex items-center justify-center">
          <User className="text-[#c8a97e]" size={40} />
        </div>
        <div className="text-center">
          <h2 className="text-xl font-bold">
            {customer?.first_name} {customer?.last_name}
          </h2>
          <p className="text-gray-400 text-sm flex items-center gap-1 justify-center mt-1">
            <Phone size={13} />
            <span dir="ltr">{customer?.phone_number}</span>
          </p>
        </div>
      </div>

      {/* ── اطلاعات ── */}
      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">اطلاعات شخصی</h3>

          {!editing ? (
            <Button size="sm" variant="ghost" onClick={handleEdit}>
              <Edit2 size={15} /> ویرایش
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="ghost"
                onClick={handleCancel}
                disabled={saving}
              >
                <X size={15} /> انصراف
              </Button>
              <Button
                size="sm"
                loading={saving}
                onClick={handleSave}
              >
                <Check size={15} /> ذخیره
              </Button>
            </div>
          )}
        </div>

        {/* ── حالت نمایش ── */}
        {!editing ? (
          <div className="space-y-0 divide-y divide-[#3a3a3a]">
            {[
              { label: 'نام',           value: customer?.first_name },
              { label: 'نام خانوادگی', value: customer?.last_name  },
              {
                label: 'جنسیت',
                value: customer?.gender
                  ? genderLabels[customer.gender]
                  : '—',
              },
            ].map(({ label, value }) => (
              <div
                key={label}
                className="flex justify-between items-center py-3"
              >
                <span className="text-gray-400 text-sm">{label}</span>
                <span className="text-white text-sm font-medium">{value}</span>
              </div>
            ))}
          </div>
        ) : (
          /* ── حالت ویرایش ── */
          <div className="space-y-3">
            <Input
              label="نام"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              autoFocus
            />
            <Input
              label="نام خانوادگی"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
            <div className="space-y-1.5">
              <label className="block text-sm text-gray-300">جنسیت</label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { value: 'male',   label: 'آقا'  },
                    { value: 'female', label: 'خانم' },
                    { value: 'other',  label: 'سایر' },
                  ] as const
                ).map(({ value, label }) => (
                  <button
                    key={value}
                    onClick={() => setGender(value)}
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
          </div>
        )}
      </Card>

      {/* ── خروج ── */}
      <Button fullWidth variant="danger" onClick={signOut}>
        <LogOut size={18} />
        خروج از حساب
      </Button>
    </div>
  )
}