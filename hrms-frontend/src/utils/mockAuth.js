// Mock authentication service for development (no backend required)
// Users are stored in localStorage

const USERS_STORAGE_KEY = 'hrms_mock_users'
const TOKEN_PREFIX = 'mock_token_'

// Initialize with demo users if none exist
export const initializeMockUsers = () => {
  const existingUsers = localStorage.getItem(USERS_STORAGE_KEY)
  if (!existingUsers) {
    const demoUsers = [
      {
        id: '1',
        employeeId: 'EMP001',
        name: 'John Doe',
        email: 'employee@hrms.com',
        password: 'password123', // In real app, this would be hashed
        role: 'employee',
        phone: '+1234567890',
        address: '123 Main St',
        department: 'Engineering',
        position: 'Software Developer',
        joiningDate: '2023-01-15',
        salary: 75000,
      },
      {
        id: '2',
        employeeId: 'ADM001',
        name: 'Admin User',
        email: 'admin@hrms.com',
        password: 'admin123',
        role: 'admin',
        phone: '+1234567891',
        address: '456 Admin Ave',
        department: 'Management',
        position: 'System Administrator',
        joiningDate: '2022-06-01',
        salary: 100000,
      },
    ]
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(demoUsers))
  }
}

// Generate a simple mock token
const generateMockToken = (userId) => {
  return `${TOKEN_PREFIX}${userId}_${Date.now()}`
}

// Get all users from storage
const getUsers = () => {
  const usersJson = localStorage.getItem(USERS_STORAGE_KEY)
  return usersJson ? JSON.parse(usersJson) : []
}

// Save users to storage
const saveUsers = (users) => {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users))
}

// Mock sign up
export const mockSignUp = async (userData) => {
  initializeMockUsers()
  const users = getUsers()

  // Check if email already exists
  if (users.some((u) => u.email === userData.email)) {
    throw new Error('Email already registered')
  }

  // Check if employee ID already exists
  if (users.some((u) => u.employeeId === userData.employeeId)) {
    throw new Error('Employee ID already exists')
  }

  // Create new user
  const newUser = {
    id: Date.now().toString(),
    employeeId: userData.employeeId,
    name: userData.name,
    email: userData.email,
    password: userData.password, // In real app, hash this
    role: userData.role || 'employee',
    phone: userData.phone || '',
    address: userData.address || '',
    department: userData.department || '',
    position: userData.position || '',
    joiningDate: userData.joiningDate || new Date().toISOString().split('T')[0],
    salary: userData.salary || 0,
  }

  users.push(newUser)
  saveUsers(users)

  // Generate token
  const token = generateMockToken(newUser.id)

  // Return user data without password
  const { password, ...userWithoutPassword } = newUser

  return {
    token,
    user: userWithoutPassword,
  }
}

// Mock sign in
export const mockSignIn = async (email, password) => {
  initializeMockUsers()
  const users = getUsers()

  // Find user by email
  const user = users.find((u) => u.email === email)

  if (!user) {
    throw new Error('Invalid email or password')
  }

  // Check password (in real app, compare hashed passwords)
  if (user.password !== password) {
    throw new Error('Invalid email or password')
  }

  // Generate token
  const token = generateMockToken(user.id)

  // Return user data without password
  const { password: _, ...userWithoutPassword } = user

  return {
    token,
    user: userWithoutPassword,
  }
}

// Verify mock token
export const verifyMockToken = (token) => {
  if (!token || !token.startsWith(TOKEN_PREFIX)) {
    return null
  }
  // In a real app, you'd verify JWT signature
  // For mock, we just check if it starts with the prefix
  return true
}

