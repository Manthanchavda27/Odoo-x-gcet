import LeaveRequest from '../models/LeaveRequest.js'
import Employee from '../models/Employee.js'
import Attendance from '../models/Attendance.js'
import User from '../models/User.js'
import { asyncHandler } from '../middleware/errorHandler.js'

// @desc    Apply for leave
// @route   POST /api/leave
// @access  Private
export const applyLeave = asyncHandler(async (req, res) => {
  const employee = req.employee

  if (!employee) {
    return res.status(404).json({
      success: false,
      message: 'Employee profile not found',
    })
  }

  const { type, startDate, endDate, remarks } = req.body

  // Validate dates
  const start = new Date(startDate)
  const end = new Date(endDate)

  if (start > end) {
    return res.status(400).json({
      success: false,
      message: 'End date must be after start date',
    })
  }

  if (start < new Date().setHours(0, 0, 0, 0)) {
    return res.status(400).json({
      success: false,
      message: 'Start date cannot be in the past',
    })
  }

  // Check for overlapping leave requests
  const overlappingLeave = await LeaveRequest.findOne({
    employee: employee._id,
    status: { $in: ['pending', 'approved'] },
    $or: [
      { startDate: { $lte: end }, endDate: { $gte: start } },
    ],
  })

  if (overlappingLeave) {
    return res.status(400).json({
      success: false,
      message: 'You have an overlapping leave request',
    })
  }

  const leaveRequest = await LeaveRequest.create({
    employee: employee._id,
    type,
    startDate: start,
    endDate: end,
    remarks,
  })

  const populatedLeave = await LeaveRequest.findById(leaveRequest._id)
    .populate('employee', 'name department')
    .populate('employee.user', 'employeeId email')

  res.status(201).json({
    success: true,
    message: 'Leave request submitted successfully',
    leaveRequest: populatedLeave,
  })
})

// @desc    Get my leave requests
// @route   GET /api/leave/me
// @access  Private
export const getMyLeaves = asyncHandler(async (req, res) => {
  const employee = req.employee

  if (!employee) {
    return res.status(404).json({
      success: false,
      message: 'Employee profile not found',
    })
  }

  const { status } = req.query
  const query = { employee: employee._id }

  if (status) {
    query.status = status
  }

  const leaves = await LeaveRequest.find(query)
    .populate('employee', 'name')
    .populate('employee.user', 'employeeId email')
    .populate('approvedBy', 'employeeId email')
    .sort({ createdAt: -1 })

  res.json({
    success: true,
    count: leaves.length,
    leaves,
  })
})

// @desc    Get all leave requests (Admin)
// @route   GET /api/leave
// @access  Private/Admin
export const getAllLeaves = asyncHandler(async (req, res) => {
  const { status, employeeId } = req.query

  const query = {}

  if (status) {
    query.status = status
  }

  if (employeeId) {
    const user = await User.findOne({ employeeId: employeeId.toUpperCase() })
    if (user) {
      const employee = await Employee.findOne({ user: user._id })
      if (employee) {
        query.employee = employee._id
      }
    }
  }

  const leaves = await LeaveRequest.find(query)
    .populate('employee', 'name department position')
    .populate('employee.user', 'employeeId email')
    .populate('approvedBy', 'employeeId email name')
    .sort({ createdAt: -1 })

  res.json({
    success: true,
    count: leaves.length,
    leaves,
  })
})

// @desc    Get single leave request
// @route   GET /api/leave/:id
// @access  Private
export const getLeaveRequest = asyncHandler(async (req, res) => {
  const { id } = req.params
  const employee = req.employee

  const leaveRequest = await LeaveRequest.findById(id)
    .populate('employee', 'name department')
    .populate('employee.user', 'employeeId email')
    .populate('approvedBy', 'employeeId email name')

  if (!leaveRequest) {
    return res.status(404).json({
      success: false,
      message: 'Leave request not found',
    })
  }

  // Check permissions
  const isAdmin = req.user.role === 'admin' || req.user.role === 'hr'
  const isOwnLeave = employee && leaveRequest.employee._id.toString() === employee._id.toString()

  if (!isAdmin && !isOwnLeave) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to view this leave request',
    })
  }

  res.json({
    success: true,
    leaveRequest,
  })
})

// @desc    Update leave status (Approve/Reject)
// @route   PUT /api/leave/:id/status
// @access  Private/Admin
export const updateLeaveStatus = asyncHandler(async (req, res) => {
  const { id } = req.params
  const { status, comments } = req.body

  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({
      success: false,
      message: 'Status must be either approved or rejected',
    })
  }

  const leaveRequest = await LeaveRequest.findById(id).populate('employee')

  if (!leaveRequest) {
    return res.status(404).json({
      success: false,
      message: 'Leave request not found',
    })
  }

  if (leaveRequest.status !== 'pending') {
    return res.status(400).json({
      success: false,
      message: `Leave request is already ${leaveRequest.status}`,
    })
  }

  leaveRequest.status = status
  leaveRequest.approvedBy = req.user._id
  leaveRequest.approvedAt = new Date()

  if (status === 'rejected') {
    leaveRequest.rejectionComments = comments || ''
  } else {
    leaveRequest.rejectionComments = ''
  }

  await leaveRequest.save()

  // If approved, update attendance records
  if (status === 'approved') {
    const startDate = new Date(leaveRequest.startDate)
    const endDate = new Date(leaveRequest.endDate)
    const currentDate = new Date(startDate)

    while (currentDate <= endDate) {
      // Check if attendance record exists for this date
      const dateStart = new Date(currentDate)
      dateStart.setHours(0, 0, 0, 0)
      const dateEnd = new Date(currentDate)
      dateEnd.setHours(23, 59, 59, 999)

      let attendance = await Attendance.findOne({
        employee: leaveRequest.employee._id,
        date: {
          $gte: dateStart,
          $lte: dateEnd,
        },
      })

      if (attendance) {
        attendance.status = 'leave'
        await attendance.save()
      } else {
        await Attendance.create({
          employee: leaveRequest.employee._id,
          date: currentDate,
          status: 'leave',
          markedBy: req.user._id,
        })
      }

      currentDate.setDate(currentDate.getDate() + 1)
    }
  }

  const populatedLeave = await LeaveRequest.findById(leaveRequest._id)
    .populate('employee', 'name department')
    .populate('employee.user', 'employeeId email')
    .populate('approvedBy', 'employeeId email name')

  res.json({
    success: true,
    message: `Leave request ${status} successfully`,
    leaveRequest: populatedLeave,
  })
})

// @desc    Delete leave request (only if pending)
// @route   DELETE /api/leave/:id
// @access  Private
export const deleteLeaveRequest = asyncHandler(async (req, res) => {
  const { id } = req.params
  const employee = req.employee

  const leaveRequest = await LeaveRequest.findById(id)

  if (!leaveRequest) {
    return res.status(404).json({
      success: false,
      message: 'Leave request not found',
    })
  }

  // Check permissions
  const isAdmin = req.user.role === 'admin' || req.user.role === 'hr'
  const isOwnLeave = employee && leaveRequest.employee.toString() === employee._id.toString()

  if (!isAdmin && !isOwnLeave) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to delete this leave request',
    })
  }

  // Only allow deletion of pending requests
  if (leaveRequest.status !== 'pending') {
    return res.status(400).json({
      success: false,
      message: 'Can only delete pending leave requests',
    })
  }

  await LeaveRequest.findByIdAndDelete(id)

  res.json({
    success: true,
    message: 'Leave request deleted successfully',
  })
})

