
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Warehouse,
  Package,
  Truck,
  Users,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const navigation = [
  {
    name: 'Dashboard',
    path: '/dashboard',
    icon: LayoutDashboard,
    roles: ['Admin', 'Auditor'],
  },
  {
    name: 'Warehouse',
    path: '/warehouse',
    icon: Warehouse,
    roles: ['Admin', 'Auditor', 'Technician'],
  },
  {
    name: 'Pallet Management',
    path: '/pallets',
    icon: Package,
    roles: ['Admin', 'Technician'],
  },
  {
    name: 'Shuttle Status',
    path: '/shuttle',
    icon: Truck,
    roles: ['Admin', 'Auditor', 'Technician'],
  },
  {
    name: 'User Management',
    path: '/users',
    icon: Users,
    roles: ['Admin'],
  },
]

function Sidebar() {
  const { user } = useAuth()

  const filteredNavigation = navigation.filter((item) =>
    user && item.roles.includes(user.role),
  )

  return (
    <aside className="min-h-screen w-64 shrink-0 bg-slate-900 p-6 text-white">
      <h1 className="mb-10 text-xl font-bold">Warehouse MS</h1>

      <nav className="space-y-2">
        {filteredNavigation.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800'
                }`
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          )
        })}
      </nav>
    </aside>
  )
}

export default Sidebar
