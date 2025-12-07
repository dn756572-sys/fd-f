import React, { useState, useEffect } from 'react'
import { 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  User,
  Mail,
  Phone,
  Shield,
  RefreshCw
} from 'lucide-react'
import { adminService } from '../../services/admin'
import Button from '../../components/UI/Button'
import Modal from '../../components/UI/Modal'
import toast from 'react-hot-toast'

const Users = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState(null)

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    try {
      setLoading(true)
      console.log('👥 Loading users...')
      
      // 🔥 SỬA: Nhận response từ adminService
      const response = await adminService.getUsers()
      console.log('👥 Users response:', response)
      
      let usersData = []
      
      // 🔥 SỬA: Xử lý nhiều format data response
      if (response && typeof response === 'object') {
        if (response.success === false) {
          throw new Error(response.message || 'Failed to load users')
        }
        
        // Extract data từ response
        if (response.data && Array.isArray(response.data)) {
          usersData = response.data
        } else if (Array.isArray(response.data?.data)) {
          usersData = response.data.data
        } else if (Array.isArray(response)) {
          usersData = response
        } else if (response.users && Array.isArray(response.users)) {
          usersData = response.users
        } else if (response.data && typeof response.data === 'object') {
          // Kiểm tra xem có phải paginated response không
          if (Array.isArray(response.data)) {
            usersData = response.data
          } else if (response.data.data && Array.isArray(response.data.data)) {
            usersData = response.data.data
          }
        }
      }
      
      console.log(`👥 Extracted users data:`, usersData)
      
      // 🔥 SỬA: Đảm bảo usersData là array và có đúng structure
      const processedUsers = Array.isArray(usersData) ? usersData.map(user => {
        // Normalize user data
        return {
          id: user.id || user.userId || `user-${Math.random().toString(36).substr(2, 9)}`,
          userId: user.userId || user.id,
          firstName: user.firstName || user.firstname || 'Unknown',
          lastName: user.lastName || user.lastname || 'User',
          email: user.email || 'no-email@example.com',
          phoneNumber: user.phoneNumber || user.phone || user.phoneNumber || '',
          role: user.role || 'Customer',
          isActive: user.isActive !== false && user.status !== 'inactive',
          status: user.status || 'active',
          createdAt: user.createdAt || new Date().toISOString(),
          lastLogin: user.lastLogin || null
        }
      }) : []
      
      console.log(`👥 Loaded ${processedUsers.length} users`)
      setUsers(processedUsers)
      toast.success(`Đã tải ${processedUsers.length} người dùng`)
      
    } catch (error) {
      console.error('❌ Error loading users:', error)
      toast.error('Lỗi khi tải danh sách người dùng: ' + error.message)
      
      // Fallback to mock data
      const mockUsers = [
        {
          id: '11111111-1111-1111-1111-111111111111',
          firstName: 'Admin',
          lastName: 'System',
          email: 'admin@foodapp.com',
          phoneNumber: '0901234567',
          role: 'Admin',
          isActive: true,
          status: 'active',
          createdAt: '2024-01-01T00:00:00.000Z'
        },
        {
          id: '22222222-2222-2222-2222-222222222222',
          firstName: 'John',
          lastName: 'Doe',
          email: 'john.doe@example.com',
          phoneNumber: '0912345678',
          role: 'Customer',
          isActive: true,
          status: 'active',
          createdAt: '2024-01-15T00:00:00.000Z'
        },
        {
          id: '33333333-3333-3333-3333-333333333333',
          firstName: 'Jane',
          lastName: 'Smith',
          email: 'jane.smith@example.com',
          phoneNumber: '0923456789',
          role: 'Customer',
          isActive: false,
          status: 'inactive',
          createdAt: '2024-01-20T00:00:00.000Z'
        }
      ]
      
      setUsers(mockUsers)
      toast.info('Đang sử dụng dữ liệu mẫu')
      
    } finally {
      setLoading(false)
    }
  }

  const handleRefresh = () => {
    console.log('🔄 Refreshing users list')
    loadUsers()
  }

  const handleDelete = async (userId) => {
    if (!window.confirm('Bạn có chắc muốn xóa người dùng này?')) return

    try {
      console.log(`🗑️ Deleting user: ${userId}`)
      await adminService.deleteUser(userId)
      
      // Update local state
      setUsers(prev => prev.filter(u => u.id !== userId && u.userId !== userId))
      toast.success('Xóa người dùng thành công')
    } catch (error) {
      console.error('❌ Error deleting user:', error)
      toast.error('Lỗi khi xóa người dùng: ' + error.message)
      
      // Fallback: Remove from local state even if API fails
      setUsers(prev => prev.filter(u => u.id !== userId && u.userId !== userId))
      toast.info('Đã xóa khỏi danh sách cục bộ')
    }
  }

  const handleEdit = (user) => {
    console.log('✏️ Editing user:', user)
    setEditingUser(user)
    setIsModalOpen(true)
  }

  const handleSubmit = async (formData) => {
    try {
      console.log('💾 Submitting user:', formData)
      
      if (editingUser) {
        const userId = editingUser.userId || editingUser.id
        console.log(`📝 Updating user ${userId}`)
        await adminService.updateUser(userId, formData)
        toast.success('Cập nhật người dùng thành công')
      } else {
        console.log(`➕ Creating new user`)
        await adminService.createUser(formData)
        toast.success('Thêm người dùng thành công')
      }
      
      setIsModalOpen(false)
      setEditingUser(null)
      loadUsers() // Reload users
    } catch (error) {
      console.error('❌ Error saving user:', error)
      toast.error('Lỗi khi lưu người dùng: ' + error.message)
    }
  }

  // 🔥 SỬA: Safe filter function
  const filteredUsers = Array.isArray(users) ? users.filter(user => {
    if (!user || typeof user !== 'object') return false
    
    const firstName = user.firstName || ''
    const lastName = user.lastName || ''
    const email = user.email || ''
    const role = user.role || ''
    
    const matchesSearch = searchTerm === '' || 
      firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      email.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesRole = roleFilter === 'all' || role === roleFilter
    
    return matchesSearch && matchesRole
  }) : []

  const getRoleColor = (role) => {
    const colors = {
      'Admin': 'bg-red-100 text-red-800 border-red-200',
      'Manager': 'bg-blue-100 text-blue-800 border-blue-200',
      'Customer': 'bg-green-100 text-green-800 border-green-200'
    }
    return colors[role] || 'bg-gray-100 text-gray-800 border-gray-200'
  }

  const getStatusColor = (isActive) => {
    return isActive 
      ? 'bg-green-100 text-green-800 border-green-200'
      : 'bg-red-100 text-red-800 border-red-200'
  }

  const roleFilters = [
    { value: 'all', label: 'Tất cả vai trò' },
    { value: 'Admin', label: 'Quản trị viên' },
    { value: 'Manager', label: 'Quản lý' },
    { value: 'Customer', label: 'Khách hàng' }
  ]

  const roles = [
    { value: 'Customer', label: 'Khách hàng' },
    { value: 'Manager', label: 'Quản lý' },
    { value: 'Admin', label: 'Quản trị viên' }
  ]

  const formatDate = (dateString) => {
    if (!dateString) return 'Chưa xác định'
    try {
      return new Date(dateString).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      })
    } catch (error) {
      return 'Invalid date'
    }
  }

  return (
    <div className="container py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-bold">Quản lý người dùng</h1>
          <p className="text-gray-600">Quản lý tài khoản người dùng và phân quyền</p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            variant="outline"
            onClick={handleRefresh}
            className="flex items-center gap-2"
          >
            <RefreshCw size={16} />
            Làm mới
          </Button>
          <Button onClick={() => setIsModalOpen(true)}>
            <User size={16} className="mr-2" />
            Thêm người dùng
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Tìm kiếm theo tên hoặc email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Role Filter */}
          <div className="flex items-center gap-2">
            <Filter size={20} className="text-gray-400" />
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {roleFilters.map(filter => (
                <option key={filter.value} value={filter.value}>
                  {filter.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="card">
        {loading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-4 animate-pulse">
                <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-300 rounded w-1/4"></div>
                  <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4">Người dùng</th>
                  <th className="text-left py-3 px-4">Thông tin liên hệ</th>
                  <th className="text-left py-3 px-4">Vai trò</th>
                  <th className="text-left py-3 px-4">Trạng thái</th>
                  <th className="text-left py-3 px-4">Ngày tham gia</th>
                  <th className="text-left py-3 px-4">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length > 0 ? (
                  filteredUsers.map(user => {
                    const userId = user.id || user.userId
                    const firstName = user.firstName || 'Unknown'
                    const lastName = user.lastName || 'User'
                    const email = user.email || 'no-email@example.com'
                    const phoneNumber = user.phoneNumber || ''
                    const role = user.role || 'Customer'
                    const isActive = user.isActive !== false
                    const createdAt = user.createdAt || new Date().toISOString()
                    
                    return (
                      <tr key={userId} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary bg-opacity-10 rounded-full flex items-center justify-center">
                              <User className="text-primary" size={20} />
                            </div>
                            <div>
                              <p className="font-semibold">{firstName} {lastName}</p>
                              <p className="text-sm text-gray-600">ID: {userId.substring(0, 8)}...</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-sm">
                              <Mail size={14} className="text-gray-400" />
                              <span className="truncate max-w-xs">{email}</span>
                            </div>
                            {phoneNumber && (
                              <div className="flex items-center gap-2 text-sm">
                                <Phone size={14} className="text-gray-400" />
                                <span>{phoneNumber}</span>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getRoleColor(role)}`}>
                            {role}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(isActive)}`}>
                            {isActive ? 'Đang hoạt động' : 'Đã khóa'}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <p className="text-sm text-gray-600">
                            {formatDate(createdAt)}
                          </p>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleEdit(user)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Chỉnh sửa"
                            >
                              <Edit size={16} />
                            </button>
                            {role !== 'Admin' && (
                              <button
                                onClick={() => handleDelete(userId)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Xóa"
                              >
                                <Trash2 size={16} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td colSpan="6" className="py-12 text-center">
                      <User className="text-gray-400 mx-auto mb-4" size={48} />
                      <h3 className="text-lg font-semibold mb-2">Không tìm thấy người dùng</h3>
                      <p className="text-gray-600 mb-4">
                        {users.length === 0 ? 'Chưa có người dùng nào.' : 'Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm.'}
                      </p>
                      <Button onClick={() => {
                        setSearchTerm('')
                        setRoleFilter('all')
                      }}>
                        Đặt lại bộ lọc
                      </Button>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {filteredUsers.length > 0 && (
              <div className="px-4 py-3 text-sm text-gray-600 border-t border-gray-200">
                Hiển thị {filteredUsers.length} trong tổng số {users.length} người dùng
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add/Edit User Modal */}
      <UserModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setEditingUser(null)
        }}
        user={editingUser}
        onSubmit={handleSubmit}
        roles={roles}
      />
    </div>
  )
}

const UserModal = ({ isOpen, onClose, user, onSubmit, roles }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    role: 'Customer',
    isActive: true
  })

  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user) {
      console.log('📝 Setting form data for user:', user)
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phoneNumber: user.phoneNumber || '',
        role: user.role || 'Customer',
        isActive: user.isActive !== false
      })
    } else {
      // Reset form
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phoneNumber: '',
        role: 'Customer',
        isActive: true
      })
    }
  }, [user])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      // Prepare data
      const submitData = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        phoneNumber: formData.phoneNumber.trim() || undefined,
        role: formData.role,
        isActive: formData.isActive
      }
      
      console.log('📤 Submitting user data:', submitData)
      await onSubmit(submitData)
    } catch (error) {
      console.error('❌ Error submitting form:', error)
      toast.error('Lỗi khi xử lý dữ liệu: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={user ? 'Chỉnh sửa người dùng' : 'Thêm người dùng mới'}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Họ *
            </label>
            <input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Ví dụ: Nguyễn"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tên *
            </label>
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Ví dụ: Văn A"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Email *
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="Ví dụ: user@example.com"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Số điện thoại
          </label>
          <input
            type="tel"
            name="phoneNumber"
            value={formData.phoneNumber}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="Ví dụ: 0901234567"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Vai trò *
          </label>
          <select
            name="role"
            value={formData.role}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {roles.map(role => (
              <option key={role.value} value={role.value}>
                {role.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            name="isActive"
            checked={formData.isActive}
            onChange={handleChange}
            className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
          />
          <label className="ml-2 text-sm text-gray-700">
            Tài khoản đang hoạt động
          </label>
        </div>

        {!user && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center gap-2 text-yellow-800 text-sm">
              <Shield size={16} />
              <span>Mật khẩu mặc định sẽ được gửi đến email của người dùng</span>
            </div>
          </div>
        )}

        <div className="flex gap-3 pt-4">
          <Button
            type="submit"
            loading={loading}
            className="flex-1"
          >
            {user ? 'Cập nhật' : 'Thêm người dùng'}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={loading}
          >
            Hủy
          </Button>
        </div>
      </form>
    </Modal>
  )
}

export default Users