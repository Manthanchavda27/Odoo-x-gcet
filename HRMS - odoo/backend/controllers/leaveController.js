import LeaveRequest from '../models/LeaveRequest.js'
import { asyncHandler } from '../middleware/errorHandler.js'

// @desc    Create leave request
// @route   POST /api/leave
// @access  Private
export const createLeaveRequest = asyncHandler(async (req, res) => {
  const leaveRequest = await LeaveRequest.create({
    ...req.body,
    employee: req.employee._id,
  })
  
  await leaveRequest.populate('employee', 'name')
  
  res.status(201).json({
    success: true,
    message: 'Leave request created successfully',
    data: leaveRequest,
  })
})

// @desc    Get leave requests
// @route   GET /api/leave
// @access  Private
export const getLeaveRequests = asyncHandler(async (req, res) => {
  const query = req.user.role === 'admin' || req.user.role === 'hr' 
    ? {} 
    : { employee: req.employee._id }
  
  const leaveRequests = await LeaveRequest.find(query)
    .populate('employee', 'name')
    .populate('approvedBy', 'employeeId')
    .sort({ createdAt: -1 })
  
  res.json({
    success: true,
    count: leaveRequests.length,
    data: leaveRequests,
  })
})

// @desc    Update leave request status
// @route   PUT /api/leave/:id
// @access  Private (Admin/HR)
export const updateLeaveStatus = asyncHandler(async (req, res) => {
  const { status, rejectionComments } = req.body
  
  const leaveRequest = await LeaveRequest.findById(req.params.id)
  
  if (!leaveRequest) {
    return res.status(404).json({
      success: false,
      message: 'Leave request not found',
    })
  }
  
  leaveRequest.status = status
  if (status === 'approved') {
    leaveRequest.approvedBy = req.user._id
    leaveRequest.approvedAt = new Date()
  } else if (status === 'rejected') {
    leaveRequest.rejectionComments = rejectionComments
  }
  
  await leaveRequest.save()
  await leaveRequest.populate('employee', 'name')
  
  res.json({
    success: true,
    message: `Leave request ${status} successfully`,
    data: leaveRequest,
  })
})