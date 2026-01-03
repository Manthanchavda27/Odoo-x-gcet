import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useAuth } from '../../context/AuthContext'
import { employeeService } from '../../services/employeeService'
import Card from '../../components/common/Card'
import Loading from '../../components/common/Loading'
import Error from '../../components/common/Error'

const Profile = () => {
  const { employeeId } = useParams()
  const { user, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const targetEmployeeId = employeeId || user?.employeeId
  const canEdit = isAdmin || (!employeeId && user?.employeeId === targetEmployeeId)

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  useEffect(() => {
    loadProfile()
  }, [targetEmployeeId])

  const loadProfile = async () => {
    try {
      setLoading(true)
      setError('')
      const data = await employeeService.getEmployeeById(targetEmployeeId)
      setProfile(data)
      reset(data)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load profile')
      console.error('Error loading profile:', err)
    } finally {
      setLoading(false)
    }
  }

  const onSubmit = async (data) => {
    try {
      setSaving(true)
      setError('')
      await employeeService.updateEmployee(targetEmployeeId, data)
      await loadProfile()
      setEditing(false)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <Loading message="Loading profile..." />
  }

  if (!profile) {
    return <Error message="Profile not found" />
  }

  const editableFields = isAdmin
    ? ['name', 'email', 'phone', 'address', 'department', 'position', 'salary', 'joiningDate']
    : ['phone', 'address']

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-2">
          👤 <span className="gradient-text">Employee</span> Profile
        </h1>
        <p className="text-gray-400 text-lg">{profile.name || profile.employeeId}</p>
      </div>
      
      <div className="flex justify-center">
        {canEdit && !editing && (
          <button
            onClick={() => setEditing(true)}
            className="glass-button px-6 py-3 rounded-xl text-blue-300 hover:text-blue-200 transition-all duration-300 font-medium"
          >
            ✏️ Edit Profile
          </button>
        )}
      </div>

      {error && (
        <div className="glass border border-red-500/30 bg-red-500/10 text-red-300 px-4 py-3 rounded-xl">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Picture & Basic Info */}
          <Card title="🖼️ Profile Picture">
            <div className="flex flex-col items-center">
              <div className="h-32 w-32 rounded-full glass flex items-center justify-center mb-4 animate-glow">
                {profile.profilePicture ? (
                  <img src={profile.profilePicture} alt={profile.name} className="h-32 w-32 rounded-full object-cover" />
                ) : (
                  <span className="text-4xl font-bold text-blue-300">
                    {profile.name?.charAt(0)?.toUpperCase() || 'U'}
                  </span>
                )}
              </div>
              {editing && isAdmin && (
                <input
                  type="file"
                  accept="image/*"
                  className="text-sm text-gray-600"
                  {...register('profilePicture')}
                />
              )}
            </div>
          </Card>

          {/* Personal Information */}
          <Card title="📝 Personal Information" className="lg:col-span-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Employee ID
                </label>
                <input
                  type="text"
                  value={profile.employeeId || ''}
                  disabled
                  className="glass w-full px-3 py-2 rounded-xl text-gray-400"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name {editing && editableFields.includes('name') && <span className="text-red-500">*</span>}
                </label>
                {editing && editableFields.includes('name') ? (
                  <>
                    <input
                      type="text"
                      {...register('name', { required: 'Name is required' })}
                      className="glass w-full px-3 py-2 rounded-xl text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500/50 focus:border-transparent"
                    />
                    {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>}
                  </>
                ) : (
                  <input
                    type="text"
                    value={profile.name || ''}
                    disabled
                    className="glass w-full px-3 py-2 rounded-xl text-gray-400"
                  />
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email {editing && editableFields.includes('email') && <span className="text-red-500">*</span>}
                </label>
                {editing && editableFields.includes('email') ? (
                  <>
                    <input
                      type="email"
                      {...register('email', {
                        required: 'Email is required',
                        pattern: {
                          value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                          message: 'Invalid email address',
                        },
                      })}
                      className="glass w-full px-3 py-2 rounded-xl text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500/50 focus:border-transparent"
                    />
                    {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
                  </>
                ) : (
                  <input
                    type="email"
                    value={profile.email || ''}
                    disabled
                    className="glass w-full px-3 py-2 rounded-xl text-gray-400"
                  />
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone {editing && editableFields.includes('phone') && <span className="text-red-500">*</span>}
                </label>
                {editing && editableFields.includes('phone') ? (
                  <>
                    <input
                      type="tel"
                      {...register('phone', { required: 'Phone is required' })}
                      className="glass w-full px-3 py-2 rounded-xl text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500/50 focus:border-transparent"
                    />
                    {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>}
                  </>
                ) : (
                  <input
                    type="tel"
                    value={profile.phone || 'N/A'}
                    disabled
                    className="glass w-full px-3 py-2 rounded-xl text-gray-400"
                  />
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address {editing && editableFields.includes('address') && <span className="text-red-500">*</span>}
                </label>
                {editing && editableFields.includes('address') ? (
                  <>
                    <textarea
                      {...register('address', { required: 'Address is required' })}
                      rows="3"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                    />
                    {errors.address && <p className="mt-1 text-sm text-red-600">{errors.address.message}</p>}
                  </>
                ) : (
                  <textarea
                    value={profile.address || 'N/A'}
                    disabled
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500"
                  />
                )}
              </div>
            </div>
          </Card>

          {/* Job Information */}
          <Card title="💼 Job Information" className="lg:col-span-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Department {editing && editableFields.includes('department') && <span className="text-red-500">*</span>}
                </label>
                {editing && editableFields.includes('department') ? (
                  <>
                    <input
                      type="text"
                      {...register('department', { required: 'Department is required' })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                    />
                    {errors.department && <p className="mt-1 text-sm text-red-600">{errors.department.message}</p>}
                  </>
                ) : (
                  <input
                    type="text"
                    value={profile.department || 'N/A'}
                    disabled
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500"
                  />
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Position {editing && editableFields.includes('position') && <span className="text-red-500">*</span>}
                </label>
                {editing && editableFields.includes('position') ? (
                  <>
                    <input
                      type="text"
                      {...register('position', { required: 'Position is required' })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                    />
                    {errors.position && <p className="mt-1 text-sm text-red-600">{errors.position.message}</p>}
                  </>
                ) : (
                  <input
                    type="text"
                    value={profile.position || 'N/A'}
                    disabled
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500"
                  />
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Joining Date {editing && editableFields.includes('joiningDate') && <span className="text-red-500">*</span>}
                </label>
                {editing && editableFields.includes('joiningDate') ? (
                  <>
                    <input
                      type="date"
                      {...register('joiningDate', { required: 'Joining date is required' })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                    />
                    {errors.joiningDate && <p className="mt-1 text-sm text-red-600">{errors.joiningDate.message}</p>}
                  </>
                ) : (
                  <input
                    type="date"
                    value={profile.joiningDate || ''}
                    disabled
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500"
                  />
                )}
              </div>
            </div>
          </Card>

          {/* Salary Information (Admin only) */}
          {isAdmin && (
            <Card title="💰 Salary Information" className="lg:col-span-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Base Salary {editing && editableFields.includes('salary') && <span className="text-red-500">*</span>}
                  </label>
                  {editing && editableFields.includes('salary') ? (
                    <>
                      <input
                        type="number"
                        {...register('salary', { required: 'Salary is required', min: 0 })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                      />
                      {errors.salary && <p className="mt-1 text-sm text-red-600">{errors.salary.message}</p>}
                    </>
                  ) : (
                    <input
                      type="text"
                      value={profile.salary ? `₹${profile.salary.toLocaleString('en-IN')}` : 'N/A'}
                      disabled
                      className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500"
                    />
                  )}
                </div>
              </div>
            </Card>
          )}

          {/* Documents */}
          <Card title="📄 Documents" className="lg:col-span-3">
            <p className="text-gray-500 text-sm">Document management feature (to be implemented)</p>
          </Card>
        </div>

        {editing && (
          <div className="flex justify-end space-x-4 mt-6">
            <button
              type="button"
              onClick={() => {
                setEditing(false)
                reset(profile)
                setError('')
              }}
              className="glass px-6 py-2 rounded-xl text-gray-400 hover:text-white transition-all duration-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="glass-button px-6 py-2 rounded-xl text-blue-300 hover:text-blue-200 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        )}
      </form>
    </div>
  )
}

export default Profile

