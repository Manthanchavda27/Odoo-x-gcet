import api from './api'

// Mock attendance data
let mockAttendance = [
  {
    id: '1',
    employeeId: 'EMP001',
    date: new Date().toISOString().split('T')[0],
    checkIn: new Date().toISOString(),
    checkOut: null,
    status: 'present'
  }
]

export const attendanceService = {
  checkIn: async () => {
    try {
      const response = await api.post('/attendance/checkin')
      return response.data.attendance || response.data
    } catch (error) {
      if (!error.response) {
        console.log('Backend not available, using mock check-in')
        const user = JSON.parse(localStorage.getItem('user') || '{}')
        const today = new Date().toISOString().split('T')[0]
        const existingAttendance = mockAttendance.find(a => 
          a.employeeId === user.employeeId && a.date === today
        )
        
        if (!existingAttendance) {
          const newAttendance = {
            id: Date.now().toString(),
            employeeId: user.employeeId || 'EMP001',
            date: today,
            checkIn: new Date().toISOString(),
            checkOut: null,
            status: 'present'
          }
          mockAttendance.push(newAttendance)
          return newAttendance
        }
        return existingAttendance
      }
      throw error
    }
  },

  checkOut: async () => {
    try {
      const response = await api.post('/attendance/checkout')
      return response.data.attendance || response.data
    } catch (error) {
      if (!error.response) {
        console.log('Backend not available, using mock check-out')
        const user = JSON.parse(localStorage.getItem('user') || '{}')
        const today = new Date().toISOString().split('T')[0]
        const attendanceIndex = mockAttendance.findIndex(a => 
          a.employeeId === user.employeeId && a.date === today
        )
        
        if (attendanceIndex !== -1) {
          mockAttendance[attendanceIndex].checkOut = new Date().toISOString()
          return mockAttendance[attendanceIndex]
        }
        throw new Error('No check-in found for today')
      }
      throw error
    }
  },

  getMyAttendance: async (startDate, endDate) => {
    try {
      const response = await api.get('/attendance/me', {
        params: { startDate, endDate },
      })
      return response.data.attendance || response.data
    } catch (error) {
      if (!error.response) {
        console.log('Backend not available, using mock attendance')
        const user = JSON.parse(localStorage.getItem('user') || '{}')
        return mockAttendance.filter(a => a.employeeId === user.employeeId)
      }
      throw error
    }
  },

  getAllAttendance: async (startDate, endDate, employeeId) => {
    try {
      const params = { startDate, endDate }
      if (employeeId) params.employeeId = employeeId
      const response = await api.get('/attendance', { params })
      return response.data.attendance || response.data
    } catch (error) {
      if (!error.response) {
        console.log('Backend not available, using mock all attendance')
        return employeeId ? mockAttendance.filter(a => a.employeeId === employeeId) : mockAttendance
      }
      throw error
    }
  },
}

