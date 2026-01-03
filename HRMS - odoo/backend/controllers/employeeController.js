import Employee from '../models/Employee.js'
import { asyncHandler } from '../middleware/errorHandler.js'

// @desc    Get all employees
// @route   GET /api/employees
// @access  Private (Admin/HR)
export const getEmployees = asyncHandler(async (req, res) => {
  const employees = await Employee.find().populate('user', 'employeeId email role')
  
  res.json({
    success: true,
    count: employees.length,
    data: employees,
  })
})

// @desc    Get single employee
// @route   GET /api/employees/:id
// @access  Private
export const getEmployee = asyncHandler(async (req, res) => {
  const employee = await Employee.findById(req.params.id).populate('user', 'employeeId email role')
  
  if (!employee) {
    return res.status(404).json({
      success: false,
      message: 'Employee not found',
    })
  }
  
  res.json({
    success: true,
    data: employee,
  })
})

// @desc    Update employee
// @route   PUT /api/employees/:id
// @access  Private
export const updateEmployee = asyncHandler(async (req, res) => {
  const employee = await Employee.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('user', 'employeeId email role')
  
  if (!employee) {
    return res.status(404).json({
      success: false,
      message: 'Employee not found',
    })
  }
  
  res.json({
    success: true,
    data: employee,
  })
})