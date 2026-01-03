import React, { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { leaveService } from '../../services/leaveService'
import Card from '../../components/common/Card'
import Loading from '../../components/common/Loading'
import Error from '../../components/common/Error'
import { format, parseISO } from 'date-fns'

const LeaveApprovals = () => {
  const { user } = useAuth()
  const [leaves, setLeaves] = useState([])
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [filter, setFilter] = useState('pending') // 'pending', 'all', 'approved', 'rejected'

  useEffect(() => {
    loadLeaves()
  }, [filter])

  const loadLeaves = async () => {
    try {
      setLoading(true)
      setError('')
      const status = filter === 'all' ? null : filter
      const data = await leaveService.getAllLeaves(status)
      setLeaves(data || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load leave requests')
      console.error('Error loading leaves:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (leaveId, comments = '') => {
    try {
      setProcessing(leaveId)
      setError('')
      setSuccess('')
      await leaveService.updateLeaveStatus(leaveId, 'approved', comments)
      setSuccess('Leave request approved successfully!')
      await loadLeaves()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to approve leave request')
    } finally {
      setProcessing(null)
    }
  }

  const handleReject = async (leaveId, comments = '') => {
    const comment = window.prompt('Please provide a reason for rejection (optional):') || ''
    try {
      setProcessing(leaveId)
      setError('')
      setSuccess('')
      await leaveService.updateLeaveStatus(leaveId, 'rejected', comment)
      setSuccess('Leave request rejected')
      await loadLeaves()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reject leave request')
    } finally {
      setProcessing(null)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return 'status-approved'
      case 'rejected':
        return 'status-rejected'
      case 'pending':
        return 'status-pending'
      default:
        return 'bg-gray-500/20 text-gray-300 border-gray-500/30'
    }
  }

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-2">
          ✅ <span className="gradient-text">Leave</span> Approvals
        </h1>
        <p className="text-gray-400 text-lg">Review and approve leave requests</p>
      </div>

      {error && (
        <div className="glass border border-red-500/30 bg-red-500/10 text-red-300 px-4 py-3 rounded-xl">
          {error}
        </div>
      )}
      {success && (
        <div className="glass border border-green-500/30 bg-green-500/10 text-green-300 px-4 py-3 rounded-xl">
          {success}
        </div>
      )}

      {/* Filter */}
      <Card>
        <div className="flex space-x-2">
          <button
            onClick={() => setFilter('pending')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
              filter === 'pending'
                ? 'glass-button text-blue-300'
                : 'glass text-gray-400 hover:text-white'
            }`}
          >
            Pending
          </button>
          <button
            onClick={() => setFilter('approved')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
              filter === 'approved'
                ? 'glass-button text-blue-300'
                : 'glass text-gray-400 hover:text-white'
            }`}
          >
            Approved
          </button>
          <button
            onClick={() => setFilter('rejected')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
              filter === 'rejected'
                ? 'glass-button text-blue-300'
                : 'glass text-gray-400 hover:text-white'
            }`}
          >
            Rejected
          </button>
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
              filter === 'all'
                ? 'glass-button text-blue-300'
                : 'glass text-gray-400 hover:text-white'
            }`}
          >
            All
          </button>
        </div>
      </Card>

      {/* Leave Requests Table */}
      <Card title="Leave Requests">
        {loading ? (
          <Loading message="Loading leave requests..." />
        ) : leaves.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Employee
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Start Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    End Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Days
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Remarks
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {leaves.map((leave) => {
                  const startDate = parseISO(leave.startDate)
                  const endDate = parseISO(leave.endDate)
                  const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1

                  return (
                    <tr key={leave.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {leave.employeeName || leave.employeeId}
                        </div>
                        <div className="text-sm text-gray-500">{leave.employeeEmail}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {leave.type}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {format(startDate, 'MMM dd, yyyy')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {format(endDate, 'MMM dd, yyyy')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {days} day{days > 1 ? 's' : ''}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-xl text-xs font-medium ${getStatusColor(leave.status)}`}>
                          {leave.status?.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                        {leave.remarks || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {leave.status === 'pending' ? (
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleApprove(leave.id)}
                              disabled={processing === leave.id}
                              className="text-green-400 hover:text-green-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleReject(leave.id)}
                              disabled={processing === leave.id}
                              className="text-red-400 hover:text-red-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">No leave requests found</p>
        )}
      </Card>
    </div>
  )
}

export default LeaveApprovals

