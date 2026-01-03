import api from './api'

// Mock leave data for offline functionality
let mockLeaves = [
  {
    id: '1',
    employeeId: 'EMP001',
    employeeName: 'John Doe',
    employeeEmail: 'employee@hrms.com',
    type: 'annual',
    startDate: '2024-01-15',
    endDate: '2024-01-17',
    status: 'approved',
    remarks: 'Family vacation'
  },
  {
    id: '2',
    employeeId: 'EMP001',
    employeeName: 'John Doe',
    employeeEmail: 'employee@hrms.com',
    type: 'sick',
    startDate: '2024-01-20',
    endDate: '2024-01-20',
    status: 'pending',
    remarks: 'Medical appointment'
  }
]

export const leaveService = {
  applyLeave: async (leaveData) => {
    try {
      const response = await api.post('/leave', leaveData)
      return response.data.leaveRequest || response.data
    } catch (error) {
      // Fallback to mock functionality
      if (!error.response) {
        console.log('Backend not available, using mock leave application')
        
        const user = JSON.parse(localStorage.getItem('user') || '{}')
        const newLeave = {
          id: Date.now().toString(),
          employeeId: user.employeeId || 'EMP001',
          employeeName: user.employee?.name || 'Mock User',
          employeeEmail: user.email || 'user@hrms.com',
          ...leaveData,
          status: 'pending',
          createdAt: new Date().toISOString()
        }
        
        mockLeaves.push(newLeave)
        return newLeave
      }
      throw error
    }
  },

  getMyLeaves: async () => {
    try {
      const response = await api.get('/leave/me')
      return response.data.leaves || response.data
    } catch (error) {
      // Fallback to mock functionality
      if (!error.response) {
        console.log('Backend not available, using mock leaves')
        const user = JSON.parse(localStorage.getItem('user') || '{}')
        return mockLeaves.filter(leave => leave.employeeId === user.employeeId)
      }
      throw error
    }
  },

  getAllLeaves: async (status) => {
    try {
      const params = status ? { status } : {}
      const response = await api.get('/leave', { params })
      return response.data.leaves || response.data
    } catch (error) {
      // Fallback to mock functionality
      if (!error.response) {
        console.log('Backend not available, using mock all leaves')
        return status ? mockLeaves.filter(leave => leave.status === status) : mockLeaves
      }
      throw error
    }
  },

  updateLeaveStatus: async (leaveId, status, comments) => {
    try {
      const response = await api.put(`/leave/${leaveId}/status`, { status, comments })
      return response.data.leaveRequest || response.data
    } catch (error) {
      // Fallback to mock functionality
      if (!error.response) {
        console.log('Backend not available, using mock leave status update')
        const leaveIndex = mockLeaves.findIndex(leave => leave.id === leaveId)
        if (leaveIndex !== -1) {
          mockLeaves[leaveIndex].status = status
          mockLeaves[leaveIndex].comments = comments
          return mockLeaves[leaveIndex]
        }
        throw new Error('Leave not found')
      }
      throw error
    }
  },
}

