import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import connectDB from './config/database.js'
import { errorHandler } from './middleware/errorHandler.js'

// Import routes
import authRoutes from './routes/authRoutes.js'
import employeeRoutes from './routes/employeeRoutes.js'
import attendanceRoutes from './routes/attendanceRoutes.js'
import leaveRoutes from './routes/leaveRoutes.js'
import payrollRoutes from './routes/payrollRoutes.js'

// Load environment variables
dotenv.config()
console.log('Mongo URI:', process.env.MONGO_URI)

// Connect to database
connectDB()

// Initialize Express app
const app = express()

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
}))

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Health check route
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'HRMS API is running',
    timestamp: new Date().toISOString(),
  })
})

// API Routes
app.use('/api/auth', authRoutes)
app.use('/api/employees', employeeRoutes)
app.use('/api/attendance', attendanceRoutes)
app.use('/api/leave', leaveRoutes)
app.use('/api/payroll', payrollRoutes)

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to Dayflow HRMS API',
  });
});

// 404 handler (must come after all routes)
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  })
})

// Error handler middleware (must be last)
app.use(errorHandler)

// Start server
const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Dayflow HRMS Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`)
})

export default app