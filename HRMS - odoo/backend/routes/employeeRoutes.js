import express from 'express'
import { getEmployees, getEmployee, updateEmployee } from '../controllers/employeeController.js'
import { protect, authorize } from '../middleware/auth.js'
import { validateEmployeeUpdate } from '../utils/validation.js'

const router = express.Router()

router.use(protect) // All routes are protected

router.route('/')
  .get(authorize('admin', 'hr'), getEmployees)

router.route('/:id')
  .get(getEmployee)
  .put(validateEmployeeUpdate, updateEmployee)

export default router