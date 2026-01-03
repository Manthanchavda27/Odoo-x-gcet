import api from './api'
import { mockSignUp, mockSignIn, initializeMockUsers } from '../utils/mockAuth'

// Check if we should use mock authentication
// Use mock only if explicitly set or if API URL is not provided
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL
const USE_MOCK_AUTH = import.meta.env.VITE_USE_MOCK_AUTH === 'true' || (!API_BASE_URL || API_BASE_URL === '')

// Initialize mock users on first load
if (USE_MOCK_AUTH) {
  initializeMockUsers()
}

export const authService = {
  signUp: async (userData) => {
    if (USE_MOCK_AUTH) {
      try {
        return await mockSignUp(userData)
      } catch (error) {
        // Convert to axios-like error format for consistency
        const mockError = new Error(error.message)
        mockError.response = {
          data: {
            message: error.message,
          },
        }
        throw mockError
      }
    }
    const response = await api.post('/auth/signup', userData)
    return response.data
  },

  signIn: async (email, password) => {
    if (USE_MOCK_AUTH) {
      try {
        return await mockSignIn(email, password)
      } catch (error) {
        // Convert to axios-like error format for consistency
        const mockError = new Error(error.message)
        mockError.response = {
          data: {
            message: error.message,
          },
        }
        throw mockError
      }
    }
    const response = await api.post('/auth/signin', { email, password })
    return response.data
  },

  getCurrentUser: async () => {
    if (USE_MOCK_AUTH) {
      // Return user from localStorage
      const user = localStorage.getItem('user')
      return user ? { user: JSON.parse(user) } : null
    }
    const response = await api.get('/auth/me')
    // Backend returns: { success: true, user: { id, employeeId, email, role, employee } }
    return response.data
  },
}

