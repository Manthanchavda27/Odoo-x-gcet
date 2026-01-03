import User from '../models/User.js'
import Employee from '../models/Employee.js'
import { generateToken } from '../utils/generateToken.js'
import { asyncHandler } from '../middleware/errorHandler.js'

// @desc    Register new user
// @route   POST /api/auth/signup
// @access  Public
export const signUp = asyncHandler(async (req, res) => {
  const { employeeId, email, password, role, name } = req.body

  // Check if user already exists
  const existingUser = await User.findOne({
    $or: [{ email }, { employeeId }],
  })

  if (existingUser) {
    return res.status(400).json({
      success: false,
      message: existingUser.email === email ? 'Email already registered' : 'Employee ID already exists',
    })
  }

  // Create user
  const user = await User.create({
    employeeId: employeeId.toUpperCase(),
    email,
    password,
    role: role || 'employee',
    isEmailVerified: true, // In production, implement email verification
  })

  // Create employee profile
  const employee = await Employee.create({
    user: user._id,
    name: name || email.split('@')[0],
  })

  // Generate token
  const token = generateToken(user._id)

  // Get user with employee data
  const userData = await User.findById(user._id)
  const employeeData = await Employee.findById(employee._id).populate('user', 'employeeId email role')

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    token,
    user: {
      ...userData.toJSON(),
      employee: employeeData,
    },
  })
})

// @desc    Authenticate user & get token
// @route   POST /api/auth/signin
// @access  Public
export const signIn = asyncHandler(async (req, res) => {
  const { email, password } = req.body

  // Check if user exists and password matches
  const user = await User.findOne({ email }).select('+password')

  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password',
    })
  }

  // Check password
  const isMatch = await user.comparePassword(password)

  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password',
    })
  }

  // Get employee profile
  const employee = await Employee.findOne({ user: user._id })

  // Generate token
  const token = generateToken(user._id)

  res.json({
    success: true,
    message: 'Login successful',
    token,
    user: {
      id: user._id,
      employeeId: user.employeeId,
      email: user.email,
      role: user.role,
      employee,
    },
  })
})

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
  const employee = await Employee.findOne({ user: req.user._id })

  res.json({
    success: true,
    user: {
      id: user._id,
      employeeId: user.employeeId,
      email: user.email,
      role: user.role,
      employee,
    },
  })
})

