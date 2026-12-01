
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

interface User {
  id: number
  username: string
  email: string
  role: 'Admin' | 'Auditor' | 'Technician'
  is_authenticated: boolean
}

interface AuthContextType {
  user: User | null
  loading: boolean
  logout: () => void
 refreshUser: () => Promise<boolean>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
const refreshUser = async (): Promise<boolean> => {
  try {
    const response = await api.get('/auth/me/')
    setUser(response.data)
    return true
  } catch {
    setUser(null)
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    return false
  }
}

  const logout = () => {
    setUser(null)
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    navigate('/login')
  }

  useEffect(() => {
    const initializeAuth = async () => {
      if (localStorage.getItem('accessToken')) {
        await refreshUser()
      }

      setLoading(false)
    }

    initializeAuth()
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
