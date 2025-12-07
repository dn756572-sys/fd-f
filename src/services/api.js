import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000'

console.log('🔧 API Base URL configured:', API_BASE_URL)

// Tạo adapter để xử lý mock requests
const createMockAdapter = () => {
  const mockAdapter = (config) => {
    return new Promise((resolve, reject) => {
      console.log(`🎭 Mock Adapter handling: ${config.method?.toUpperCase()} ${config.url}`)
      
      // Xử lý mock data dựa trên URL và method
      setTimeout(() => {
        const mockResponse = getMockResponseForRequest(config)
        if (mockResponse) {
          resolve({
            data: mockResponse.data,
            status: mockResponse.status,
            statusText: mockResponse.statusText,
            headers: {},
            config,
            request: {}
          })
        } else {
          reject(new Error(`No mock data configured for: ${config.url}`))
        }
      }, 300) // Thêm delay nhỏ để giống request thật
    })
  }
  
  return mockAdapter
}

// Tạo instance axios với default adapter
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
  withCredentials: false
})

// Helper function to get user info from localStorage
const getUserInfoFromStorage = () => {
  try {
    const userStr = localStorage.getItem('user')
    if (userStr) {
      const user = JSON.parse(userStr)
      return {
        id: user.id || user.userId || user._id || '11111111-1111-1111-1111-111111111111',
        email: user.email || 'admin@foodapp.com',
        role: user.role || 'Admin',
        roles: user.roles || ['Admin']
      }
    }
  } catch (error) {
    console.error('Error parsing user from localStorage:', error)
  }
  
  // Default admin user for development
  return {
    id: '11111111-1111-1111-1111-111111111111',
    email: 'admin@foodapp.com',
    role: 'Admin',
    roles: ['Admin']
  }
}

// 🔥 SỬA TRIỆT ĐỂ: Hàm xác định request nào cần mock
const shouldUseMock = (url) => {
  // 🔥 QUAN TRỌNG: Kiểm tra xem URL có phải là admin route không
  // Admin routes cần mock vì backend không hỗ trợ
  const mockRoutes = [
    '/admin/dashboard',
    '/admin/orders',
    '/admin/users',
    '/admin/products',
    '/admin/categories',
    '/api/admin',
    '/catalog/admin',
    '/orders/admin'
  ]
  
  for (const route of mockRoutes) {
    if (url.includes(route)) {
      console.log(`🎯 Route requires mock: ${url} (matches: ${route})`)
      return true
    }
  }
  
  // Các route không có trong backend cũng cần mock
  if (url.includes('/admin/')) {
    console.log(`🎯 Admin route requires mock: ${url}`)
    return true
  }
  
  return false
}

// 🔥 THÊM: Hàm để xác định URL thực tế cần gọi
const getActualUrl = (url) => {
  console.log(`🔄 Getting actual URL for: ${url}`)
  
  const routeMap = {
    // ============= PUBLIC ROUTES =============
    // Catalog Service
    '/catalog/products': '/api/catalog/products',
    '/catalog/categories': '/api/catalog/categories',
    '/catalog/products/': '/api/catalog/products/',
    
    // Order Service
    '/orders': '/api/orders/orders',
    '/orders/': '/api/orders/orders/',
    
    // User Service  
    '/users/profile': '/api/users/profile',
    '/users/auth': '/api/users/auth',
    '/users/register': '/api/users/register',
    '/users/login': '/api/users/login',
    
    // Health Check
    '/health': '/health',
    '/api/health': '/health',
    
    // 🔥 THÊM: Map admin routes để debug
    '/admin/dashboard/stats': '/api/admin/dashboard/stats',
    '/admin/orders/recent': '/api/orders/admin/orders/recent'
  }
  
  // Check for exact match
  const mappedRoute = routeMap[url]
  if (mappedRoute) {
    console.log(`✅ Route mapping: ${url} -> ${mappedRoute}`)
    return mappedRoute
  }
  
  // Check for prefix match
  for (const [frontendRoute, backendRoute] of Object.entries(routeMap)) {
    const cleanFrontendRoute = frontendRoute.replace(/\/$/, '')
    if (url.startsWith(cleanFrontendRoute)) {
      const mappedUrl = url.replace(cleanFrontendRoute, backendRoute.replace(/\/$/, ''))
      console.log(`✅ Route mapping by prefix: ${url} -> ${mappedUrl}`)
      return mappedUrl
    }
  }
  
  // For routes starting with /api/, keep as is
  if (url.startsWith('/api/')) {
    console.log(`🔄 API route kept: ${url}`)
    return url
  }
  
  // For other routes, return as is
  console.log(`🔄 Route unchanged: ${url}`)
  return url
}

// Function để thêm admin headers
const addAdminHeaders = (config) => {
  const user = getUserInfoFromStorage()
  
  // Add headers cho API Gateway authentication
  config.headers['X-User-Id'] = user.id
  config.headers['X-User-Role'] = user.role
  config.headers['X-User-Email'] = user.email
  
  // Add Authorization header
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  } else {
    config.headers.Authorization = 'Bearer mock-admin-token-dev'
  }
  
  return config
}

// 🔥 SỬA TRIỆT ĐỂ: Request interceptor - QUYẾT ĐỊNH SỬ DỤNG MOCK HAY REAL REQUEST
api.interceptors.request.use(
  (config) => {
    const originalUrl = config.url || ''
    console.log(`📨 Request Interceptor: ${config.method?.toUpperCase()} ${originalUrl}`)
    
    // Kiểm tra xem có cần dùng mock không
    const useMock = shouldUseMock(originalUrl)
    
    if (useMock) {
      console.log(`🎭 Using MOCK adapter for: ${originalUrl}`)
      // Thay thế adapter bằng mock adapter
      config.adapter = createMockAdapter()
      // Lưu thông tin để response interceptor biết đây là mock response
      config._isMockRequest = true
      config._originalRequestUrl = originalUrl
    } else {
      console.log(`🌐 Using REAL API for: ${originalUrl}`)
      // Sử dụng real URL
      config.url = getActualUrl(originalUrl)
      
      // Check if it's an admin route
      const isAdminRoute = config.url?.includes('/admin/') || 
                         config.url?.includes('/api/admin')
      
      if (isAdminRoute) {
        console.log('🛡️ Real admin route detected:', config.url)
        config = addAdminHeaders(config)
      }
      
      // Add regular auth token
      const token = localStorage.getItem('token')
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
    }
    
    // Save original URL for debugging
    config._originalUrl = originalUrl
    
    console.log(`🚀 Final Request: ${config.method?.toUpperCase()} ${config.baseURL}${config.url || originalUrl} ${useMock ? '(MOCK)' : '(REAL)'}`)
    
    return config
  },
  (error) => {
    console.error('❌ API Request Error:', error)
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  (response) => {
    const isMock = response.config?._isMockRequest
    console.log(`✅ ${isMock ? '🎭 MOCK' : '🌐 REAL'} Response: ${response.status} ${response.config?._originalUrl}`)
    
    if (isMock) {
      // Thêm flag để biết đây là mock data
      response.data._isMockData = true
      response.data._mockMessage = 'Development mock data'
    }
    
    return response
  },
  (error) => {
    const originalUrl = error.config?._originalUrl || error.config?.url
    const isMock = error.config?._isMockRequest
    const status = error.response?.status
    
    if (isMock) {
      console.error(`❌ MOCK Request Error for: ${originalUrl}`, error.message)
      // Nếu mock adapter bị lỗi, trả về fallback mock data
      const fallbackResponse = getFallbackMockResponse(originalUrl, error.config)
      if (fallbackResponse) {
        console.log('🔄 Using fallback mock data')
        return Promise.resolve(fallbackResponse)
      }
    } else {
      console.error('❌ REAL API Error:', {
        url: originalUrl,
        status: status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        message: error.message
      })
      
      // Xử lý lỗi 404 - Route không tồn tại
      if (status === 404) {
        console.error(`
🔍 ROUTE NOT FOUND: ${originalUrl}

Backend SOA chỉ hỗ trợ các routes:
- /health (API Gateway health check) ✓
- /api/users/* (User service)
- /api/catalog/* (Catalog service)  
- /api/orders/* (Order service)

GIẢI PHÁP:
1. Sử dụng mock data cho development
2. Khởi động các services để có đầy đủ routes
3. Kiểm tra với Postman: http://localhost:4000/health
`)
        
        // Nếu là admin route bị 404, chuyển sang mock
        if (originalUrl?.includes('/admin/')) {
          console.log('🔄 Admin route 404, switching to mock data')
          const mockResponse = getMockResponseForUrl(originalUrl, error.config)
          if (mockResponse) {
            return Promise.resolve(mockResponse)
          }
        }
      }
    }
    
    // Handle other errors
    if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
      console.error('⏰ Request timeout - Backend services may be down')
      return Promise.reject(new Error('Kết nối đến server quá lâu. Vui lòng thử lại.'))
    }
    
    if (error.code === 'ERR_NETWORK') {
      console.error('🌐 Network error - API Gateway may not be running')
      return Promise.reject(new Error('Không thể kết nối đến server.'))
    }
    
    // Default error
    const message = error.response?.data?.message || 
                   error.response?.data?.error?.message || 
                   error.message || 
                   'Có lỗi xảy ra'
    
    return Promise.reject(new Error(message))
  }
)

// 🔥 SỬA: Hàm tạo mock response dựa trên request config
const getMockResponseForRequest = (config) => {
  const url = config.url || ''
  const method = config.method?.toUpperCase() || 'GET'
  const params = config.params || {}
  
  console.log(`🎭 Generating mock response for: ${method} ${url}`, params)
  
  // Dashboard stats
  if (url.includes('/admin/dashboard/stats') || url.includes('/admin/dashboard')) {
    return {
      data: {
        success: true,
        data: getMockDashboardStats(),
        message: 'Mock dashboard data for development',
        _isMockData: true,
        _mockSource: 'request-interceptor'
      },
      status: 200,
      statusText: 'OK'
    }
  }
  
  // Recent orders
  if (url.includes('/admin/orders/recent') || url.includes('/orders/recent')) {
    const limit = params.limit || 10
    return {
      data: {
        success: true,
        data: getMockRecentOrders(limit),
        message: 'Mock recent orders for development',
        _isMockData: true,
        _mockSource: 'request-interceptor'
      },
      status: 200,
      statusText: 'OK'
    }
  }
  
  // Admin products
  if (url.includes('/admin/products') || url.includes('/catalog/admin/products')) {
    return {
      data: {
        success: true,
        data: getMockProducts(params),
        message: 'Mock products for development',
        _isMockData: true,
        _mockSource: 'request-interceptor'
      },
      status: 200,
      statusText: 'OK'
    }
  }
  
  // Admin orders
  if (url.includes('/admin/orders') && method === 'GET') {
    return {
      data: {
        success: true,
        data: getMockOrders(params),
        message: 'Mock orders for development',
        _isMockData: true,
        _mockSource: 'request-interceptor'
      },
      status: 200,
      statusText: 'OK'
    }
  }
  
  // Admin users
  if (url.includes('/admin/users')) {
    return {
      data: {
        success: true,
        data: getMockUsers(params),
        message: 'Mock users for development',
        _isMockData: true,
        _mockSource: 'request-interceptor'
      },
      status: 200,
      statusText: 'OK'
    }
  }
  
  // Categories
  if (url.includes('/admin/categories')) {
    return {
      data: {
        success: true,
        data: getMockCategories(),
        message: 'Mock categories for development',
        _isMockData: true,
        _mockSource: 'request-interceptor'
      },
      status: 200,
      statusText: 'OK'
    }
  }
  
  // Default fallback
  return {
    data: {
      success: false,
      message: `No mock data configured for: ${url}`,
      _isMockData: true,
      _mockSource: 'fallback'
    },
    status: 404,
    statusText: 'Mock Not Configured'
  }
}

// Hàm fallback khi mock adapter bị lỗi
const getFallbackMockResponse = (url, config) => {
  console.log(`🔄 Getting fallback mock for: ${url}`)
  const response = getMockResponseForUrl(url, config)
  if (response) {
    response.data._isFallbackMock = true
    return response
  }
  return null
}

// Helper function cho mock response theo URL
const getMockResponseForUrl = (url, config) => {
  const mockResponse = getMockResponseForRequest({ ...config, url })
  if (mockResponse.status !== 404) {
    return {
      data: mockResponse.data,
      status: mockResponse.status,
      statusText: mockResponse.statusText,
      config,
      headers: {},
      request: {}
    }
  }
  return null
}

// Mock data functions
const getMockDashboardStats = () => {
  const today = new Date()
  
  return {
    overview: {
      totalOrders: 156,
      totalUsers: 89,
      totalProducts: 45,
      totalRevenue: 8924.56,
      todayOrders: 12,
      todayRevenue: 356.78
    },
    recentOrders: [
      {
        id: 'ORD-001',
        customer: 'John Doe',
        amount: 25.97,
        status: 'Delivered',
        date: new Date().toISOString()
      },
      {
        id: 'ORD-002',
        customer: 'Jane Smith',
        amount: 18.98,
        status: 'Preparing',
        date: new Date(Date.now() - 3600000).toISOString()
      }
    ],
    popularProducts: [
      { id: '11111111-1111-1111-1111-111111111111', name: 'Pizza Margherita', sales: 156 },
      { id: '44444444-4444-4444-4444-444444444444', name: 'Burger Bò Phô Mai', sales: 89 },
      { id: '66666666-6666-6666-6666-666666666666', name: 'Phở Bò', sales: 203 }
    ],
    userGrowth: 12.5,
    revenueTrend: 15.2,
    updatedAt: today.toISOString()
  }
}

const getMockRecentOrders = (limit = 10) => {
  const orders = []
  const statuses = ['Pending', 'Confirmed', 'Preparing', 'Ready', 'OutForDelivery', 'Delivered']
  
  for (let i = 1; i <= limit; i++) {
    const orderId = `aaaaaaaa-${String(i).padStart(4, '0')}-bbbb-cccc-ddddeeeeffff`
    const date = new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000)
    
    orders.push({
      orderId: orderId,
      orderNumber: `ORD-${String(i).padStart(3, '0')}`,
      customerName: `Customer ${i}`,
      customerEmail: `customer${i}@example.com`,
      totalAmount: (Math.random() * 100 + 10).toFixed(2),
      status: statuses[Math.floor(Math.random() * statuses.length)],
      itemsCount: Math.floor(Math.random() * 5) + 1,
      createdAt: date.toISOString(),
      updatedAt: date.toISOString()
    })
  }
  
  // Sort by date (newest first)
  orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  
  return orders
}

const getMockProducts = (params = {}) => {
  const { page = 1, limit = 20 } = params
  const products = []
  
  const baseProducts = [
    {
      productId: '11111111-1111-1111-1111-111111111111',
      productName: 'Pizza Margherita',
      description: 'Pizza phô mai mozzarella thượng hạng',
      price: 12.99,
      imageUrl: '/images/products/margherita.jpg',
      isAvailable: true,
      stock: 50,
      categoryId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      categoryName: 'Pizza',
      createdAt: '2024-01-01T00:00:00.000Z'
    },
    {
      productId: '22222222-2222-2222-2222-222222222222',
      productName: 'Pizza Pepperoni',
      description: 'Pizza xúc xích pepperoni',
      price: 15.99,
      imageUrl: '/images/products/pepperoni.jpg',
      isAvailable: true,
      stock: 45,
      categoryId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      categoryName: 'Pizza',
      createdAt: '2024-01-02T00:00:00.000Z'
    }
  ]
  
  for (let i = 0; i < Math.min(limit, baseProducts.length); i++) {
    products.push(baseProducts[i])
  }
  
  return {
    data: products,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total: baseProducts.length,
      totalPages: Math.ceil(baseProducts.length / limit)
    }
  }
}

const getMockOrders = (params = {}) => {
  const { page = 1, limit = 20 } = params
  
  return {
    data: getMockRecentOrders(limit),
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total: 156,
      totalPages: Math.ceil(156 / limit)
    }
  }
}

const getMockUsers = (params = {}) => {
  const { page = 1, limit = 20 } = params
  
  const users = [
    {
      id: '11111111-1111-1111-1111-111111111111',
      email: 'admin@foodapp.com',
      firstName: 'Admin',
      lastName: 'System',
      role: 'Admin',
      status: 'active',
      phone: '0901234567',
      createdAt: '2024-01-01T00:00:00.000Z'
    },
    {
      id: '22222222-2222-2222-2222-222222222222',
      email: 'john.doe@example.com',
      firstName: 'John',
      lastName: 'Doe',
      role: 'Customer',
      status: 'active',
      phone: '0912345678',
      createdAt: '2024-01-15T00:00:00.000Z'
    }
  ]
  
  return {
    data: users,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total: users.length,
      totalPages: Math.ceil(users.length / limit)
    }
  }
}

const getMockCategories = () => {
  return [
    { 
      id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 
      name: 'Pizza', 
      description: 'Pizza Ý thơm ngon',
      imageUrl: '/images/categories/pizza.jpg',
      productCount: 3
    },
    { 
      id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 
      name: 'Burgers', 
      description: 'Burger phương Tây',
      imageUrl: '/images/categories/burgers.jpg',
      productCount: 2
    }
  ]
}

// Service-specific API clients
export const catalogApi = {
  getProducts: (params) => api.get('/catalog/products', { params }),
  getProduct: (id) => api.get(`/catalog/products/${id}`),
  getCategories: () => api.get('/catalog/categories'),
  // Admin routes - sẽ sử dụng mock data
  getAdminProducts: (params) => api.get('/catalog/admin/products', { params }),
  createProduct: (data) => api.post('/catalog/admin/products', data),
  updateProduct: (id, data) => api.put(`/catalog/admin/products/${id}`, data),
  deleteProduct: (id) => api.delete(`/catalog/admin/products/${id}`)
}

export const orderApi = {
  getOrders: (params) => api.get('/orders', { params }),
  getOrder: (id) => api.get(`/orders/${id}`),
  createOrder: (data) => api.post('/orders', data),
  // Admin routes - sẽ sử dụng mock data
  getAdminOrders: (params) => api.get('/admin/orders', { params }),
  getRecentOrders: (limit = 10) => api.get('/admin/orders/recent', { params: { limit } }),
  updateOrderStatus: (id, data) => api.put(`/admin/orders/${id}/status`, data)
}

export const userApi = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  // Admin routes - sẽ sử dụng mock data
  getAdminUsers: (params) => api.get('/admin/users', { params }),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data)
}

// Main API client
export const apiClient = {
  // Basic HTTP methods
  get: (url, config) => api.get(url, config),
  post: (url, data, config) => api.post(url, data, config),
  put: (url, data, config) => api.put(url, data, config),
  delete: (url, config) => api.delete(url, config),
  
  // Service-specific APIs
  catalog: catalogApi,
  order: orderApi,
  user: userApi,
  
  // Admin methods - sẽ tự động sử dụng mock data
  admin: {
    getDashboardStats: () => api.get('/admin/dashboard/stats'),
    getRecentOrders: (limit) => api.get('/admin/orders/recent', { params: { limit } }),
    
    // Products
    getProducts: (params) => api.get('/admin/products', { params }),
    createProduct: (data) => api.post('/admin/products', data),
    updateProduct: (id, data) => api.put(`/admin/products/${id}`, data),
    deleteProduct: (id) => api.delete(`/admin/products/${id}`),
    
    // Orders
    getOrders: (params) => api.get('/admin/orders', { params }),
    updateOrderStatus: (id, status, notes) => api.put(`/admin/orders/${id}/status`, { status, notes }),
    
    // Users
    getUsers: (params) => api.get('/admin/users', { params }),
    updateUser: (id, data) => api.put(`/admin/users/${id}`, data)
  }
}

// 🔥 THÊM: Function debug để kiểm tra mock/real status
export const debugApiStatus = () => {
  console.log('🔍 API Debug Status:')
  console.log('- Base URL:', API_BASE_URL)
  console.log('- Mock routes sẽ được xử lý bằng mock adapter')
  console.log('- Real routes sẽ gọi đến backend thực')
  console.log('- Admin routes tự động sử dụng mock data')
}

export default api