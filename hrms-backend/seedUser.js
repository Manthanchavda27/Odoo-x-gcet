import mongoose from 'mongoose'
import dotenv from 'dotenv'
import User from './models/User.js'
import Employee from './models/Employee.js'

// Load environment variables
dotenv.config()

const seedUser = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI)
    console.log('Connected to MongoDB')

    // Check if admin user already exists
    const existingAdmin = await User.findOne({ email: 'admin@hrms.com' })
    if (existingAdmin) {
      console.log('Admin user already exists')
      return
    }

    // Create admin user
    const adminUser = await User.create({
      employeeId: 'ADMIN001',
      email: 'admin@hrms.com',
      password: 'password123',
      role: 'admin',
      isEmailVerified: true,
    })

    // Create admin employee profile
    await Employee.create({
      user: adminUser._id,
      name: 'System Administrator',
      department: 'IT',
      position: 'System Admin',
      phone: '+1234567890',
      address: '123 Admin Street',
    })

    // Create regular employee user
    const empUser = await User.create({
      employeeId: 'EMP001',
      email: 'employee@hrms.com',
      password: 'password123',
      role: 'employee',
      isEmailVerified: true,
    })

    // Create employee profile
    await Employee.create({
      user: empUser._id,
      name: 'John Doe',
      department: 'Engineering',
      position: 'Software Developer',
      phone: '+1234567891',
      address: '456 Employee Avenue',
    })

    console.log('✅ Test users created successfully!')
    console.log('Admin credentials: admin@hrms.com / password123')
    console.log('Employee credentials: employee@hrms.com / password123')
    
    process.exit(0)
  } catch (error) {
    console.error('Error seeding users:', error)
    process.exit(1)
  }
}

seedUser()