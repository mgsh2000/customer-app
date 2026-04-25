'use client'
import { useState, useEffect, useCallback } from 'react'
import { getPhone, isLoggedIn as checkLogin, logout } from '@/lib/auth'
import {customerApi } from '@/lib/api'
import type { Customer } from '@/types'
import { useRouter } from 'next/navigation'

export function useAuth() {
  const router = useRouter()
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [loading, setLoading] = useState(true)
  const [loggedIn, setLoggedIn] = useState(false)

  const loadCustomer = useCallback(async () => {
    const logged = checkLogin()
    setLoggedIn(logged)

    if (!logged) {
      setLoading(false)
      return
    }

    try {
      const { data } = await customerApi.getMe()
      setCustomer(data)
    } catch {
      // توکن نامعتبر یا منقضی
      logout()
      setLoggedIn(false)
      setCustomer(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadCustomer()
  }, [loadCustomer])

  const signOut = () => {
    logout()
    setCustomer(null)
    setLoggedIn(false)
    router.push('/login')
  }

  return {
    customer,
    loading,
    isLoggedIn: loggedIn,
    signOut,
    setCustomer,
    reload: loadCustomer,
  }
}