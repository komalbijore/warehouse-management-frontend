
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/common/ProtectedRoute'

import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Warehouse from './pages/Warehouse'
import PalletManagement from './pages/PalletManagement'
import ShuttleStatus from './pages/ShuttleStatus'
import UserManagement from './pages/UserManagement'
import NotFound from "./pages/NotFound";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />

          <Route path="/login" element={<Login />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={['Admin', 'Auditor']}>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/warehouse"
            element={
              <ProtectedRoute>
                <Warehouse />
              </ProtectedRoute>
            }
          />

          <Route
            path="/pallets"
            element={
              <ProtectedRoute allowedRoles={['Admin', 'Technician']}>
                <PalletManagement />
              </ProtectedRoute>
            }
          />

          <Route
            path="/shuttle"
            element={
              <ProtectedRoute>
                <ShuttleStatus />
              </ProtectedRoute>
            }
          />

          <Route
            path="/users"
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <UserManagement />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
