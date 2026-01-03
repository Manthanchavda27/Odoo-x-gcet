import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { payrollService } from '../../services/payrollService'
import Card from '../../components/common/Card'
import Loading from '../../components/common/Loading'
import Error from '../../components/common/Error'
import { format, parseISO } from 'date-fns'

const Payroll = () => {
  const { user, isAdmin } = useAuth()
  const [payroll, setPayroll] = useState(null)
  const [allPayroll, setAllPayroll] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM'))

  useEffect(() => {
    loadPayroll()
  }, [selectedMonth, isAdmin])

  const loadPayroll = async () => {
    try {
      setLoading(true)
      setError('')
      if (isAdmin) {
        const data = await payrollService.getAllPayroll()
        setAllPayroll(data || [])
      } else {
        const data = await payrollService.getMyPayroll()
        setPayroll(data)
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load payroll data')
      console.error('Error loading payroll:', err)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount || 0)
  }

  if (loading) {
    return <Loading message="Loading payroll data..." />
  }

  // Employee View
  if (!isAdmin && payroll) {
    const currentSalary = payroll.salary || payroll.baseSalary || 0
    const deductions = payroll.deductions || 0
    const allowances = payroll.allowances || 0
    const netSalary = currentSalary + allowances - deductions

    return (
      <div className="space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white mb-2">
            💰 <span className="gradient-text">Payroll</span> Overview
          </h1>
          <p className="text-gray-400 text-lg">Your salary and payroll information</p>
        </div>

        {error && (
          <div className="glass border border-red-500/30 bg-red-500/10 text-red-300 px-4 py-3 rounded-xl">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Salary Breakdown */}
          <Card title="💰 Salary Breakdown" className="lg:col-span-1">
            <div className="space-y-4">
              <div className="glass p-4 rounded-xl">
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-400">Base Salary</span>
                  <span className="text-xl font-semibold text-white">
                    {formatCurrency(currentSalary)}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-400">Allowances</span>
                  <span className="text-xl font-semibold text-green-400">
                    +{formatCurrency(allowances)}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-400">Deductions</span>
                  <span className="text-xl font-semibold text-red-400">
                    -{formatCurrency(deductions)}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-400">Tax (15%)</span>
                  <span className="text-xl font-semibold text-orange-400">
                    -{formatCurrency(currentSalary * 0.15)}
                  </span>
                </div>
                <div className="border-t border-gray-600 mt-4 pt-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xl font-bold text-white">Net Salary</span>
                    <span className="text-2xl font-bold text-green-400">
                      {formatCurrency(netSalary - (currentSalary * 0.15))}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Payment & Benefits Info */}
          <div className="space-y-6">
            <Card title="🏦 Payment Details">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-400">Payment Method</span>
                  <span className="text-white font-medium">
                    {payroll.paymentMethod || 'Bank Transfer'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Account Number</span>
                  <span className="text-white font-medium">
                    {payroll.accountNumber || 'N/A'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Bank Name</span>
                  <span className="text-white font-medium">
                    {payroll.bankName || 'N/A'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Next Pay Date</span>
                  <span className="text-white font-medium">
                    {format(new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1), 'MMM dd, yyyy')}
                  </span>
                </div>
              </div>
            </Card>
            
            <Card title="🎁 Benefits & Perks">
              <div className="grid grid-cols-2 gap-4">
                <div className="glass p-3 rounded-xl text-center">
                  <div className="text-2xl mb-1">🏥</div>
                  <p className="text-sm text-gray-400">Health Insurance</p>
                  <p className="text-xs text-green-400">Active</p>
                </div>
                <div className="glass p-3 rounded-xl text-center">
                  <div className="text-2xl mb-1">🚗</div>
                  <p className="text-sm text-gray-400">Transport</p>
                  <p className="text-xs text-green-400">Included</p>
                </div>
                <div className="glass p-3 rounded-xl text-center">
                  <div className="text-2xl mb-1">🍽️</div>
                  <p className="text-sm text-gray-400">Meal Vouchers</p>
                  <p className="text-xs text-green-400">₹15,000/month</p>
                </div>
                <div className="glass p-3 rounded-xl text-center">
                  <div className="text-2xl mb-1">📚</div>
                  <p className="text-sm text-gray-400">Learning Budget</p>
                  <p className="text-xs text-green-400">₹50,000/year</p>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Payroll History & Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="📈 Payroll History">
            <div className="space-y-3">
              {[...Array(3)].map((_, index) => {
                const monthsAgo = index
                const date = new Date()
                date.setMonth(date.getMonth() - monthsAgo)
                const finalSalary = netSalary - (currentSalary * 0.15)
                
                return (
                  <div key={index} className="glass p-4 rounded-xl flex justify-between items-center">
                    <div>
                      <p className="text-white font-medium">{format(date, 'MMMM yyyy')}</p>
                      <p className="text-sm text-gray-400">Paid on {format(date, 'MMM dd, yyyy')}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-white font-semibold">{formatCurrency(finalSalary)}</p>
                      <button className="text-blue-400 hover:text-blue-300 text-sm transition-colors">
                        Download
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>
          
          <Card title="⚡ Quick Actions">
            <div className="grid grid-cols-2 gap-4">
              <button className="glass-card p-4 text-center transition-all duration-300 hover:scale-105 group">
                <div className="text-3xl mb-2 group-hover:animate-bounce">💳</div>
                <div className="text-sm font-medium text-white">Download Payslip</div>
              </button>
              <button className="glass-card p-4 text-center transition-all duration-300 hover:scale-105 group">
                <div className="text-3xl mb-2 group-hover:animate-bounce">📄</div>
                <div className="text-sm font-medium text-white">Tax Documents</div>
              </button>
              <button className="glass-card p-4 text-center transition-all duration-300 hover:scale-105 group">
                <div className="text-3xl mb-2 group-hover:animate-bounce">🏦</div>
                <div className="text-sm font-medium text-white">Update Bank Info</div>
              </button>
              <button className="glass-card p-4 text-center transition-all duration-300 hover:scale-105 group">
                <div className="text-3xl mb-2 group-hover:animate-bounce">📊</div>
                <div className="text-sm font-medium text-white">Salary History</div>
              </button>
            </div>
          </Card>
        </div>
      </div>
    )
  }

  // Admin View
  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-2">
          💼 <span className="gradient-text">Payroll</span> Management
        </h1>
        <p className="text-gray-400 text-lg">Manage employee payroll and salaries</p>
      </div>

      {error && (
        <div className="glass border border-red-500/30 bg-red-500/10 text-red-300 px-4 py-3 rounded-xl">
          {error}
        </div>
      )}

      <Card>
        <div className="flex items-center space-x-4">
          <label className="text-sm font-medium text-gray-700">Filter by Month:</label>
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="glass px-3 py-2 rounded-xl text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500/50 focus:border-transparent"
          />
        </div>
      </Card>

      {/* Payroll Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <div className="flex items-center">
            <div className="flex-shrink-0 glass rounded-xl p-3 animate-glow">
              <svg className="h-8 w-8 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">Total Employees</p>
              <p className="text-2xl font-bold text-white">{allPayroll.length}</p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div className="flex items-center">
            <div className="flex-shrink-0 glass rounded-xl p-3 animate-glow">
              <svg className="h-8 w-8 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">Total Payroll</p>
              <p className="text-2xl font-bold text-white">
                {formatCurrency(allPayroll.reduce((sum, pay) => {
                  const baseSalary = pay.salary || pay.baseSalary || 0
                  const allowances = pay.allowances || 0
                  const deductions = pay.deductions || 0
                  return sum + (baseSalary + allowances - deductions)
                }, 0))}
              </p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div className="flex items-center">
            <div className="flex-shrink-0 glass rounded-xl p-3 animate-glow">
              <svg className="h-8 w-8 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">Avg Salary</p>
              <p className="text-2xl font-bold text-white">
                {allPayroll.length > 0 ? formatCurrency(
                  allPayroll.reduce((sum, pay) => {
                    const baseSalary = pay.salary || pay.baseSalary || 0
                    const allowances = pay.allowances || 0
                    const deductions = pay.deductions || 0
                    return sum + (baseSalary + allowances - deductions)
                  }, 0) / allPayroll.length
                ) : '$0.00'}
              </p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div className="flex items-center">
            <div className="flex-shrink-0 glass rounded-xl p-3 animate-glow">
              <svg className="h-8 w-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">Total Deductions</p>
              <p className="text-2xl font-bold text-white">
                {formatCurrency(allPayroll.reduce((sum, pay) => sum + (pay.deductions || 0), 0))}
              </p>
            </div>
          </div>
        </Card>
      </div>

      <Card title="💼 Employee Payroll">
        {allPayroll.length > 0 ? (
          <div className="space-y-4">
            {allPayroll.map((pay) => {
              const baseSalary = pay.salary || pay.baseSalary || 0
              const allowances = pay.allowances || 0
              const deductions = pay.deductions || 0
              const netSalary = baseSalary + allowances - deductions
              const taxRate = 0.15 // 15% tax rate
              const taxAmount = baseSalary * taxRate
              const finalSalary = netSalary - taxAmount

              return (
                <div key={pay.id || pay.employeeId} className="glass p-6 rounded-xl">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-4">
                      <div className="h-12 w-12 rounded-full glass flex items-center justify-center animate-glow">
                        <span className="text-lg font-bold text-blue-300">
                          {(pay.employeeName || pay.employeeId)?.charAt(0)?.toUpperCase() || 'U'}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-white">
                          {pay.employeeName || pay.employeeId}
                        </h3>
                        <p className="text-sm text-gray-400">{pay.employeeEmail}</p>
                        <p className="text-xs text-gray-500">ID: {pay.employeeId}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-white">{formatCurrency(finalSalary)}</p>
                      <p className="text-sm text-gray-400">Net Pay</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <div className="glass p-4 rounded-xl text-center">
                      <p className="text-sm text-gray-400 mb-1">Base Salary</p>
                      <p className="text-lg font-semibold text-white">{formatCurrency(baseSalary)}</p>
                    </div>
                    <div className="glass p-4 rounded-xl text-center">
                      <p className="text-sm text-gray-400 mb-1">Allowances</p>
                      <p className="text-lg font-semibold text-green-400">+{formatCurrency(allowances)}</p>
                    </div>
                    <div className="glass p-4 rounded-xl text-center">
                      <p className="text-sm text-gray-400 mb-1">Deductions</p>
                      <p className="text-lg font-semibold text-red-400">-{formatCurrency(deductions)}</p>
                    </div>
                    <div className="glass p-4 rounded-xl text-center">
                      <p className="text-sm text-gray-400 mb-1">Tax (15%)</p>
                      <p className="text-lg font-semibold text-orange-400">-{formatCurrency(taxAmount)}</p>
                    </div>
                    <div className="glass p-4 rounded-xl text-center">
                      <Link
                        to={`/profile/${pay.employeeId}`}
                        className="glass-button px-4 py-2 rounded-xl text-blue-300 hover:text-blue-200 transition-all duration-300 text-sm font-medium inline-block"
                      >
                        View Profile
                      </Link>
                    </div>
                  </div>
                  
                  {/* Payroll Breakdown */}
                  <div className="mt-4 pt-4 border-t border-gray-600">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-400">Gross Pay:</span>
                      <span className="text-white font-medium">{formatCurrency(baseSalary + allowances)}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm mt-1">
                      <span className="text-gray-400">Total Deductions:</span>
                      <span className="text-red-400 font-medium">-{formatCurrency(deductions + taxAmount)}</span>
                    </div>
                    <div className="flex justify-between items-center text-lg font-bold mt-2 pt-2 border-t border-gray-600">
                      <span className="text-white">Net Pay:</span>
                      <span className="text-green-400">{formatCurrency(finalSalary)}</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">💰</div>
            <p className="text-gray-400 text-lg">No payroll data found</p>
            <p className="text-gray-500 text-sm mt-2">Add employees to see payroll information</p>
          </div>
        )}
      </Card>

      <Card title="💼 Salary Management">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass p-6 rounded-xl text-center">
            <div className="text-4xl mb-3">📊</div>
            <h3 className="text-lg font-semibold text-white mb-2">Payroll Analytics</h3>
            <p className="text-gray-400 text-sm mb-4">View detailed payroll reports and analytics</p>
            <button className="glass-button px-4 py-2 rounded-xl text-blue-300 hover:text-blue-200 transition-all duration-300 text-sm font-medium">
              View Reports
            </button>
          </div>
          
          <div className="glass p-6 rounded-xl text-center">
            <div className="text-4xl mb-3">💳</div>
            <h3 className="text-lg font-semibold text-white mb-2">Generate Payslips</h3>
            <p className="text-gray-400 text-sm mb-4">Create and download employee payslips</p>
            <button className="glass-button px-4 py-2 rounded-xl text-blue-300 hover:text-blue-200 transition-all duration-300 text-sm font-medium">
              Generate All
            </button>
          </div>
          
          <div className="glass p-6 rounded-xl text-center">
            <div className="text-4xl mb-3">⚙️</div>
            <h3 className="text-lg font-semibold text-white mb-2">Payroll Settings</h3>
            <p className="text-gray-400 text-sm mb-4">Configure tax rates and deduction rules</p>
            <button className="glass-button px-4 py-2 rounded-xl text-blue-300 hover:text-blue-200 transition-all duration-300 text-sm font-medium">
              Settings
            </button>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default Payroll

