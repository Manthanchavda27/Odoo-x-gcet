# Dayflow HRMS - Complete Setup

**Every workday, perfectly aligned.**

A modern Human Resource Management System with React.js frontend and Node.js/MongoDB backend.

## 🚀 Quick Start

### Option 1: Use the Startup Script
```bash
# Double-click start.bat or run:
start.bat
```

### Option 2: Manual Start
```bash
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend  
npm start
```

## 📋 Features Added

### Backend Features
- **Authentication System** - JWT-based login/signup
- **Employee Management** - CRUD operations for employee data
- **Attendance Tracking** - Check-in/out with working hours calculation
- **Leave Management** - Request, approve/reject leave applications
- **Payroll System** - Salary management and calculations
- **Role-based Access** - Admin, HR, and Employee permissions
- **MongoDB Integration** - Persistent data storage
- **API Validation** - Input validation and error handling

### Frontend Features
- **Real API Integration** - Connected to backend with fallback to mock data
- **Authentication Flow** - Login/signup with token management
- **Live Attendance** - Real-time check-in/out functionality
- **Leave Requests** - Submit and manage time-off requests
- **Responsive Design** - Works on all device sizes
- **Error Handling** - Graceful fallbacks when backend is unavailable

## 🛠 Tech Stack

### Frontend
- React.js 18
- Tailwind CSS
- Axios for API calls
- Local storage for auth

### Backend
- Node.js with Express
- MongoDB with Mongoose
- JWT Authentication
- bcryptjs for password hashing
- Express Validator
- CORS enabled

## 🔧 Configuration

### Backend (.env)
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/dayflow_hrms
JWT_SECRET=your_super_secret_jwt_key
CORS_ORIGIN=http://localhost:3000
```

### Frontend
- Automatically connects to backend at `http://localhost:5000`
- Falls back to mock data if backend unavailable

## 📱 Usage

1. **Admin Login**: admin@dayflow.com (any password)
2. **Employee Login**: employee@dayflow.com (any password)
3. **Create Account**: Use the signup form

### Admin Features
- View all employees
- Manage attendance records
- Approve/reject leave requests
- Access payroll information
- View reports and analytics

### Employee Features
- Check-in/out attendance
- View personal attendance history
- Submit leave requests
- View personal profile and salary info

## 🔄 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/signin` - Login user
- `GET /api/auth/me` - Get current user

### Employees
- `GET /api/employees` - Get all employees (Admin)
- `GET /api/employees/:id` - Get single employee
- `PUT /api/employees/:id` - Update employee

### Attendance
- `GET /api/attendance` - Get attendance records
- `POST /api/attendance/checkin` - Check in
- `POST /api/attendance/checkout` - Check out

### Leave Management
- `GET /api/leave` - Get leave requests
- `POST /api/leave` - Create leave request
- `PUT /api/leave/:id` - Update leave status (Admin)

### Payroll
- `GET /api/payroll` - Get payroll info
- `POST /api/payroll` - Create/update payroll (Admin)

## 🎨 Design Features

- **Glassmorphism UI** - Modern glass-like design elements
- **Dark Theme** - Professional dark color scheme
- **Smooth Animations** - Subtle hover effects and transitions
- **Card-based Layout** - Clean, organized information display
- **Responsive Grid** - Adapts to different screen sizes

## 🔒 Security Features

- JWT token authentication
- Password hashing with bcryptjs
- Input validation and sanitization
- CORS protection
- Role-based access control
- Secure API endpoints

## 📊 Mock Data Fallback

The system includes comprehensive mock data that activates when:
- Backend server is not running
- Database connection fails
- Network issues occur

This ensures the UI remains functional for demonstration purposes.

## 🚀 Production Deployment

### Backend
1. Set up MongoDB Atlas or local MongoDB
2. Configure environment variables
3. Deploy to services like Heroku, Railway, or DigitalOcean

### Frontend
1. Build the React app: `npm run build`
2. Deploy to Netlify, Vercel, or serve with nginx

## 📞 Support

For issues or questions, check the console logs for detailed error messages. The system provides comprehensive logging for debugging.

---

**Built with ❤️ for modern HR management**