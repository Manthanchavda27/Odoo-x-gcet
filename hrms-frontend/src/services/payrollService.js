import api from './api'

// Mock payroll data
const mockPayroll = [
  {
    id: '1',
    employeeId: 'ADM001',
    employeeName: 'Admin User',
    employeeEmail: 'admin@hrms.com',
    salary: 1200000,
    baseSalary: 1200000,
    allowances: 150000,
    deductions: 50000,
    paymentMethod: 'Bank Transfer',
    accountNumber: '****1234',
    bankName: 'State Bank of India'
  },
  {
    id: '2',
    employeeId: 'EMP001',
    employeeName: 'John Doe',
    employeeEmail: 'employee@hrms.com',
    salary: 800000,
    baseSalary: 800000,
    allowances: 100000,
    deductions: 40000,
    paymentMethod: 'Bank Transfer',
    accountNumber: '****5678',
    bankName: 'HDFC Bank'
  }
]

export const payrollService = {
  getMyPayroll: async () => {
    try {
      const response = await api.get('/payroll/me')
      return response.data.payroll || response.data
    } catch (error) {
      if (!error.response) {
        console.log('Backend not available, using mock payroll')
        const user = JSON.parse(localStorage.getItem('user') || '{}')
        return mockPayroll.find(p => p.employeeId === user.employeeId) || mockPayroll[1]
      }
      throw error
    }
  },

  getAllPayroll: async () => {
    try {
      const response = await api.get('/payroll')
      return response.data.payrolls || response.data
    } catch (error) {
      if (!error.response) {
        console.log('Backend not available, using mock all payroll')
        return mockPayroll
      }
      throw error
    }
  },

  updateSalary: async (employeeId, salaryData) => {
    try {
      const response = await api.put(`/payroll/${employeeId}/salary`, salaryData)
      return response.data
    } catch (error) {
      if (!error.response) {
        console.log('Backend not available, using mock salary update')
        const payrollIndex = mockPayroll.findIndex(p => p.employeeId === employeeId)
        if (payrollIndex !== -1) {
          mockPayroll[payrollIndex] = { ...mockPayroll[payrollIndex], ...salaryData }
          return mockPayroll[payrollIndex]
        }
        throw new Error('Employee payroll not found')
      }
      throw error
    }
  },
}

