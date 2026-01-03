import React, { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { attendanceService } from '../../services/attendanceService'
import Card from '../../components/common/Card'
import Loading from '../../components/common/Loading'
import Error from '../../components/common/Error'
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isToday, parseISO } from 'date-fns'

const Attendance = () => {
  const { user, isAdmin } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [attendance, setAttendance] = useState([])
  const [todayAttendance, setTodayAttendance] = useState(null)
  const [viewMode, setViewMode] = useState('daily') // 'daily' or 'weekly'
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'))

  useEffect(() => {
    loadAttendance()
  }, [selectedDate, viewMode])

  const loadAttendance = async () => {
    try {
      setLoading(true)
      setError('')

      const startDate = viewMode === 'weekly'
        ? format(startOfWeek(parseISO(selectedDate), { weekStartsOn: 1 }), 'yyyy-MM-dd')
        : selectedDate

      const endDate = viewMode === 'weekly'
        ? format(endOfWeek(parseISO(selectedDate), { weekStartsOn: 1 }), 'yyyy-MM-dd')
        : selectedDate

      const data = await attendanceService.getMyAttendance(startDate, endDate)
      setAttendance(data || [])

      // Find today's attendance
      const today = format(new Date(), 'yyyy-MM-dd')
      const todayData = data?.find((a) => format(parseISO(a.date), 'yyyy-MM-dd') === today)
      setTodayAttendance(todayData || null)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load attendance')
      console.error('Error loading attendance:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleCheckIn = async () => {
    try {
      setLoading(true)
      setError('')
      setSuccess('')
      await attendanceService.checkIn()
      setSuccess('Checked in successfully!')
      await loadAttendance()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to check in')
    } finally {
      setLoading(false)
    }
  }

  const handleCheckOut = async () => {
    try {
      setLoading(true)
      setError('')
      setSuccess('')
      await attendanceService.checkOut()
      setSuccess('Checked out successfully!')
      await loadAttendance()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to check out')
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'present':
        return 'status-present'
      case 'absent':
        return 'status-absent'
      case 'half-day':
        return 'status-half-day'
      case 'leave':
        return 'status-leave'
      default:
        return 'bg-gray-500/20 text-gray-300 border-gray-500/30'
    }
  }

  const weekDays = viewMode === 'weekly'
    ? eachDayOfInterval({
        start: startOfWeek(parseISO(selectedDate), { weekStartsOn: 1 }),
        end: endOfWeek(parseISO(selectedDate), { weekStartsOn: 1 }),
      })
    : [parseISO(selectedDate)]

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          📅 <span className="gradient-text">Attendance</span> Tracker
        </h1>
        <p className="text-gray-600 text-lg">Track your daily attendance and work hours</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl">
          {success}
        </div>
      )}

      {/* Check In/Out Card */}
      {!isAdmin && (
        <Card title="Mark Attendance">
          {todayAttendance ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Status</p>
                  <p className={`mt-1 px-3 py-1 rounded-xl text-sm font-medium inline-block ${getStatusColor(todayAttendance.status)}`}>
                    {todayAttendance.status?.toUpperCase() || 'PRESENT'}
                  </p>
                </div>
                {todayAttendance.checkIn && (
                  <div>
                    <p className="text-sm text-gray-600">Check-in</p>
                    <p className="mt-1 text-lg font-semibold text-gray-900">
                      {format(parseISO(todayAttendance.checkIn), 'HH:mm')}
                    </p>
                  </div>
                )}
                {todayAttendance.checkOut && (
                  <div>
                    <p className="text-sm text-gray-600">Check-out</p>
                    <p className="mt-1 text-lg font-semibold text-gray-900">
                      {format(parseISO(todayAttendance.checkOut), 'HH:mm')}
                    </p>
                  </div>
                )}
              </div>
              {!todayAttendance.checkOut && (
                <button
                  onClick={handleCheckOut}
                  disabled={loading}
                  className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Check Out
                </button>
              )}
            </div>
          ) : (
            <button
              onClick={handleCheckIn}
              disabled={loading}
              className="w-full glass-button px-4 py-2 rounded-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Check In
            </button>
          )}
        </Card>
      )}

      {/* View Controls */}
      <Card>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex space-x-2">
            <button
              onClick={() => setViewMode('daily')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
                viewMode === 'daily'
                  ? 'glass-button text-blue-300'
                  : 'glass text-gray-400 hover:text-white'
              }`}
            >
              Daily
            </button>
            <button
              onClick={() => setViewMode('weekly')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
                viewMode === 'weekly'
                  ? 'glass-button text-blue-300'
                  : 'glass text-gray-400 hover:text-white'
              }`}
            >
              Weekly
            </button>
          </div>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="glass px-3 py-2 rounded-xl text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500/50 focus:border-transparent"
          />
        </div>
      </Card>

      {/* Attendance Records */}
      <Card title={`${viewMode === 'weekly' ? 'Weekly' : 'Daily'} Attendance`}>
        {loading ? (
          <Loading message="Loading attendance..." />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Check-in
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Check-out
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Hours
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {weekDays.map((day) => {
                  const dayStr = format(day, 'yyyy-MM-dd')
                  const dayAttendance = attendance?.find(
                    (a) => format(parseISO(a.date), 'yyyy-MM-dd') === dayStr
                  )

                  const hours = dayAttendance?.checkIn && dayAttendance?.checkOut
                    ? ((new Date(dayAttendance.checkOut) - new Date(dayAttendance.checkIn)) / (1000 * 60 * 60)).toFixed(2)
                    : '-'

                  return (
                    <tr key={dayStr} className={isToday(day) ? 'bg-primary-50' : ''}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {format(day, 'EEE, MMM dd, yyyy')}
                        {isToday(day) && <span className="ml-2 text-primary-600">(Today)</span>}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {dayAttendance ? (
                          <span className={`px-2 py-1 rounded-xl text-xs font-medium ${getStatusColor(dayAttendance.status)}`}>
                            {dayAttendance.status?.toUpperCase() || 'PRESENT'}
                          </span>
                        ) : (
                          <span className="px-2 py-1 rounded-xl text-xs font-medium bg-gray-500/20 text-gray-300">
                            NOT MARKED
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {dayAttendance?.checkIn ? format(parseISO(dayAttendance.checkIn), 'HH:mm') : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {dayAttendance?.checkOut ? format(parseISO(dayAttendance.checkOut), 'HH:mm') : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {hours !== '-' ? `${hours} hrs` : '-'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}

export default Attendance

