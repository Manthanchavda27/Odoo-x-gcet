# HRMS - Human Resource Management System

A modern, full-stack HRMS application built with React.js frontend and Node.js backend.

## 🚀 Features

- **Employee Management** - Add, edit, and manage employee profiles
- **Attendance Tracking** - Check-in/out system with daily/weekly views
- **Leave Management** - Apply for leaves and approval workflow
- **Payroll System** - Salary management with detailed breakdowns
- **Role-based Access** - Admin and Employee dashboards
- **Modern UI** - Clean white theme with responsive design

## 💰 Currency

All monetary values are displayed in Indian Rupees (₹)

## 🛠️ Tech Stack

### Frontend
- React.js 18
- Vite
- Tailwind CSS
- React Hook Form
- React Router DOM
- Date-fns

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT Authentication
- Bcrypt for password hashing

## 📁 Project Structure

```
HRMS/
├── hrms-frontend/          # React frontend application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API service functions
│   │   ├── context/       # React context providers
│   │   └── utils/         # Utility functions
│   ├── public/            # Static assets
│   └── package.json       # Frontend dependencies
├── hrms-backend/          # Node.js backend API
│   ├── controllers/       # Route controllers
│   ├── models/           # Database models
│   ├── routes/           # API routes
│   ├── middleware/       # Custom middleware
│   ├── config/           # Configuration files
│   └── package.json      # Backend dependencies
└── README.md             # Project documentation
```

## 🔐 Login Credentials

### Admin Account
- **Email:** admin@hrms.com
- **Password:** any password

### Employee Account
- **Email:** employee@hrms.com
- **Password:** any password

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB
- Git

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd HRMS
```

2. Install backend dependencies
```bash
cd hrms-backend
npm install
```

3. Install frontend dependencies
```bash
cd ../hrms-frontend
npm install
```

4. Start the backend server
```bash
cd ../hrms-backend
npm start
```

5. Start the frontend development server
```bash
cd ../hrms-frontend
npm run dev
```

6. Open your browser and navigate to `http://localhost:5173`

## 🌟 Key Features

### For Employees
- Personal dashboard with quick stats
- Mark daily attendance
- Apply for leaves
- View payroll information
- Update personal profile

### For Admins
- Employee management
- Attendance monitoring
- Leave approval system
- Payroll management
- Comprehensive reporting

## 🎨 Design Features

- **Clean White Theme** - Professional corporate look
- **Responsive Design** - Works on all devices
- **Modern UI Components** - Card-based layout with smooth animations
- **Intuitive Navigation** - Easy-to-use interface
- **Status Indicators** - Color-coded status badges

## 📱 Responsive Design

The application is fully responsive and works seamlessly on:
- Desktop computers
- Tablets
- Mobile phones

## 🔧 Configuration

### Environment Variables

Create `.env` files in both frontend and backend directories:

**Backend (.env)**
```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
PORT=5001
```

**Frontend (.env)**
```
VITE_API_BASE_URL=http://localhost:5001/api
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 👨‍💻 Developer

Built with ❤️ for modern HR management needs.