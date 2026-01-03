import { body, validationResult } from 'express-validator'

// Validation error handler
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: errors.array(),
    })
  }
  next()
}

// Authentication validations
export const validateSignUp = [
  body('employeeId')
    .trim()
    .notEmpty()
    .withMessage('Employee ID is required')
    .isUppercase()
    .withMessage('Employee ID must be uppercase'),
  body('email').isEmail().withMessage('Please provide a valid email').normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('role')
    .optional()
    .isIn(['employee', 'admin', 'hr'])
    .withMessage('Role must be employee, admin, or hr'),
  handleValidationErrors,
]

export const validateSignIn = [
  body('email').isEmail().withMessage('Please provide a valid email').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidationErrors,
]

// Employee validations
export const validateEmployeeUpdate = [
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
  body('phone').optional().trim(),
  body('address').optional().trim(),
  body('department').optional().trim(),
  body('position').optional().trim(),
  body('dateOfBirth').optional().isISO8601().withMessage('Invalid date format'),
  body('joiningDate').optional().isISO8601().withMessage('Invalid date format'),
  handleValidationErrors,
]

// Attendance validations
export const validateCheckIn = [
  body('date').optional().isISO8601().withMessage('Invalid date format'),
  handleValidationErrors,
]

// Leave validations
export const validateLeaveRequest = [
  body('type')
    .isIn(['sick', 'casual', 'annual', 'personal', 'emergency', 'paid', 'unpaid'])
    .withMessage('Invalid leave type'),
  body('startDate').isISO8601().withMessage('Invalid start date format'),
  body('endDate').isISO8601().withMessage('Invalid end date format'),
  body('remarks').optional().trim(),
  handleValidationErrors,
]

// Payroll validations
export const validatePayrollUpdate = [
  body('baseSalary').optional().isFloat({ min: 0 }).withMessage('Base salary must be a positive number'),
  body('allowances').optional().isFloat({ min: 0 }).withMessage('Allowances must be a positive number'),
  body('deductions').optional().isFloat({ min: 0 }).withMessage('Deductions must be a positive number'),
  body('paymentMethod').optional().isIn(['bank-transfer', 'cash', 'cheque']).withMessage('Invalid payment method'),
  handleValidationErrors,
]

