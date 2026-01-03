import express from 'express'
import { checkIn, checkOut, getAttendance } from '../controllers/attendanceController.js'
import { protect } from '../middleware/auth.js'
import { validateCheckIn } from '../utils/validation.js'

const router = express.Router()

router.use(protect) // All routes are protected

router.get('/', getAttendance)
router.post('/checkin', validateCheckIn, checkIn)
router.post('/checkout', checkOut)

export default router