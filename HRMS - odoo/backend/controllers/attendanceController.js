import Attendance from '../models/Attendance.js'
import { asyncHandler } from '../middleware/errorHandler.js'

// @desc    Check in
// @route   POST /api/attendance/checkin
// @access  Private
export const checkIn = asyncHandler(async (req, res) => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  // Check if already checked in today
  const existingAttendance = await Attendance.findOne({
    employee: req.employee._id,
    date: today,
  })
  
  if (existingAttendance && existingAttendance.checkIn) {
    return res.status(400).json({
      success: false,
      message: 'Already checked in today',
    })
  }
  
  const attendance = await Attendance.findOneAndUpdate(
    { employee: req.employee._id, date: today },
    { 
      checkIn: new Date(),
      status: 'present',
      markedBy: req.user._id,
    },
    { upsert: true, new: true }
  )
  
  res.json({
    success: true,
    message: 'Checked in successfully',
    data: attendance,
  })
})

// @desc    Check out
// @route   POST /api/attendance/checkout
// @access  Private
export const checkOut = asyncHandler(async (req, res) => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  const attendance = await Attendance.findOne({
    employee: req.employee._id,
    date: today,
  })
  
  if (!attendance || !attendance.checkIn) {
    return res.status(400).json({
      success: false,
      message: 'No check-in found for today',
    })
  }
  
  if (attendance.checkOut) {
    return res.status(400).json({
      success: false,
      message: 'Already checked out today',
    })
  }
  
  const checkOutTime = new Date()
  const workingHours = (checkOutTime - attendance.checkIn) / (1000 * 60 * 60)
  
  attendance.checkOut = checkOutTime
  attendance.workingHours = Math.round(workingHours * 100) / 100
  await attendance.save()
  
  res.json({
    success: true,
    message: 'Checked out successfully',
    data: attendance,
  })
})

// @desc    Get attendance records
// @route   GET /api/attendance
// @access  Private
export const getAttendance = asyncHandler(async (req, res) => {
  const query = req.user.role === 'admin' || req.user.role === 'hr' 
    ? {} 
    : { employee: req.employee._id }
  
  const attendance = await Attendance.find(query)
    .populate('employee', 'name')
    .sort({ date: -1 })
    .limit(30)
  
  res.json({
    success: true,
    count: attendance.length,
    data: attendance,
  })
})