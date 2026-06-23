import { NavLink } from 'react-router-dom'
import { LayoutDashboard, BookOpen, Tag, MessageSquare, Users, Menu, Headphones } from 'lucide-react'
import { useAdminStore } from '../../store'

const NAV = [
  { to: '/',            icon: LayoutDashboard, label: 'Dashboard'   },
  { to: '/books',       icon: BookOpen,        label: 'Books'        },
  { to: '/categories',  icon: Tag,             label: 'Categories'   },
  { to: '/requests',    icon: MessageSquare,   label: 'Requests'     },
  { to: '/users',       icon: Users,           label: 'Users'        },
]

export default function Sidebar() {
  const { sidebarOpen, toggleSidebar } = useAdminStore()

  return (
    <aside className={`flex flex-col bg-bg-2 border-r border-bg-4 transition-all duration-200 ${sidebarOpen ? 'w-56' : 'w-16'}`}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-14 border-b border-bg-4">
        <div className="w-8 h-8 bg-brand rounded-lg flex items-center justify-center flex-shrink-0">
          <Headphones size={16} className="text-white" />
        </div>
        {sidebarOpen && <span className="font-display font-bold text-ink-1 text-sm">AudioBook Admin</span>}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 space-y-0.5 px-2">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all
               ${isActive ? 'bg-brand/10 text-brand' : 'text-ink-2 hover:bg-bg-3 hover:text-ink-1'}`
            }
          >
            <Icon size={18} className="flex-shrink-0" />
            {sidebarOpen && label}
          </NavLink>
        ))}
      </nav>

      {/* Toggle */}
      <button
        onClick={toggleSidebar}
        className="flex items-center justify-center h-12 border-t border-bg-4 text-ink-3 hover:text-ink-1 transition-colors"
      >
        <Menu size={18} />
      </button>
    </aside>
  )
}
