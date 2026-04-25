import Cookies from 'js-cookie'

export const saveTokens = (access: string, refresh: string) => {
  Cookies.set('access_token', access, { expires: 1 })
  Cookies.set('refresh_token', refresh, { expires: 7 })
}

export const clearTokens = () => {
  Cookies.remove('access_token')
  Cookies.remove('refresh_token')
}

export const getToken = (): string | undefined =>
  Cookies.get('access_token')

export const getPhone = (): string | null => {
  const token = getToken()
  if (!token) return null
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    return payload.sub as string
  } catch {
    return null
  }
}

export const isLoggedIn = (): boolean => {
  const token = getToken()
  if (!token) return false
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    const exp = payload.exp as number
    return exp * 1000 > Date.now()
  } catch {
    return false
  }
}

export const logout = () => {
  clearTokens()
}