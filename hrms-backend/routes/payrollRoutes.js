import express from 'express'
import {
  getMyPayroll,
  getAllPayroll,
  getPayroll,
  updatePayroll,
} from '../controllers/payrollController.js'
import { validatePayrollUpdate } from '../utils/validation.js'
import { protect, authorize } from '../middleware/auth.js'

const router = express.Router()

// All routes require authentication
router.use(protect)

router.get('/me', getMyPayroll)
router.get('/:id', getPayroll)
router.put('/:id/salary', authorize('admin', 'hr'), validatePayrollUpdate, updatePayroll)
router.get('/', authorize('admin', 'hr'), getAllPayroll)

export default router

