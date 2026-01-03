import mongoose from 'mongoose'

const attendanceSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: [true, 'Employee is required'],
      index: true,
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      index: true,
    },
    checkIn: {
      type: Date,
    },
    checkOut: {
      type: Date,
    },
    status: {
      type: String,
      enum: ['present', 'absent', 'half-day', 'leave'],
      default: 'absent',
    },
    workingHours: {
      type: Number, // in hours
      default: 0,
    },
    notes: {
      type: String,
      trim: true,
    },
    markedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
)

// Compound index to prevent duplicate attendance for same employee on same date
attendanceSchema.index({ employee: 1, date: 1 }, { unique: true })
// Additional indexes for performance
attendanceSchema.index({ date: -1 }) // For date-based queries
attendanceSchema.index({ status: 1 }) // For status filtering
attendanceSchema.index({ employee: 1, date: -1 }) // For employee attendance history

// Virtual for formatted date
attendanceSchema.virtual('formattedDate').get(function () {
  return this.date.toISOString().split('T')[0]
})

attendanceSchema.set('toJSON', { virtuals: true })
attendanceSchema.set('toObject', { virtuals: true })

const Attendance = mongoose.model('Attendance', attendanceSchema)

export default Attendance

