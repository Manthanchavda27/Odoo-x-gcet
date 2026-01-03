import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { employeeService } from '../../services/employeeService'
import { attendanceService } from '../../services/attendanceService'
import { leaveService } from '../../services/leaveService'
import Card from '../../components/common/Card'
import Loading from '../../components/common/Loading'
import { format } from 'date-fns'

const AdminDashboard = () => {
  const { user } = useAuth()
  const [stats, setStats] = useState({
    totalEmployees: 0,
    pendingLeaves: 0,
    presentToday: 0,
  })
  const [loading, setLoading] = useState(true)
  const [recentLeaves, setRecentLeaves] = useState([])
  const [employees, setEmployees] = useState([])

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setLoading(true)

      // Load employees
      try {
        const employeesData = await employeeService.getAllEmployees()
        setEmployees(employeesData.slice(0, 5) || [])
        setStats((prev) => ({ ...prev, totalEmployees: employeesData?.length || 0 }))
      } catch (err) {
        console.error('Error loading employees:', err)
      }

      // Load pending leaves
      try {
        const leavesData = await leaveService.getAllLeaves('pending')
        setRecentLeaves(leavesData.slice(0, 5) || [])
        setStats((prev) => ({ ...prev, pendingLeaves: leavesData?.length || 0 }))
      } catch (err) {
        console.error('Error loading leaves:', err)
      }

      // Load today's attendance
      try {
        const today = format(new Date(), 'yyyy-MM-dd')
        const attendanceData = await attendanceService.getAllAttendance(today, today)
        const presentCount = attendanceData?.filter((a) => a.status === 'present')?.length || 0
        setStats((prev) => ({ ...prev, presentToday: presentCount }))
      } catch (err) {
        console.error('Error loading attendance:', err)
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <Loading message="Loading dashboard..." />
  }

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-2">
          📈 <span className="gradient-text">Admin</span> Dashboard
        </h1>
        <p className="text-gray-400 text-lg">Welcome back, {user?.employee?.name || user?.name || 'Admin'}! ✨</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <div className="flex items-center">
            <div className="flex-shrink-0 glass rounded-xl p-3 animate-glow">
              <svg className="h-8 w-8 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">Total Employees</p>
              <p className="text-2xl font-bold text-white">{stats.totalEmployees}</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center">
            <div className="flex-shrink-0 glass rounded-xl p-3 animate-glow">
              <svg className="h-8 w-8 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">Pending Leaves</p>
              <p className="text-2xl font-bold text-white">{stats.pendingLeaves}</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center">
            <div className="flex-shrink-0 glass rounded-xl p-3 animate-glow">
              <svg className="h-8 w-8 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">Present Today</p>
              <p className="text-2xl font-bold text-white">{stats.presentToday}</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Employees */}
        <Card title="👥 Recent Employees" action={<Link to="/employees" className="text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors">View All →</Link>}>
          {employees.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {employees.map((employee) => (
                <div key={employee.id} className="py-3 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 rounded-full glass flex items-center justify-center animate-glow">
                      <span className="text-sm font-bold text-blue-300">
                        {employee.name?.charAt(0)?.toUpperCase() || 'U'}
                      </span>
                    </div>
                    <div>
                      <Link to={`/profile/${employee.employeeId}`} className="text-sm font-medium text-white hover:text-blue-300 transition-colors">
                        {employee.name}
                      </Link>
                      <p className="text-xs text-gray-400">{employee.email}</p>
                    </div>
                  </div>
                  <span className="text-xs px-2 py-1 glass rounded-lg text-gray-300">
                    {employee.role}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm py-4">No employees found</p>
          )}
        </Card>

        {/* Pending Leave Requests */}
        <Card title="🏖️ Pending Leave Requests" action={<Link to="/leave-approvals" className="text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors">View All →</Link>}>
          {recentLeaves.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {recentLeaves.map((leave) => (
                <div key={leave.id} className="py-3">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-white">{leave.employeeName || leave.employeeId}</p>
                      <p className="text-xs text-gray-400">{leave.type}</p>
                      <p className="text-xs text-gray-400">
                        {format(new Date(leave.startDate), 'MMM dd')} - {format(new Date(leave.endDate), 'MMM dd')}
                      </p>
                    </div>
                    <span className="px-2 py-1 status-pending rounded-xl text-xs font-medium">
                      PENDING
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm py-4">No pending leave requests</p>
          )}
        </Card>
      </div>

      {/* Quick Actions */}
      <Card title="⚡ Quick Actions">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Link
            to="/employees"
            className="glass-card p-6 text-center transition-all duration-300 hover:scale-105 group"
          >
            <div className="text-4xl mb-3 group-hover:animate-bounce">👥</div>
            <div className="text-sm font-medium text-white">Employees</div>
          </Link>
          <Link
            to="/attendance"
            className="glass-card p-6 text-center transition-all duration-300 hover:scale-105 group"
          >
            <div className="text-4xl mb-3 group-hover:animate-bounce">📅</div>
            <div className="text-sm font-medium text-white">Attendance</div>
          </Link>
          <Link
            to="/leave-approvals"
            className="glass-card p-6 text-center transition-all duration-300 hover:scale-105 group"
          >
            <div className="text-4xl mb-3 group-hover:animate-bounce">✅</div>
            <div className="text-sm font-medium text-white">Approvals</div>
          </Link>
          <Link
            to="/payroll"
            className="glass-card p-6 text-center transition-all duration-300 hover:scale-105 group"
          >
            <div className="text-4xl mb-3 group-hover:animate-bounce">💰</div>
            <div className="text-sm font-medium text-white">Payroll</div>
          </Link>
          <Link
            to="/profile"
            className="glass-card p-6 text-center transition-all duration-300 hover:scale-105 group"
          >
            <div className="text-4xl mb-3 group-hover:animate-bounce">👤</div>
            <div className="text-sm font-medium text-white">Profile</div>
          </Link>
        </div>
      </Card>
    </div>
  )
}

export default AdminDashboard

