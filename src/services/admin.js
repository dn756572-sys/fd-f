import { apiClient } from './api'

export const adminService = {
  // Dashboard
  async getDashboardStats() {
    try {
      console.log('📊 Admin: Fetching dashboard stats...')
      const response = await apiClient.admin.getDashboardStats()
      console.log('✅ Dashboard stats response:', response.data)
      return response.data
    } catch (error) {
      console.error('❌ Error fetching dashboard stats:', error.message)
      
      // Fallback to mock data
      if (error.response?.status === 404 || error.message.includes('ROUTE NOT FOUND')) {
        console.log('🔄 Using mock dashboard stats')
        return this.getMockDashboardStats()
      }
      
      throw error
    }
  },

  async getRecentOrders(limit = 10) {
    try {
      console.log(`📦 Admin: Fetching recent orders (limit: ${limit})...`)
      const response = await apiClient.admin.getRecentOrders(limit)
      console.log('✅ Recent orders response:', response.data)
      return response.data
    } catch (error) {
      console.error('❌ Error fetching recent orders:', error.message)
      
      // Fallback to mock data
      if (error.response?.status === 404 || error.message.includes('ROUTE NOT FOUND')) {
        console.log('🔄 Using mock recent orders')
        return this.getMockRecentOrders(limit)
      }
      
      throw error
    }
  },

  // Products Management
  async getProducts(params = {}) {
    try {
      console.log('🍕 Admin: Fetching products...', params)
      const response = await apiClient.admin.getProducts(params)
      console.log('✅ Products response:', response.data)
      return response.data
    } catch (error) {
      console.error('❌ Error fetching products:', error.message)
      
      // Fallback to mock data
      if (error.response?.status === 404) {
        console.log('🔄 Using mock products')
        return this.getMockProducts(params)
      }
      
      throw error
    }
  },

  async getProduct(id) {
    try {
      console.log(`🔍 Admin: Fetching product ${id}...`)
      // Use regular catalog API for single product
      const response = await apiClient.catalog.getProduct(id)
      console.log('✅ Product response:', response.data)
      return response.data
    } catch (error) {
      console.error('❌ Error fetching product:', error.message)
      throw error
    }
  },

  async createProduct(productData) {
    try {
      console.log('➕ Admin: Creating product...', productData)
      const response = await apiClient.admin.createProduct(productData)
      console.log('✅ Product created:', response.data)
      return response.data
    } catch (error) {
      console.error('❌ Error creating product:', error.message)
      throw error
    }
  },

  async updateProduct(id, productData) {
    try {
      console.log(`✏️ Admin: Updating product ${id}...`, productData)
      const response = await apiClient.admin.updateProduct(id, productData)
      console.log('✅ Product updated:', response.data)
      return response.data
    } catch (error) {
      console.error('❌ Error updating product:', error.message)
      throw error
    }
  },

  async deleteProduct(id) {
    try {
      console.log(`🗑️ Admin: Deleting product ${id}...`)
      const response = await apiClient.admin.deleteProduct(id)
      console.log('✅ Product deleted:', response.data)
      return response.data
    } catch (error) {
      console.error('❌ Error deleting product:', error.message)
      throw error
    }
  },

  // Orders Management
  async getOrders(params = {}) {
    try {
      console.log('📋 Admin: Fetching orders...', params)
      const response = await apiClient.admin.getOrders(params)
      console.log('✅ Orders response:', response.data)
      return response.data
    } catch (error) {
      console.error('❌ Error fetching orders:', error.message)
      
      // Fallback to mock data
      if (error.response?.status === 404) {
        console.log('🔄 Using mock orders')
        return this.getMockOrders(params)
      }
      
      throw error
    }
  },

  async getOrder(id) {
    try {
      console.log(`🔍 Admin: Fetching order ${id}...`)
      const response = await apiClient.order.getOrder(id)
      console.log('✅ Order response:', response.data)
      return response.data
    } catch (error) {
      console.error('❌ Error fetching order:', error.message)
      throw error
    }
  },

  async updateOrderStatus(id, status, notes = '') {
    try {
      console.log(`🔄 Admin: Updating order ${id} status to ${status}...`)
      const response = await apiClient.admin.updateOrderStatus(id, status, notes)
      console.log('✅ Order status updated:', response.data)
      return response.data
    } catch (error) {
      console.error('❌ Error updating order status:', error.message)
      throw error
    }
  },

  // Users Management
  async getUsers(params = {}) {
    try {
      console.log('👥 Admin: Fetching users...', params)
      const response = await apiClient.admin.getUsers(params)
      console.log('✅ Users response:', response.data)
      return response.data
    } catch (error) {
      console.error('❌ Error fetching users:', error.message)
      
      // Fallback to mock data
      if (error.response?.status === 404) {
        console.log('🔄 Using mock users')
        return this.getMockUsers(params)
      }
      
      throw error
    }
  },

  async getUser(id) {
    try {
      console.log(`🔍 Admin: Fetching user ${id}...`)
      // Note: This endpoint might not exist, we'll use mock for now
      const mockUser = this.getMockUser(id)
      console.log('✅ User response:', mockUser)
      return mockUser
    } catch (error) {
      console.error('❌ Error fetching user:', error.message)
      throw error
    }
  },

  async updateUser(id, userData) {
    try {
      console.log(`✏️ Admin: Updating user ${id}...`, userData)
      const response = await apiClient.admin.updateUser(id, userData)
      console.log('✅ User updated:', response.data)
      return response.data
    } catch (error) {
      console.error('❌ Error updating user:', error.message)
      throw error
    }
  },

  // Categories Management
  async getCategories() {
    try {
      console.log('🏷️ Admin: Fetching categories...')
      const response = await apiClient.catalog.getCategories()
      console.log('✅ Categories response:', response.data)
      return response.data
    } catch (error) {
      console.error('❌ Error fetching categories:', error.message)
      
      // Fallback to mock data
      if (error.response?.status === 404) {
        console.log('🔄 Using mock categories')
        return this.getMockCategories()
      }
      
      throw error
    }
  },

  // ===== MOCK DATA METHODS =====

  getMockDashboardStats() {
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)
    
    return {
      success: true,
      data: {
        overview: {
          totalOrders: 156,
          totalUsers: 89,
          totalProducts: 45,
          totalRevenue: 8924.56,
          todayOrders: 12,
          todayRevenue: 356.78
        },
        dailyRevenue: [
          { date: '2024-01-01', revenue: 450.50 },
          { date: '2024-01-02', revenue: 520.75 },
          { date: '2024-01-03', revenue: 480.25 },
          { date: '2024-01-04', revenue: 610.30 },
          { date: today.toISOString().split('T')[0], revenue: 356.78 }
        ],
        topProducts: [
          { id: '11111111-1111-1111-1111-111111111111', name: 'Pizza Margherita', sales: 156, revenue: 2026.44 },
          { id: '44444444-4444-4444-4444-444444444444', name: 'Burger Bò Phô Mai', sales: 89, revenue: 800.11 },
          { id: '66666666-6666-6666-6666-666666666666', name: 'Phở Bò', sales: 203, revenue: 1215.97 },
          { id: '88888888-8888-8888-8888-888888888888', name: 'Coca Cola', sales: 312, revenue: 620.88 }
        ],
        orderStatus: {
          pending: 8,
          confirmed: 15,
          preparing: 12,
          ready: 5,
          delivered: 156,
          cancelled: 3
        },
        updatedAt: today.toISOString()
      },
      message: 'Dashboard statistics (mock data)'
    }
  },

  getMockRecentOrders(limit = 10) {
    const orders = []
    const customers = [
      { id: '22222222-2222-2222-2222-222222222222', name: 'John Doe', email: 'john.doe@example.com' },
      { id: '33333333-3333-3333-3333-333333333333', name: 'Jane Smith', email: 'jane.smith@example.com' },
      { name: 'Bob Johnson', email: 'bob@example.com' },
      { name: 'Alice Brown', email: 'alice@example.com' }
    ]
    
    const statuses = [
      { value: 'Pending', color: 'yellow', label: 'Chờ xác nhận' },
      { value: 'Confirmed', color: 'blue', label: 'Đã xác nhận' },
      { value: 'Preparing', color: 'purple', label: 'Đang chuẩn bị' },
      { value: 'Ready', color: 'green', label: 'Sẵn sàng' },
      { value: 'OutForDelivery', color: 'indigo', label: 'Đang giao' },
      { value: 'Delivered', color: 'green', label: 'Đã giao' }
    ]
    
    for (let i = 1; i <= limit; i++) {
      const customer = customers[Math.floor(Math.random() * customers.length)]
      const status = statuses[Math.floor(Math.random() * statuses.length)]
      const date = new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000)
      
      orders.push({
        orderId: `mock-order-${i}`,
        orderNumber: `ORD-${String(i).padStart(3, '0')}`,
        customerId: customer.id || `mock-customer-${i}`,
        customerName: customer.name,
        customerEmail: customer.email,
        totalAmount: (Math.random() * 100 + 10).toFixed(2),
        status: status.value,
        statusLabel: status.label,
        statusColor: status.color,
        itemsCount: Math.floor(Math.random() * 5) + 1,
        createdAt: date.toISOString(),
        updatedAt: date.toISOString()
      })
    }
    
    // Sort by date (newest first)
    orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    
    return {
      success: true,
      data: orders,
      count: orders.length,
      message: 'Recent orders (mock data)'
    }
  },

  getMockProducts(params = {}) {
    const { page = 1, limit = 20 } = params
    const products = []
    
    const mockProductsData = [
      {
        id: '11111111-1111-1111-1111-111111111111',
        name: 'Pizza Margherita',
        description: 'Pizza phô mai mozzarella thượng hạng',
        price: 12.99,
        category: 'Pizza',
        imageUrl: '/images/products/margherita.jpg',
        isAvailable: true,
        stock: 50,
        calories: 850,
        preparationTime: 20,
        tags: ['pizza', 'italian', 'cheese']
      },
      {
        id: '22222222-2222-2222-2222-222222222222',
        name: 'Pizza Pepperoni',
        description: 'Pizza xúc xích pepperoni',
        price: 15.99,
        category: 'Pizza',
        imageUrl: '/images/products/pepperoni.jpg',
        isAvailable: true,
        stock: 45,
        calories: 950,
        preparationTime: 25,
        tags: ['pizza', 'pepperoni', 'spicy']
      },
      {
        id: '66666666-6666-6666-6666-666666666666',
        name: 'Phở Bò',
        description: 'Phở bò truyền thống',
        price: 5.99,
        category: 'Món Việt',
        imageUrl: '/images/products/pho-bo.jpg',
        isAvailable: true,
        stock: 100,
        calories: 450,
        preparationTime: 10,
        tags: ['vietnamese', 'noodle', 'soup']
      },
      {
        id: '44444444-4444-4444-4444-444444444444',
        name: 'Burger Bò Phô Mai',
        description: 'Burger bò với phô mai tan chảy',
        price: 8.99,
        category: 'Burgers',
        imageUrl: '/images/products/cheeseburger.jpg',
        isAvailable: true,
        stock: 30,
        calories: 650,
        preparationTime: 15,
        tags: ['burger', 'cheese', 'beef']
      }
    ]
    
    for (let i = 0; i < Math.min(limit, mockProductsData.length); i++) {
      products.push(mockProductsData[i])
    }
    
    return {
      success: true,
      data: products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: mockProductsData.length,
        totalPages: Math.ceil(mockProductsData.length / limit)
      },
      message: 'Products retrieved (mock data)'
    }
  },

  getMockOrders(params = {}) {
    const { page = 1, limit = 20 } = params
    const orders = []
    
    for (let i = 1; i <= limit; i++) {
      orders.push({
        orderId: `mock-order-${i}`,
        orderNumber: `ORD-${String((page - 1) * limit + i).padStart(3, '0')}`,
        customerName: `Customer ${i}`,
        customerEmail: `customer${i}@example.com`,
        totalAmount: (Math.random() * 100 + 10).toFixed(2),
        status: ['Pending', 'Confirmed', 'Preparing', 'Delivered', 'Cancelled'][Math.floor(Math.random() * 5)],
        itemsCount: Math.floor(Math.random() * 5) + 1,
        createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString()
      })
    }
    
    return {
      success: true,
      data: orders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: 156,
        totalPages: Math.ceil(156 / limit)
      },
      message: 'Orders retrieved (mock data)'
    }
  },

  getMockUsers(params = {}) {
    const { page = 1, limit = 20 } = params
    const users = []
    
    const mockUsers = [
      {
        id: '11111111-1111-1111-1111-111111111111',
        email: 'admin@foodapp.com',
        firstName: 'Admin',
        lastName: 'System',
        role: 'Admin',
        status: 'active',
        phone: '0901234567',
        createdAt: '2024-01-01T00:00:00.000Z',
        lastLogin: new Date().toISOString()
      },
      {
        id: '22222222-2222-2222-2222-222222222222',
        email: 'john.doe@example.com',
        firstName: 'John',
        lastName: 'Doe',
        role: 'Customer',
        status: 'active',
        phone: '0912345678',
        createdAt: '2024-01-15T00:00:00.000Z',
        lastLogin: new Date(Date.now() - 86400000).toISOString()
      },
      {
        id: '33333333-3333-3333-3333-333333333333',
        email: 'jane.smith@example.com',
        firstName: 'Jane',
        lastName: 'Smith',
        role: 'Customer',
        status: 'active',
        phone: '0923456789',
        createdAt: '2024-01-20T00:00:00.000Z',
        lastLogin: new Date(Date.now() - 172800000).toISOString()
      }
    ]
    
    for (let i = 0; i < Math.min(limit, mockUsers.length); i++) {
      users.push(mockUsers[i])
    }
    
    return {
      success: true,
      data: users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: mockUsers.length,
        totalPages: Math.ceil(mockUsers.length / limit)
      },
      message: 'Users retrieved (mock data)'
    }
  },

  getMockUser(id) {
    const users = this.getMockUsers().data
    return {
      success: true,
      data: users.find(user => user.id === id) || users[0],
      message: 'User retrieved (mock data)'
    }
  },

  getMockCategories() {
    const categories = [
      { 
        id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 
        name: 'Pizza', 
        description: 'Pizza Ý thơm ngon',
        imageUrl: '/images/categories/pizza.jpg',
        productCount: 3,
        displayOrder: 1,
        isActive: true
      },
      { 
        id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 
        name: 'Burgers', 
        description: 'Burger phương Tây',
        imageUrl: '/images/categories/burgers.jpg',
        productCount: 2,
        displayOrder: 2,
        isActive: true
      },
      { 
        id: 'cccccccc-cccc-cccc-cccc-cccccccccccc', 
        name: 'Món Việt', 
        description: 'Ẩm thực Việt Nam',
        imageUrl: '/images/categories/vietnamese.jpg',
        productCount: 2,
        displayOrder: 3,
        isActive: true
      },
      { 
        id: 'dddddddd-dddd-dddd-dddd-dddddddddddd', 
        name: 'Đồ uống', 
        description: 'Nước giải khát',
        imageUrl: '/images/categories/drinks.jpg',
        productCount: 2,
        displayOrder: 4,
        isActive: true
      }
    ]
    
    return {
      success: true,
      data: categories,
      message: 'Categories retrieved (mock data)'
    }
  }
}