import React, { useState, useEffect } from 'react'
import { 
  Users, 
  Package, 
  ShoppingCart, 
  DollarSign, 
  TrendingUp, 
  Clock,
  AlertTriangle,
  RefreshCw,
  ExternalLink
} from 'lucide-react'
import { adminService } from '../../services/admin'
import Button from '../../components/UI/Button'
import { useNavigate } from 'react-router-dom'

const Dashboard = () => {
  const [stats, setStats] = useState({})
  const [recentOrders, setRecentOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [isMockData, setIsMockData] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      setIsMockData(false)
      
      const [statsData, ordersData] = await Promise.all([
        adminService.getDashboardStats(),
        adminService.getRecentOrders(10)
      ])
      
      console.log('📊 Dashboard API responses:', { 
        statsData, 
        ordersData 
      })
      
      // 🔥 SỬA: Xử lý stats data
      if (statsData && typeof statsData === 'object') {
        // Check if it's mock data
        if (statsData.message && statsData.message.includes('mock') || 
            statsData.message && statsData.message.includes('Mock')) {
          setIsMockData(true)
        }
        
        // Extract data from response
        let statsDataToUse = statsData
        if (statsData.data) {
          statsDataToUse = statsData.data
        }
        
        console.log('📈 Setting stats data:', statsDataToUse)
        setStats(statsDataToUse)
      } else {
        console.warn('⚠️ Invalid stats data format:', statsData)
        // Fallback to empty stats
        setStats({
          overview: {
            totalOrders: 0,
            totalUsers: 0,
            totalProducts: 0,
            totalRevenue: 0
          }
        })
      }
      
      // 🔥 SỬA: Xử lý recent orders data
      let ordersDataToUse = []
      if (ordersData) {
        // Check if it's mock data
        if (ordersData.message && ordersData.message.includes('mock') || 
            ordersData.message && ordersData.message.includes('Mock')) {
          setIsMockData(true)
        }
        
        // Extract data from different response formats
        if (Array.isArray(ordersData)) {
          ordersDataToUse = ordersData
        } else if (ordersData.data && Array.isArray(ordersData.data)) {
          ordersDataToUse = ordersData.data
        } else if (ordersData.orders && Array.isArray(ordersData.orders)) {
          ordersDataToUse = ordersData.orders
        } else if (ordersData.recentOrders && Array.isArray(ordersData.recentOrders)) {
          ordersDataToUse = ordersData.recentOrders
        } else {
          console.warn('⚠️ Invalid orders data format:', ordersData)
        }
      }
      
      console.log('📦 Setting orders data:', ordersDataToUse)
      setRecentOrders(ordersDataToUse)
      
    } catch (error) {
      console.error('❌ Error loading dashboard data:', error)
      // Use fallback mock data
      setIsMockData(true)
      setStats({
        overview: {
          totalOrders: 156,
          totalUsers: 89,
          totalProducts: 45,
          totalRevenue: 8924.56,
          todayOrders: 12,
          todayRevenue: 356.78
        }
      })
      setRecentOrders([
        {
          orderId: 'mock-order-001',
          orderNumber: 'ORD-001',
          customerName: 'John Doe',
          totalAmount: 25.97,
          status: 'Delivered',
          createdAt: new Date().toISOString()
        },
        {
          orderId: 'mock-order-002',
          orderNumber: 'ORD-002',
          customerName: 'Jane Smith',
          totalAmount: 18.98,
          status: 'Preparing',
          createdAt: new Date(Date.now() - 3600000).toISOString()
        }
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleRefresh = () => {
    console.log('🔄 Refreshing dashboard data')
    loadDashboardData()
  }

  const handleViewAllOrders = () => {
    console.log('📋 Navigating to all orders page')
    navigate('/admin/orders')
  }

  const handleAddProduct = () => {
    console.log('➕ Navigating to add product page')
    navigate('/admin/products?action=add')
  }

  const handleManageUsers = () => {
    console.log('👥 Navigating to users management page')
    navigate('/admin/users')
  }

  const handleViewOrders = () => {
    console.log('🛒 Navigating to orders page')
    navigate('/admin/orders')
  }

  const handleTodayFilter = () => {
    console.log('📅 Applying today filter')
    alert('Chức năng lọc theo ngày hôm nay sẽ được thêm trong tương lai!')
  }

  const handleGenerateReport = () => {
    console.log('📊 Generating report')
    alert('Chức năng tạo báo cáo sẽ được thêm trong tương lai!')
  }

  // 🔥 SỬA: Stat cards với fallback data
  const statCards = [
    {
      title: 'Tổng doanh thu',
      value: stats.overview?.totalRevenue || stats.totalRevenue || 0,
      icon: DollarSign,
      color: 'text-green-600 bg-green-100',
      bgColor: 'hover:bg-green-50',
      format: 'currency',
      onClick: handleViewOrders
    },
    {
      title: 'Tổng đơn hàng',
      value: stats.overview?.totalOrders || stats.totalOrders || 0,
      icon: ShoppingCart,
      color: 'text-blue-600 bg-blue-100',
      bgColor: 'hover:bg-blue-50',
      format: 'number',
      onClick: handleViewAllOrders
    },
    {
      title: 'Sản phẩm',
      value: stats.overview?.totalProducts || stats.totalProducts || 0,
      icon: Package,
      color: 'text-purple-600 bg-purple-100',
      bgColor: 'hover:bg-purple-50',
      format: 'number',
      onClick: () => navigate('/admin/products')
    },
    {
      title: 'Khách hàng',
      value: stats.overview?.totalUsers || stats.totalUsers || stats.userStats?.totalUsers || 0,
      icon: Users,
      color: 'text-orange-600 bg-orange-100',
      bgColor: 'hover:bg-orange-50',
      format: 'number',
      onClick: handleManageUsers
    }
  ]

  const formatValue = (value, format) => {
    if (!value && value !== 0) return '0'
    
    if (format === 'currency') {
      return new Intl.NumberFormat('vi-VN', { 
        style: 'currency', 
        currency: 'VND' 
      }).format(value)
    }
    return value.toLocaleString('vi-VN')
  }

  // 🔥 SỬA: Safe render cho recent orders
  const renderRecentOrders = () => {
    if (!recentOrders || !Array.isArray(recentOrders) || recentOrders.length === 0) {
      return (
        <div className="text-center py-12 text-gray-500">
          <Package size={48} className="mx-auto mb-4 text-gray-300" />
          <p className="text-lg font-medium mb-2">Không có đơn hàng gần đây</p>
          <p className="text-sm">Đơn hàng mới sẽ xuất hiện ở đây</p>
        </div>
      )
    }

    return (
      <div className="space-y-3">
        {recentOrders.slice(0, 5).map((order, index) => {
          // Safe extraction với fallback values
          const orderNumber = order.orderNumber || order.id || order.orderId || `ORD-${index + 1}`
          const customerName = order.customerName || order.customer || order.customerEmail || 'Khách hàng'
          const totalAmount = order.totalAmount || order.amount || order.price || 0
          const status = order.status || 'Pending'
          const createdAt = order.createdAt || new Date().toISOString()
          
          // Format date
          const orderDate = new Date(createdAt)
          const timeAgo = Math.floor((Date.now() - orderDate.getTime()) / (1000 * 60 * 60))
          const timeText = timeAgo < 1 ? 'Vừa xong' : 
                          timeAgo < 24 ? `${timeAgo} giờ trước` : 
                          `${Math.floor(timeAgo / 24)} ngày trước`
          
          // Status color
          const statusColors = {
            'Pending': 'bg-yellow-100 text-yellow-800 border-yellow-200',
            'Confirmed': 'bg-blue-100 text-blue-800 border-blue-200',
            'Preparing': 'bg-purple-100 text-purple-800 border-purple-200',
            'Ready': 'bg-indigo-100 text-indigo-800 border-indigo-200',
            'OutForDelivery': 'bg-teal-100 text-teal-800 border-teal-200',
            'Delivered': 'bg-green-100 text-green-800 border-green-200',
            'Cancelled': 'bg-red-100 text-red-800 border-red-200'
          }
          
          const statusColor = statusColors[status] || 'bg-gray-100 text-gray-800 border-gray-200'
          
          return (
            <div 
              key={`${orderNumber}-${index}`}
              className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-all duration-200 hover:shadow-sm group"
              onClick={() => {
                if (order.orderId && !order.orderId.includes('mock')) {
                  navigate(`/admin/orders/${order.orderId}`)
                } else {
                  console.log('📄 Viewing mock order details')
                  alert(`Đây là đơn hàng mẫu:\n${orderNumber} - ${customerName}\nTổng: ${totalAmount} VND\nTrạng thái: ${status}`)
                }
              }}
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary bg-opacity-10 rounded-lg flex items-center justify-center group-hover:bg-primary group-hover:bg-opacity-20 transition-colors">
                  <ShoppingCart className="text-primary group-hover:text-primary-dark" size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-gray-900">#{orderNumber}</p>
                    <span className={`text-xs px-2 py-1 rounded-full border ${statusColor}`}>
                      {status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">{customerName}</p>
                  <p className="text-xs text-gray-500 mt-1 flex items-center">
                    <Clock size={12} className="mr-1" />
                    {timeText}
                  </p>
                </div>
              </div>
              
              <div className="text-right">
                <p className="font-semibold text-gray-900">
                  {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(totalAmount)}
                </p>
                <div className="flex items-center justify-end gap-2 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-xs text-primary">Xem chi tiết</span>
                  <ExternalLink size={12} className="text-primary" />
                </div>
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  if (loading) {
    return (
      <div className="container py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card animate-pulse">
              <div className="h-6 bg-gray-300 rounded w-1/2 mb-2"></div>
              <div className="h-8 bg-gray-300 rounded w-3/4"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="container py-8">
      {/* Header với refresh button */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold">Dashboard</h1>
            {isMockData && (
              <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded-full border border-yellow-200">
                🎭 Mock Data
              </span>
            )}
          </div>
          <p className="text-gray-600">Tổng quan về hoạt động cửa hàng</p>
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
          <Button 
            variant="outline" 
            onClick={handleTodayFilter}
          >
            <Clock size={16} className="mr-2" />
            Hôm nay
          </Button>
          <Button onClick={handleGenerateReport}>
            <TrendingUp size={16} className="mr-2" />
            Báo cáo
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, index) => {
          const IconComponent = stat.icon
          return (
            <div 
              key={index} 
              className={`card transition-all duration-200 cursor-pointer hover:shadow-lg hover:border-primary ${stat.bgColor}`}
              onClick={stat.onClick}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-2">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatValue(stat.value, stat.format)}
                  </p>
                  <p className="text-sm text-green-600 mt-1 flex items-center">
                    <TrendingUp size={14} className="mr-1" />
                    +12.5%
                  </p>
                </div>
                <div className={`p-3 rounded-full ${stat.color}`}>
                  <IconComponent size={24} />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Recent Orders */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold">Đơn hàng gần đây</h2>
                <p className="text-sm text-gray-600 mt-1">5 đơn hàng mới nhất</p>
              </div>
              <Button 
                variant="outline" 
                size="small"
                onClick={handleViewAllOrders}
                className="flex items-center gap-2"
              >
                Xem tất cả
                <ExternalLink size={14} />
              </Button>
            </div>

            {renderRecentOrders()}
          </div>
        </div>

        {/* Quick Actions & Alerts */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="card">
            <h3 className="font-bold mb-4">Thao tác nhanh</h3>
            <div className="space-y-3">
              <Button 
                className="w-full justify-start"
                onClick={handleAddProduct}
              >
                <Package size={16} className="mr-2" />
                Thêm sản phẩm
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={handleManageUsers}
              >
                <Users size={16} className="mr-2" />
                Quản lý người dùng
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={handleViewOrders}
              >
                <ShoppingCart size={16} className="mr-2" />
                Xem đơn hàng
              </Button>
            </div>
          </div>

          {/* System Alerts */}
          <div className="card">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <AlertTriangle className="text-yellow-500" size={20} />
              Thông báo hệ thống
            </h3>
            <div className="space-y-3">
              <div 
                className="flex items-start gap-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg hover:bg-yellow-100 cursor-pointer"
                onClick={() => navigate('/admin/products?filter=low-stock')}
              >
                <AlertTriangle className="text-yellow-600 mt-0.5 flex-shrink-0" size={16} />
                <div>
                  <p className="text-sm font-medium text-yellow-800">5 sản phẩm sắp hết hàng</p>
                  <p className="text-xs text-yellow-700">Cần nhập thêm hàng tồn kho</p>
                </div>
              </div>
              
              <div 
                className="flex items-start gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 cursor-pointer"
                onClick={handleViewOrders}
              >
                <Clock className="text-blue-600 mt-0.5 flex-shrink-0" size={16} />
                <div>
                  <p className="text-sm font-medium text-blue-800">3 đơn hàng đang chờ xử lý</p>
                  <p className="text-xs text-blue-700">Cần xác nhận đơn hàng</p>
                </div>
              </div>
              
              {isMockData && (
                <div 
                  className="flex items-start gap-3 p-3 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 cursor-pointer"
                  onClick={() => window.open('http://localhost:4000/health', '_blank')}
                >
                  <AlertTriangle className="text-purple-600 mt-0.5 flex-shrink-0" size={16} />
                  <div>
                    <p className="text-sm font-medium text-purple-800">Đang sử dụng dữ liệu mẫu</p>
                    <p className="text-xs text-purple-700">Khởi động backend để có dữ liệu thật</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer note khi dùng mock data */}
      {isMockData && (
        <div className="mt-8 p-4 bg-gray-50 border border-gray-200 rounded-lg">
          <div className="flex items-start gap-3">
            <AlertTriangle className="text-gray-500 mt-0.5 flex-shrink-0" size={18} />
            <div>
              <p className="text-sm font-medium text-gray-800">
                Đang sử dụng dữ liệu mẫu cho mục đích phát triển
              </p>
              <p className="text-xs text-gray-600 mt-1">
                Để có dữ liệu thực từ backend SOA, vui lòng khởi động các services:
                API Gateway, User Service, Catalog Service, Order Service.
              </p>
              <div className="flex items-center gap-4 mt-2">
                <button 
                  onClick={() => window.open('http://localhost:4000/health', '_blank')}
                  className="text-xs text-primary hover:text-primary-dark font-medium"
                >
                  Kiểm tra backend
                </button>
                <button 
                  onClick={() => console.log('Backend status check')}
                  className="text-xs text-gray-600 hover:text-gray-800 font-medium"
                >
                  Xem log chi tiết
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard