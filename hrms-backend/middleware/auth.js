import { verifyToken } from '../utils/generateToken.js'
import User from '../models/User.js'
import Employee from '../models/Employee.js'

// Protect routes - require authentication
export const protect = async (req, res, next) => {
  try {
    let token

    // Check for token in Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1]
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this route',
      })
    }

    try {
      // Verify token
      const decoded = verifyToken(token)

      if (!decoded) {
        return res.status(401).json({
          success: false,
          message: 'Invalid or expired token',
        })
      }

      // Get user from token
      const user = await User.findById(decoded.userId).select('-password')

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'User not found',
        })
      }

      // Get employee profile
      const employee = await Employee.findOne({ user: user._id })

      // Attach user and employee to request
      req.user = user
      req.employee = employee

      next()
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token',
      })
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    })
  }
}

// Grant access to specific roles
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role '${req.user.role}' is not authorized to access this route`,
      })
    }
    next()
  }
}

