import mongoose from 'mongoose'

const leaveRequestSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: [true, 'Employee is required'],
      index: true,
    },
    type: {
      type: String,
      enum: ['sick', 'casual', 'annual', 'personal', 'emergency', 'paid', 'unpaid'],
      required: [true, 'Leave type is required'],
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    totalDays: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    remarks: {
      type: String,
      trim: true,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    approvedAt: {
      type: Date,
    },
    rejectionComments: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
)

// Calculate total days before saving
leaveRequestSchema.pre('save', function (next) {
  if (this.startDate && this.endDate) {
    const timeDiff = this.endDate.getTime() - this.startDate.getTime()
    this.totalDays = Math.ceil(timeDiff / (1000 * 60 * 60 * 24)) + 1
  }
  next()
})

// Indexes for faster queries
leaveRequestSchema.index({ employee: 1, status: 1 })
leaveRequestSchema.index({ startDate: 1, endDate: 1 })
leaveRequestSchema.index({ status: 1 })

const LeaveRequest = mongoose.model('LeaveRequest', leaveRequestSchema)

export default LeaveRequest

