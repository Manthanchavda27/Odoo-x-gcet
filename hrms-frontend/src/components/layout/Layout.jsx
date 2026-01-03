import React from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const Layout = ({ children }) => {
  const { user, signOut, isAdmin } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    signOut()
    navigate('/signin')
  }

  const isActive = (path) => location.pathname === path

  const employeeNavItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '🏠' },
    { path: '/profile', label: 'Profile', icon: '👤' },
    { path: '/attendance', label: 'Attendance', icon: '📅' },
    { path: '/leave', label: 'Leave', icon: '🏖️' },
    { path: '/payroll', label: 'Payroll', icon: '💰' },
  ]

  const adminNavItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/employees', label: 'Employees', icon: '👥' },
    { path: '/attendance', label: 'Attendance', icon: '📅' },
    { path: '/leave-approvals', label: 'Leave Approvals', icon: '✅' },
    { path: '/payroll', label: 'Payroll', icon: '💰' },
  ]

  const navItems = isAdmin ? adminNavItems : employeeNavItems

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass-header sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link to="/dashboard" className="text-2xl font-bold gradient-text">
                ✨ Dayflow HRMS
              </Link>
            </div>
            <nav className="hidden md:flex space-x-2">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 flex items-center space-x-2 ${
                    isActive(item.path)
                      ? 'glass-button bg-blue-50 text-blue-600 border-blue-200'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              ))}
            </nav>
            <div className="flex items-center space-x-4">
              <div className="hidden sm:block text-right">
                <div className="text-sm font-medium text-gray-900">{user?.employee?.name || user?.name || user?.email}</div>
                <div className="text-xs text-gray-600">{isAdmin ? 'Administrator' : 'Employee'}</div>
              </div>
              <div className="h-10 w-10 rounded-full glass flex items-center justify-center">
                <span className="text-lg font-bold text-blue-600">
                  {(user?.employee?.name || user?.name)?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation */}
      <nav className="md:hidden glass-header border-t border-white/10">
        <div className="px-2 pt-2 pb-3 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-3 px-3 py-2 rounded-xl text-base font-medium transition-all duration-300 ${
                isActive(item.path)
                  ? 'glass-button bg-blue-50 text-blue-600 border-blue-200'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  )
}

export default Layout

