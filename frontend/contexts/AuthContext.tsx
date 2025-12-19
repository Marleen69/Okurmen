'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { api } from '@/lib/api'

export type UserRole = 'ADMIN' | 'STUDENT'

interface User {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
  role: UserRole
}

interface AuthContextType {
  user: User | null
  token: string | null
  loading: boolean
  login: (username: string, password: string) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    // Проверяем наличие токена в localStorage при загрузке
    const storedToken = localStorage.getItem('auth_token')
    if (storedToken) {
      setToken(storedToken)
      fetchUser(storedToken)
    } else {
      setLoading(false)
    }
  }, [])

  const fetchUser = async (authToken: string) => {
    try {
      // Здесь можно добавить эндпоинт для получения информации о пользователе
      // Пока используем токен для установки заголовков
      setToken(authToken)
      // В реальном приложении здесь был бы запрос к /api/user/me
      setLoading(false)
    } catch (error) {
      console.error('Ошибка загрузки пользователя:', error)
      localStorage.removeItem('auth_token')
      setToken(null)
      setUser(null)
      setLoading(false)
    }
  }

  const login = async (username: string, password: string) => {
    try {
      const data = await api.login(username, password)
      const authToken = data.token

      // Сохраняем токен
      localStorage.setItem('auth_token', authToken)
      setToken(authToken)

      // Используем информацию о пользователе из ответа API
      if (data.user) {
        setUser({
          id: data.user.id,
          username: data.user.username,
          email: data.user.email || '',
          first_name: data.user.first_name || '',
          last_name: data.user.last_name || '',
          role: data.user.role, // ADMIN или STUDENT
        })
      } else {
        // Fallback: пробуем определить роль через запрос к админскому эндпоинту
        try {
          await api.getExams()
          setUser({
            id: 0,
            username: username,
            email: '',
            first_name: '',
            last_name: '',
            role: 'ADMIN',
          })
        } catch {
          setUser({
            id: 0,
            username: username,
            email: '',
            first_name: '',
            last_name: '',
            role: 'STUDENT',
          })
        }
      }
    } catch (error: any) {
      throw error
    }
  }

  const logout = () => {
    localStorage.removeItem('auth_token')
    setToken(null)
    setUser(null)
    router.push('/login')
  }

  const value: AuthContextType = {
    user,
    token,
    loading,
    login,
    logout,
    isAuthenticated: !!token,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

