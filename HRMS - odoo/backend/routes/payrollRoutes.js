import express from 'express'
import { getPayroll, createOrUpdatePayroll } from '../controllers/payrollController.js'
import { protect, authorize } from '../middleware/auth.js'
import { validatePayrollUpdate } from '../utils/validation.js'

const router = express.Router()

router.use(protect) // All routes are protected

router.route('/')
  .get(getPayroll)
  .post(authorize('admin', 'hr'), validatePayrollUpdate, createOrUpdatePayroll)

export default router