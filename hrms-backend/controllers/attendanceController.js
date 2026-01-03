import Attendance from '../models/Attendance.js'
import Employee from '../models/Employee.js'
import User from '../models/User.js'
import { asyncHandler } from '../middleware/errorHandler.js'

// Helper function to get start of day
const getStartOfDay = (date) => {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d
}

// Helper function to get end of day
const getEndOfDay = (date) => {
  const d = new Date(date)
  d.setHours(23, 59, 59, 999)
  return d
}

// Helper function to get start of week (Monday)
const getStartOfWeek = (date) => {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1) // Adjust to Monday
  const weekStart = new Date(d.setDate(diff))
  weekStart.setHours(0, 0, 0, 0)
  return weekStart
}

// Helper function to get end of week (Sunday)
const getEndOfWeek = (date) => {
  const weekStart = getStartOfWeek(date)
  const weekEnd = new Date(weekStart)
  weekEnd.setDate(weekEnd.getDate() + 6)
  weekEnd.setHours(23, 59, 59, 999)
  return weekEnd
}

// @desc    Check in
// @route   POST /api/attendance/checkin
// @access  Private
export const checkIn = asyncHandler(async (req, res) => {
  const employee = req.employee

  if (!employee) {
    return res.status(404).json({
      success: false,
      message: 'Employee profile not found',
    })
  }

  const today = new Date()
  const dateStart = getStartOfDay(today)
  const dateEnd = getEndOfDay(today)

  // Check if already checked in today
  let attendance = await Attendance.findOne({
    employee: employee._id,
    date: {
      $gte: dateStart,
      $lte: dateEnd,
    },
  })

  if (attendance && attendance.checkIn) {
    return res.status(400).json({
      success: false,
      message: 'Already checked in today',
    })
  }

  if (attendance) {
    // Update existing record
    attendance.checkIn = new Date()
    attendance.status = 'present'
    await attendance.save()
  } else {
    // Create new attendance record
    attendance = await Attendance.create({
      employee: employee._id,
      date: today,
      checkIn: new Date(),
      status: 'present',
      markedBy: req.user._id,
    })
  }

  const populatedAttendance = await Attendance.findById(attendance._id).populate('employee', 'name').populate('employee.user', 'employeeId email')

  res.status(201).json({
    success: true,
    message: 'Checked in successfully',
    attendance: populatedAttendance,
  })
})

// @desc    Check out
// @route   POST /api/attendance/checkout
// @access  Private
export const checkOut = asyncHandler(async (req, res) => {
  const employee = req.employee

  if (!employee) {
    return res.status(404).json({
      success: false,
      message: 'Employee profile not found',
    })
  }

  const today = new Date()
  const dateStart = getStartOfDay(today)
  const dateEnd = getEndOfDay(today)

  const attendance = await Attendance.findOne({
    employee: employee._id,
    date: {
      $gte: dateStart,
      $lte: dateEnd,
    },
  })

  if (!attendance || !attendance.checkIn) {
    return res.status(400).json({
      success: false,
      message: 'Please check in first',
    })
  }

  if (attendance.checkOut) {
    return res.status(400).json({
      success: false,
      message: 'Already checked out today',
    })
  }

  attendance.checkOut = new Date()
  
  // Calculate working hours
  const checkInTime = new Date(attendance.checkIn).getTime()
  const checkOutTime = attendance.checkOut.getTime()
  const hoursWorked = (checkOutTime - checkInTime) / (1000 * 60 * 60)
  attendance.workingHours = hoursWorked

  // Update status based on hours worked
  if (hoursWorked < 4) {
    attendance.status = 'half-day'
  } else {
    attendance.status = 'present'
  }

  await attendance.save()

  const populatedAttendance = await Attendance.findById(attendance._id).populate('employee', 'name').populate('employee.user', 'employeeId email')

  res.json({
    success: true,
    message: 'Checked out successfully',
    attendance: populatedAttendance,
  })
})

// @desc    Get my attendance
// @route   GET /api/attendance/me
// @access  Private
export const getMyAttendance = asyncHandler(async (req, res) => {
  const employee = req.employee

  if (!employee) {
    return res.status(404).json({
      success: false,
      message: 'Employee profile not found',
    })
  }

  const { startDate, endDate } = req.query

  const query = {
    employee: employee._id,
  }

  if (startDate && endDate) {
    query.date = {
      $gte: new Date(startDate),
      $lte: new Date(endDate),
    }
  } else if (startDate) {
    query.date = {
      $gte: new Date(startDate),
    }
  }

  const attendance = await Attendance.find(query)
    .populate('employee', 'name')
    .populate('employee.user', 'employeeId email')
    .sort({ date: -1 })

  res.json({
    success: true,
    count: attendance.length,
    attendance,
  })
})

// @desc    Get all attendance (Admin)
// @route   GET /api/attendance
// @access  Private/Admin
export const getAllAttendance = asyncHandler(async (req, res) => {
  const { startDate, endDate, employeeId, page = 1, limit = 50 } = req.query

  const query = {}

  if (employeeId) {
    // Optimize by using aggregation pipeline
    const pipeline = [
      {
        $lookup: {
          from: 'employees',
          localField: 'employee',
          foreignField: '_id',
          as: 'employeeData'
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: 'employeeData.user',
          foreignField: '_id',
          as: 'userData'
        }
      },
      {
        $match: {
          'userData.employeeId': employeeId.toUpperCase()
        }
      }
    ]

    if (startDate && endDate) {
      pipeline.push({
        $match: {
          date: {
            $gte: new Date(startDate),
            $lte: new Date(endDate)
          }
        }
      })
    }

    pipeline.push(
      { $sort: { date: -1 } },
      { $skip: (parseInt(page) - 1) * parseInt(limit) },
      { $limit: parseInt(limit) }
    )

    const attendance = await Attendance.aggregate(pipeline)
    
    return res.json({
      success: true,
      count: attendance.length,
      attendance,
    })
  }

  if (startDate && endDate) {
    query.date = {
      $gte: new Date(startDate),
      $lte: new Date(endDate),
    }
  } else if (startDate) {
    query.date = {
      $gte: new Date(startDate),
    }
  }

  const skip = (parseInt(page) - 1) * parseInt(limit)

  const [attendance, total] = await Promise.all([
    Attendance.find(query)
      .populate('employee', 'name department position')
      .populate('employee.user', 'employeeId email')
      .sort({ date: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean(),
    Attendance.countDocuments(query)
  ])

  res.json({
    success: true,
    count: attendance.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / parseInt(limit)),
    attendance,
  })
})

// @desc    Get weekly attendance
// @route   GET /api/attendance/week
// @access  Private
export const getWeeklyAttendance = asyncHandler(async (req, res) => {
  const employee = req.employee
  const { date } = req.query

  if (!employee) {
    return res.status(404).json({
      success: false,
      message: 'Employee profile not found',
    })
  }

  const selectedDate = date ? new Date(date) : new Date()
  const weekStart = getStartOfWeek(selectedDate)
  const weekEnd = getEndOfWeek(selectedDate)

  const attendance = await Attendance.find({
    employee: employee._id,
    date: {
      $gte: weekStart,
      $lte: weekEnd,
    },
  })
    .populate('employee', 'name')
    .populate('employee.user', 'employeeId email')
    .sort({ date: 1 })

  res.json({
    success: true,
    count: attendance.length,
    weekStart,
    weekEnd,
    attendance,
  })
})
