
import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import Unauthorized from '../../pages/Unauthorized'

interface ProtectedRouteProps {
  children: ReactNode
  allowedRoles?: ('Admin' | 'Auditor' | 'Technician')[]
}

function ProtectedRoute({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-slate-600">Loading...</p>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

if (allowedRoles && !allowedRoles.includes(user.role)) {
  return <Unauthorized />
}

  return <>{children}</>
}

export default ProtectedRoute
