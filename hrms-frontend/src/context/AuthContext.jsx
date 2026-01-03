import React, { createContext, useState, useContext, useEffect } from 'react'
import { authService } from '../services/authService'

const AuthContext = createContext(null)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [token, setToken] = useState(localStorage.getItem('token'))

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('token')
      const storedUser = localStorage.getItem('user')

      if (storedToken && storedUser) {
        try {
          setToken(storedToken)
          setUser(JSON.parse(storedUser))
          
          // Verify token with backend if API is available
          const API_BASE_URL = import.meta.env.VITE_API_BASE_URL
          if (API_BASE_URL && API_BASE_URL !== '') {
            try {
              const userData = await authService.getCurrentUser()
              if (userData && userData.user) {
                setUser(userData.user)
                localStorage.setItem('user', JSON.stringify(userData.user))
              }
            } catch (error) {
              // Token invalid, clear storage
              console.error('Token verification failed:', error)
              localStorage.removeItem('token')
              localStorage.removeItem('user')
              setToken(null)
              setUser(null)
            }
          }
        } catch (error) {
          console.error('Auth initialization error:', error)
          localStorage.removeItem('token')
          localStorage.removeItem('user')
        }
      }
      setLoading(false)
    }

    initAuth()
  }, [])

  const signIn = async (email, password) => {
    try {
      const response = await authService.signIn(email, password)
      const { token: newToken, user: userData } = response

      localStorage.setItem('token', newToken)
      localStorage.setItem('user', JSON.stringify(userData))
      setToken(newToken)
      setUser(userData)

      return { success: true }
    } catch (error) {
      // Fallback to mock authentication if backend is not available
      if (!error.response) {
        console.log('Backend not available, using mock authentication')
        
        // Mock users
        const mockUsers = {
          'admin@hrms.com': {
            id: '1',
            employeeId: 'ADM001',
            email: 'admin@hrms.com',
            role: 'admin',
            employee: {
              name: 'Admin User',
              department: 'Administration',
              position: 'System Administrator'
            }
          },
          'employee@hrms.com': {
            id: '2',
            employeeId: 'EMP001',
            email: 'employee@hrms.com',
            role: 'employee',
            employee: {
              name: 'John Doe',
              department: 'Engineering',
              position: 'Software Developer'
            }
          }
        }
        
        const mockUser = mockUsers[email]
        if (mockUser) {
          const mockToken = 'mock-token-' + Date.now()
          localStorage.setItem('token', mockToken)
          localStorage.setItem('user', JSON.stringify(mockUser))
          setToken(mockToken)
          setUser(mockUser)
          return { success: true }
        }
      }
      
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Sign in failed',
      }
    }
  }

  const signUp = async (userData) => {
    try {
      const response = await authService.signUp(userData)
      const { token: newToken, user: newUser } = response

      localStorage.setItem('token', newToken)
      localStorage.setItem('user', JSON.stringify(newUser))
      setToken(newToken)
      setUser(newUser)

      return { success: true }
    } catch (error) {
      // Fallback to mock authentication if backend is not available
      if (!error.response) {
        console.log('Backend not available, using mock signup')
        
        const mockUser = {
          id: Date.now().toString(),
          employeeId: userData.employeeId,
          email: userData.email,
          role: userData.role,
          employee: {
            name: userData.name,
            department: 'General',
            position: 'New Employee'
          }
        }
        
        const mockToken = 'mock-token-' + Date.now()
        localStorage.setItem('token', mockToken)
        localStorage.setItem('user', JSON.stringify(mockUser))
        setToken(mockToken)
        setUser(mockUser)
        return { success: true }
      }
      
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Sign up failed',
      }
    }
  }

  const signOut = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }

  const value = {
    user,
    token,
    loading,
    signIn,
    signUp,
    signOut,
    isAuthenticated: !!token && !!user,
    isAdmin: user?.role === 'admin' || user?.role === 'hr',
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
