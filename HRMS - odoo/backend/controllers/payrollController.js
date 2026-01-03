import Payroll from '../models/Payroll.js'
import { asyncHandler } from '../middleware/errorHandler.js'

// @desc    Get payroll information
// @route   GET /api/payroll
// @access  Private
export const getPayroll = asyncHandler(async (req, res) => {
  const query = req.user.role === 'admin' || req.user.role === 'hr' 
    ? {} 
    : { employee: req.employee._id }
  
  const payroll = await Payroll.find(query).populate('employee', 'name')
  
  res.json({
    success: true,
    count: payroll.length,
    data: payroll,
  })
})

// @desc    Create or update payroll
// @route   POST /api/payroll
// @access  Private (Admin/HR)
export const createOrUpdatePayroll = asyncHandler(async (req, res) => {
  const { employeeId, ...payrollData } = req.body
  
  const payroll = await Payroll.findOneAndUpdate(
    { employee: employeeId },
    { 
      ...payrollData,
      lastUpdatedBy: req.user._id,
    },
    { upsert: true, new: true }
  ).populate('employee', 'name')
  
  res.json({
    success: true,
    message: 'Payroll updated successfully',
    data: payroll,
  })
})