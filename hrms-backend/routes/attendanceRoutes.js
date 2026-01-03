import express from 'express'
import {
  checkIn,
  checkOut,
  getMyAttendance,
  getAllAttendance,
  getWeeklyAttendance,
} from '../controllers/attendanceController.js'
import { validateCheckIn } from '../utils/validation.js'
import { protect, authorize } from '../middleware/auth.js'

const router = express.Router()

// All routes require authentication
router.use(protect)

router.post('/checkin', checkIn)
router.post('/checkout', checkOut)
router.get('/me', getMyAttendance)
router.get('/week', getWeeklyAttendance)
router.get('/', authorize('admin', 'hr'), getAllAttendance)

export default router

