import Payroll from '../models/Payroll.js'
import Employee from '../models/Employee.js'
import User from '../models/User.js'
import { asyncHandler } from '../middleware/errorHandler.js'

// @desc    Get my payroll
// @route   GET /api/payroll/me
// @access  Private
export const getMyPayroll = asyncHandler(async (req, res) => {
  const employee = req.employee

  if (!employee) {
    return res.status(404).json({
      success: false,
      message: 'Employee profile not found',
    })
  }

  let payroll = await Payroll.findOne({ employee: employee._id })
    .populate('employee', 'name department position')
    .populate('employee.user', 'employeeId email')
    .populate('lastUpdatedBy', 'employeeId email name')

  // If payroll doesn't exist, create a default one
  if (!payroll) {
    payroll = await Payroll.create({
      employee: employee._id,
      baseSalary: 0,
      allowances: 0,
      deductions: 0,
      netSalary: 0,
    })

    payroll = await Payroll.findById(payroll._id)
      .populate('employee', 'name department position')
      .populate('employee.user', 'employeeId email')
      .populate('lastUpdatedBy', 'employeeId email name')
  }

  res.json({
    success: true,
    payroll,
  })
})

// @desc    Get all payroll (Admin)
// @route   GET /api/payroll
// @access  Private/Admin
export const getAllPayroll = asyncHandler(async (req, res) => {
  const { employeeId } = req.query

  const query = {}

  if (employeeId) {
    const user = await User.findOne({ employeeId: employeeId.toUpperCase() })
    if (user) {
      const employee = await Employee.findOne({ user: user._id })
      if (employee) {
        query.employee = employee._id
      }
    }
  }

  const payrolls = await Payroll.find(query)
    .populate('employee', 'name department position')
    .populate('employee.user', 'employeeId email')
    .populate('lastUpdatedBy', 'employeeId email name')
    .sort({ createdAt: -1 })

  res.json({
    success: true,
    count: payrolls.length,
    payrolls,
  })
})

// @desc    Get single payroll
// @route   GET /api/payroll/:id
// @access  Private
export const getPayroll = asyncHandler(async (req, res) => {
  const { id } = req.params
  const employee = req.employee

  let payroll

  // Try to find by payroll ID
  if (id.match(/^[0-9a-fA-F]{24}$/)) {
    payroll = await Payroll.findById(id)
      .populate('employee', 'name department position')
      .populate('employee.user', 'employeeId email')
      .populate('lastUpdatedBy', 'employeeId email name')
  }

  // If not found, try by employee ID
  if (!payroll) {
    const user = await User.findOne({ employeeId: id.toUpperCase() })
    if (user) {
      const emp = await Employee.findOne({ user: user._id })
      if (emp) {
        payroll = await Payroll.findOne({ employee: emp._id })
          .populate('employee', 'name department position')
          .populate('employee.user', 'employeeId email')
          .populate('lastUpdatedBy', 'employeeId email name')
      }
    }
  }

  if (!payroll) {
    return res.status(404).json({
      success: false,
      message: 'Payroll not found',
    })
  }

  // Check permissions
  const isAdmin = req.user.role === 'admin' || req.user.role === 'hr'
  const isOwnPayroll = employee && payroll.employee._id.toString() === employee._id.toString()

  if (!isAdmin && !isOwnPayroll) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to view this payroll',
    })
  }

  res.json({
    success: true,
    payroll,
  })
})

// @desc    Update payroll
// @route   PUT /api/payroll/:id/salary
// @access  Private/Admin
export const updatePayroll = asyncHandler(async (req, res) => {
  const { id } = req.params
  const { baseSalary, allowances, deductions, paymentMethod, bankName, accountNumber, accountHolderName, payFrequency } = req.body

  // Find employee
  let targetEmployee
  if (id.match(/^[0-9a-fA-F]{24}$/)) {
    // Payroll ID
    const payroll = await Payroll.findById(id)
    if (payroll) {
      targetEmployee = await Employee.findById(payroll.employee)
    }
  } else {
    // Employee ID
    const user = await User.findOne({ employeeId: id.toUpperCase() })
    if (user) {
      targetEmployee = await Employee.findOne({ user: user._id })
    }
  }

  if (!targetEmployee) {
    return res.status(404).json({
      success: false,
      message: 'Employee not found',
    })
  }

  // Find or create payroll
  let payroll = await Payroll.findOne({ employee: targetEmployee._id })

  if (!payroll) {
    payroll = await Payroll.create({
      employee: targetEmployee._id,
      baseSalary: baseSalary || 0,
      allowances: allowances || 0,
      deductions: deductions || 0,
      paymentMethod: paymentMethod || 'bank-transfer',
      bankName: bankName || '',
      accountNumber: accountNumber || '',
      accountHolderName: accountHolderName || '',
      payFrequency: payFrequency || 'monthly',
      lastUpdatedBy: req.user._id,
    })
  } else {
    // Update existing payroll
    if (baseSalary !== undefined) payroll.baseSalary = baseSalary
    if (allowances !== undefined) payroll.allowances = allowances
    if (deductions !== undefined) payroll.deductions = deductions
    if (paymentMethod !== undefined) payroll.paymentMethod = paymentMethod
    if (bankName !== undefined) payroll.bankName = bankName
    if (accountNumber !== undefined) payroll.accountNumber = accountNumber
    if (accountHolderName !== undefined) payroll.accountHolderName = accountHolderName
    if (payFrequency !== undefined) payroll.payFrequency = payFrequency
    payroll.lastUpdatedBy = req.user._id

    await payroll.save()
  }

  const populatedPayroll = await Payroll.findById(payroll._id)
    .populate('employee', 'name department position')
    .populate('employee.user', 'employeeId email')
    .populate('lastUpdatedBy', 'employeeId email name')

  res.json({
    success: true,
    message: 'Payroll updated successfully',
    payroll: populatedPayroll,
  })
})

