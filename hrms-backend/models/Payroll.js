import mongoose from 'mongoose'

const payrollSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: [true, 'Employee is required'],
      unique: true,
      index: true,
    },
    baseSalary: {
      type: Number,
      required: [true, 'Base salary is required'],
      min: [0, 'Base salary cannot be negative'],
    },
    allowances: {
      type: Number,
      default: 0,
      min: [0, 'Allowances cannot be negative'],
    },
    deductions: {
      type: Number,
      default: 0,
      min: [0, 'Deductions cannot be negative'],
    },
    netSalary: {
      type: Number,
      required: true,
      min: [0, 'Net salary cannot be negative'],
    },
    paymentMethod: {
      type: String,
      enum: ['bank-transfer', 'cash', 'cheque'],
      default: 'bank-transfer',
    },
    bankName: {
      type: String,
      trim: true,
    },
    accountNumber: {
      type: String,
      trim: true,
    },
    accountHolderName: {
      type: String,
      trim: true,
    },
    payFrequency: {
      type: String,
      enum: ['monthly', 'bi-weekly', 'weekly'],
      default: 'monthly',
    },
    lastUpdatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
)

// Calculate net salary before saving
payrollSchema.pre('save', function (next) {
  this.netSalary = this.baseSalary + this.allowances - this.deductions
  next()
})

payrollSchema.index({ employee: 1 })

const Payroll = mongoose.model('Payroll', payrollSchema)

export default Payroll

