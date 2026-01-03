import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { attendanceService } from '../../services/attendanceService'
import { leaveService } from '../../services/leaveService'
import Card from '../../components/common/Card'
import Loading from '../../components/common/Loading'
import { format } from 'date-fns'

const EmployeeDashboard = () => {
  const { user } = useAuth()
  const [attendance, setAttendance] = useState(null)
  const [loading, setLoading] = useState(true)
  const [leaves, setLeaves] = useState([])

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      const today = format(new Date(), 'yyyy-MM-dd')

      // Load today's attendance
      try {
        const attendanceData = await attendanceService.getMyAttendance(today, today)
        if (attendanceData && attendanceData.length > 0) {
          setAttendance(attendanceData[0])
        }
      } catch (err) {
        console.error('Error loading attendance:', err)
      }

      // Load recent leaves
      try {
        const leavesData = await leaveService.getMyLeaves()
        setLeaves(leavesData.slice(0, 3) || [])
      } catch (err) {
        console.error('Error loading leaves:', err)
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

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return 'status-approved'
      case 'rejected':
        return 'status-rejected'
      case 'pending':
        return 'status-pending'
      case 'present':
        return 'status-present'
      case 'absent':
        return 'status-absent'
      case 'half-day':
        return 'status-half-day'
      default:
        return 'bg-gray-500/20 text-gray-300 border-gray-500/30'
    }
  }

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-2">
          Welcome back, <span className="gradient-text">{user?.employee?.name || user?.name || 'Employee'}</span>! ✨
        </h1>
        <p className="text-gray-400 text-lg">Here's your dashboard overview</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <Card title="👤 Profile">
          <div className="flex items-center space-x-4">
            <div className="flex-shrink-0">
              <div className="h-16 w-16 rounded-full glass flex items-center justify-center animate-glow">
                <span className="text-2xl font-bold text-blue-300">
                  {(user?.employee?.name || user?.name)?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.employee?.name || user?.name}</p>
              <p className="text-sm text-gray-400 truncate">{user?.email}</p>
              <p className="text-sm text-gray-400">ID: {user?.employeeId}</p>
            </div>
          </div>
          <div className="mt-4">
            <Link
              to="/profile"
              className="glass-button px-4 py-2 rounded-xl text-blue-300 hover:text-blue-200 text-sm font-medium inline-block transition-all duration-300"
            >
              View Profile →
            </Link>
          </div>
        </Card>

        {/* Attendance Card */}
        <Card title="📅 Today's Attendance">
          {attendance ? (
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Status:</span>
                <span className={`px-3 py-1 rounded-xl text-sm font-medium ${getStatusColor(attendance.status)}`}>
                  {attendance.status?.toUpperCase() || 'NOT MARKED'}
                </span>
              </div>
              {attendance.checkIn && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Check-in:</span>
                  <span className="text-white font-medium">
                    {format(new Date(attendance.checkIn), 'HH:mm')}
                  </span>
                </div>
              )}
              {attendance.checkOut && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Check-out:</span>
                  <span className="text-white font-medium">
                    {format(new Date(attendance.checkOut), 'HH:mm')}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <p className="text-gray-400 text-sm">No attendance marked for today</p>
          )}
          <div className="mt-4">
            <Link
              to="/attendance"
              className="glass-button px-4 py-2 rounded-xl text-blue-300 hover:text-blue-200 text-sm font-medium inline-block transition-all duration-300"
            >
              View Attendance →
            </Link>
          </div>
        </Card>

        {/* Leave Requests Card */}
        <Card title="🏖️ Recent Leave Requests">
          {leaves.length > 0 ? (
            <div className="space-y-3">
              {leaves.map((leave) => (
                <div key={leave.id} className="glass p-3 rounded-xl">
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-sm font-medium text-white">{leave.type}</p>
                    <span className={`px-2 py-1 rounded-lg text-xs font-medium ${getStatusColor(leave.status)}`}>
                      {leave.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400">
                    {format(new Date(leave.startDate), 'MMM dd')} - {format(new Date(leave.endDate), 'MMM dd')}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-sm">No leave requests</p>
          )}
          <div className="mt-4">
            <Link
              to="/leave"
              className="glass-button px-4 py-2 rounded-xl text-blue-300 hover:text-blue-200 text-sm font-medium inline-block transition-all duration-300"
            >
              Manage Leaves →
            </Link>
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card title="⚡ Quick Actions">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link
            to="/attendance"
            className="glass-card p-6 text-center transition-all duration-300 hover:scale-105 group"
          >
            <div className="text-4xl mb-3 group-hover:animate-bounce">📅</div>
            <div className="text-sm font-medium text-white">Mark Attendance</div>
          </Link>
          <Link
            to="/leave"
            className="glass-card p-6 text-center transition-all duration-300 hover:scale-105 group"
          >
            <div className="text-4xl mb-3 group-hover:animate-bounce">🏖️</div>
            <div className="text-sm font-medium text-white">Apply Leave</div>
          </Link>
          <Link
            to="/profile"
            className="glass-card p-6 text-center transition-all duration-300 hover:scale-105 group"
          >
            <div className="text-4xl mb-3 group-hover:animate-bounce">👤</div>
            <div className="text-sm font-medium text-white">My Profile</div>
          </Link>
          <Link
            to="/payroll"
            className="glass-card p-6 text-center transition-all duration-300 hover:scale-105 group"
          >
            <div className="text-4xl mb-3 group-hover:animate-bounce">💰</div>
            <div className="text-sm font-medium text-white">Payroll</div>
          </Link>
        </div>
      </Card>
    </div>
  )
}

export default EmployeeDashboard

