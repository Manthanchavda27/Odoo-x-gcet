import express from 'express'
import {
  getAllEmployees,
  getEmployee,
  updateEmployee,
  deleteEmployee,
} from '../controllers/employeeController.js'
import { validateEmployeeUpdate } from '../utils/validation.js'
import { protect, authorize } from '../middleware/auth.js'

const router = express.Router()

// All routes require authentication
router.use(protect)

router.get('/', authorize('admin', 'hr'), getAllEmployees)
router.get('/:id', getEmployee)
router.put('/:id', validateEmployeeUpdate, updateEmployee)
router.delete('/:id', authorize('admin', 'hr'), deleteEmployee)

export default router

