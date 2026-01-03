import Employee from '../models/Employee.js'
import User from '../models/User.js'
import { asyncHandler } from '../middleware/errorHandler.js'

// @desc    Get all employees
// @route   GET /api/employees
// @access  Private/Admin
export const getAllEmployees = asyncHandler(async (req, res) => {
  const { department, status, search, page = 1, limit = 10 } = req.query

  // Build query
  const query = {}

  if (department) {
    query.department = department
  }

  if (status) {
    query.employmentStatus = status
  }

  // Add search to MongoDB query instead of filtering after
  if (search) {
    const searchRegex = new RegExp(search, 'i')
    query.$or = [
      { name: searchRegex },
      { 'user.email': searchRegex },
      { 'user.employeeId': searchRegex }
    ]
  }

  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit)

  const [employees, total] = await Promise.all([
    Employee.find(query)
      .populate('user', 'employeeId email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean(), // Use lean() for better performance
    Employee.countDocuments(query)
  ])

  res.json({
    success: true,
    count: employees.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / parseInt(limit)),
    employees,
  })
})

// @desc    Get single employee
// @route   GET /api/employees/:id
// @access  Private
export const getEmployee = asyncHandler(async (req, res) => {
  const { id } = req.params

  // Find by employeeId or MongoDB _id
  let employee
  if (id.match(/^[0-9a-fA-F]{24}$/)) {
    // MongoDB ObjectId
    employee = await Employee.findById(id).populate('user', 'employeeId email role')
  } else {
    // Employee ID
    const user = await User.findOne({ employeeId: id.toUpperCase() })
    if (user) {
      employee = await Employee.findOne({ user: user._id }).populate('user', 'employeeId email role')
    }
  }

  if (!employee) {
    return res.status(404).json({
      success: false,
      message: 'Employee not found',
    })
  }

  // Check if employee can view this profile
  // Employees can only view their own profile, admins can view all
  if (req.user.role !== 'admin' && req.user.role !== 'hr' && employee.user._id.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to view this employee profile',
    })
  }

  res.json({
    success: true,
    employee,
  })
})

// @desc    Update employee
// @route   PUT /api/employees/:id
// @access  Private
export const updateEmployee = asyncHandler(async (req, res) => {
  const { id } = req.params

  // Find employee
  let employee
  if (id.match(/^[0-9a-fA-F]{24}$/)) {
    employee = await Employee.findById(id).populate('user')
  } else {
    const user = await User.findOne({ employeeId: id.toUpperCase() })
    if (user) {
      employee = await Employee.findOne({ user: user._id }).populate('user')
    }
  }

  if (!employee) {
    return res.status(404).json({
      success: false,
      message: 'Employee not found',
    })
  }

  // Check permissions
  const isAdmin = req.user.role === 'admin' || req.user.role === 'hr'
  const isOwnProfile = employee.user._id.toString() === req.user._id.toString()

  if (!isAdmin && !isOwnProfile) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to update this employee profile',
    })
  }

  // Define updatable fields based on role
  const updatableFields = isAdmin
    ? ['name', 'phone', 'address', 'dateOfBirth', 'department', 'position', 'joiningDate', 'employmentStatus', 'emergencyContact', 'profilePicture']
    : ['phone', 'address', 'emergencyContact'] // Employees can only update limited fields

  // Update only allowed fields
  updatableFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      employee[field] = req.body[field]
    }
  })

  await employee.save()

  const updatedEmployee = await Employee.findById(employee._id).populate('user', 'employeeId email role')

  res.json({
    success: true,
    message: 'Employee updated successfully',
    employee: updatedEmployee,
  })
})

// @desc    Delete employee (soft delete - set status to terminated)
// @route   DELETE /api/employees/:id
// @access  Private/Admin
export const deleteEmployee = asyncHandler(async (req, res) => {
  const { id } = req.params

  let employee
  if (id.match(/^[0-9a-fA-F]{24}$/)) {
    employee = await Employee.findById(id).populate('user')
  } else {
    const user = await User.findOne({ employeeId: id.toUpperCase() })
    if (user) {
      employee = await Employee.findOne({ user: user._id }).populate('user')
    }
  }

  if (!employee) {
    return res.status(404).json({
      success: false,
      message: 'Employee not found',
    })
  }

  // Soft delete - set employment status to terminated
  employee.employmentStatus = 'terminated'
  await employee.save()

  res.json({
    success: true,
    message: 'Employee terminated successfully',
  })
})

