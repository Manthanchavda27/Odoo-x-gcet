import express from 'express'
import { createLeaveRequest, getLeaveRequests, updateLeaveStatus } from '../controllers/leaveController.js'
import { protect, authorize } from '../middleware/auth.js'
import { validateLeaveRequest } from '../utils/validation.js'

const router = express.Router()

router.use(protect) // All routes are protected

router.route('/')
  .get(getLeaveRequests)
  .post(validateLeaveRequest, createLeaveRequest)

router.put('/:id', authorize('admin', 'hr'), updateLeaveStatus)

export default router