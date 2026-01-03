import express from 'express'
import {
  applyLeave,
  getMyLeaves,
  getAllLeaves,
  getLeaveRequest,
  updateLeaveStatus,
  deleteLeaveRequest,
} from '../controllers/leaveController.js'
import { validateLeaveRequest } from '../utils/validation.js'
import { protect, authorize } from '../middleware/auth.js'

const router = express.Router()

// All routes require authentication
router.use(protect)

router.post('/', validateLeaveRequest, applyLeave)
router.get('/me', getMyLeaves)
router.get('/:id', getLeaveRequest)
router.put('/:id/status', authorize('admin', 'hr'), updateLeaveStatus)
router.delete('/:id', deleteLeaveRequest)
router.get('/', authorize('admin', 'hr'), getAllLeaves)

export default router

