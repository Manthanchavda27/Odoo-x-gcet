import api from './api'

// Mock employee data
const mockEmployees = [
  {
    id: '1',
    employeeId: 'ADM001',
    name: 'Admin User',
    email: 'admin@hrms.com',
    phone: '+91-9876543210',
    address: '123 Admin Street, Mumbai',
    department: 'Administration',
    position: 'System Administrator',
    salary: 1200000,
    joiningDate: '2023-01-01',
    role: 'admin'
  },
  {
    id: '2',
    employeeId: 'EMP001',
    name: 'John Doe',
    email: 'employee@hrms.com',
    phone: '+91-9876543211',
    address: '456 Employee Avenue, Delhi',
    department: 'Engineering',
    position: 'Software Developer',
    salary: 800000,
    joiningDate: '2023-06-15',
    role: 'employee'
  }
]

export const employeeService = {
  getAllEmployees: async () => {
    try {
      const response = await api.get('/employees')
      return response.data.employees || response.data
    } catch (error) {
      if (!error.response) {
        console.log('Backend not available, using mock employees')
        return mockEmployees
      }
      throw error
    }
  },

  getEmployeeById: async (employeeId) => {
    try {
      const response = await api.get(`/employees/${employeeId}`)
      return response.data.employee || response.data
    } catch (error) {
      if (!error.response) {
        console.log('Backend not available, using mock employee')
        const employee = mockEmployees.find(emp => emp.employeeId === employeeId)
        if (employee) return employee
        throw new Error('Employee not found')
      }
      throw error
    }
  },

  updateEmployee: async (employeeId, data) => {
    try {
      const response = await api.put(`/employees/${employeeId}`, data)
      return response.data.employee || response.data
    } catch (error) {
      if (!error.response) {
        console.log('Backend not available, using mock employee update')
        const employeeIndex = mockEmployees.findIndex(emp => emp.employeeId === employeeId)
        if (employeeIndex !== -1) {
          mockEmployees[employeeIndex] = { ...mockEmployees[employeeIndex], ...data }
          return mockEmployees[employeeIndex]
        }
        throw new Error('Employee not found')
      }
      throw error
    }
  },
}

