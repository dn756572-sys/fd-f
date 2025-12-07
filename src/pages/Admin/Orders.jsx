import React, { useState, useEffect } from 'react'
import { 
  Search, 
  Filter, 
  Eye, 
  Edit, 
  Truck,
  CheckCircle,
  XCircle,
  MoreVertical,
  RefreshCw,
  Package
} from 'lucide-react'
import { adminService } from '../../services/admin'
import Button from '../../components/UI/Button'
import Modal from '../../components/UI/Modal'
import toast from 'react-hot-toast'

const Orders = () => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)

  useEffect(() => {
    loadOrders()
  }, [])

  const loadOrders = async () => {
    try {
      setLoading(true)
      console.log('📋 Loading orders...')
      
      // 🔥 SỬA: Nhận response từ adminService
      const response = await adminService.getOrders()
      console.log('📋 Orders response:', response)
      
      let ordersData = []
      
      // 🔥 SỬA: Xử lý nhiều format data response
      if (response && typeof response === 'object') {
        if (response.success === false) {
          throw new Error(response.message || 'Failed to load orders')
        }
        
        // Extract data từ response
        if (response.data && Array.isArray(response.data)) {
          ordersData = response.data
        } else if (Array.isArray(response.data?.data)) {
          ordersData = response.data.data
        } else if (Array.isArray(response)) {
          ordersData = response
        } else if (response.orders && Array.isArray(response.orders)) {
          ordersData = response.orders
        } else if (response.data && typeof response.data === 'object') {
          // Kiểm tra xem có phải paginated response không
          if (Array.isArray(response.data)) {
            ordersData = response.data
          } else if (response.data.data && Array.isArray(response.data.data)) {
            ordersData = response.data.data
          }
        }
      }
      
      console.log(`📋 Extracted orders data:`, ordersData)
      
      // 🔥 SỬA: Đảm bảo ordersData là array và có đúng structure
      const processedOrders = Array.isArray(ordersData) ? ordersData.map(order => {
        // Normalize order data
        return {
          id: order.id || order.orderId || `order-${Math.random().toString(36).substr(2, 9)}`,
          orderId: order.orderId || order.id,
          orderNumber: order.orderNumber || order.orderNo || `ORD-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
          customerName: order.customerName || order.customer?.name || order.user?.name || 'Khách hàng',
          customerEmail: order.customerEmail || order.customer?.email || order.user?.email || 'no-email@example.com',
          customerPhone: order.customerPhone || order.customer?.phone || order.phone || '',
          totalAmount: order.totalAmount || order.total || order.amount || 0,
          status: order.status || 'Pending',
          items: order.items || order.orderItems || [],
          shippingAddress: order.shippingAddress || order.deliveryAddress || order.address || {},
          subtotal: order.subtotal || order.totalAmount || 0,
          tax: order.tax || 0,
          deliveryFee: order.deliveryFee || order.shippingFee || 0,
          createdAt: order.createdAt || order.orderDate || new Date().toISOString(),
          updatedAt: order.updatedAt || order.modifiedAt || new Date().toISOString(),
          notes: order.notes || order.customerNotes || ''
        }
      }) : []
      
      console.log(`📋 Loaded ${processedOrders.length} orders`)
      setOrders(processedOrders)
      toast.success(`Đã tải ${processedOrders.length} đơn hàng`)
      
    } catch (error) {
      console.error('❌ Error loading orders:', error)
      toast.error('Lỗi khi tải danh sách đơn hàng: ' + error.message)
      
      // Fallback to mock data
      const mockOrders = [
        {
          id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
          orderNumber: 'ORD-001',
          customerName: 'John Doe',
          customerEmail: 'john.doe@example.com',
          customerPhone: '0901234567',
          totalAmount: 25.97,
          status: 'Delivered',
          items: [
            { productName: 'Pizza Margherita', quantity: 1, unitPrice: 12.99, totalPrice: 12.99, imageUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=200&h=200&fit=crop&auto=format' },
            { productName: 'Coca Cola', quantity: 2, unitPrice: 1.99, totalPrice: 3.98, imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&h=200&fit=crop&auto=format' }
          ],
          shippingAddress: {
            addressLine1: '123 Đường Lê Lợi',
            addressLine2: 'Quận 1',
            city: 'Hồ Chí Minh',
            state: 'HCMC',
            zipCode: '700000'
          },
          subtotal: 25.97,
          tax: 0,
          deliveryFee: 0,
          createdAt: '2024-01-15T10:30:00.000Z'
        },
        {
          id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
          orderNumber: 'ORD-002',
          customerName: 'Jane Smith',
          customerEmail: 'jane.smith@example.com',
          customerPhone: '0912345678',
          totalAmount: 18.98,
          status: 'Preparing',
          items: [
            { productName: 'Burger Bò Phô Mai', quantity: 1, unitPrice: 8.99, totalPrice: 8.99, imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200&h=200&fit=crop&auto=format' },
            { productName: 'Trà Đào', quantity: 2, unitPrice: 2.99, totalPrice: 5.99, imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&h=200&fit=crop&auto=format' }
          ],
          shippingAddress: {
            addressLine1: '456 Nguyễn Huệ',
            city: 'Hồ Chí Minh',
            state: 'HCMC',
            zipCode: '700001'
          },
          subtotal: 18.98,
          tax: 0,
          deliveryFee: 0,
          createdAt: '2024-01-16T14:45:00.000Z'
        }
      ]
      
      setOrders(mockOrders)
      toast.info('Đang sử dụng dữ liệu mẫu')
      
    } finally {
      setLoading(false)
    }
  }

  const handleRefresh = () => {
    console.log('🔄 Refreshing orders list')
    loadOrders()
  }

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      console.log(`🔄 Updating order ${orderId} status to ${newStatus}`)
      await adminService.updateOrderStatus(orderId, newStatus, 'Cập nhật trạng thái')
      
      // Update local state
      setOrders(prev => prev.map(order => 
        (order.id === orderId || order.orderId === orderId) 
          ? { ...order, status: newStatus, updatedAt: new Date().toISOString() } 
          : order
      ))
      toast.success('Cập nhật trạng thái thành công')
    } catch (error) {
      console.error('❌ Error updating status:', error)
      toast.error('Lỗi khi cập nhật trạng thái: ' + error.message)
    }
  }

  const handleViewDetails = (order) => {
    console.log('👁️ Viewing order details:', order.orderNumber)
    setSelectedOrder(order)
    setIsDetailModalOpen(true)
  }

  const getStatusColor = (status) => {
    const colors = {
      'Pending': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'Confirmed': 'bg-blue-100 text-blue-800 border-blue-200',
      'Preparing': 'bg-orange-100 text-orange-800 border-orange-200',
      'Ready': 'bg-green-100 text-green-800 border-green-200',
      'OutForDelivery': 'bg-purple-100 text-purple-800 border-purple-200',
      'Delivered': 'bg-green-100 text-green-800 border-green-200',
      'Cancelled': 'bg-red-100 text-red-800 border-red-200'
    }
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200'
  }

  const getStatusActions = (currentStatus) => {
    const actions = {
      'Pending': ['Confirmed', 'Cancelled'],
      'Confirmed': ['Preparing', 'Cancelled'],
      'Preparing': ['Ready', 'Cancelled'],
      'Ready': ['OutForDelivery', 'Cancelled'],
      'OutForDelivery': ['Delivered'],
      'Delivered': [],
      'Cancelled': []
    }
    return actions[currentStatus] || []
  }

  const statusLabels = {
    'Pending': 'Chờ xác nhận',
    'Confirmed': 'Đã xác nhận',
    'Preparing': 'Đang chuẩn bị',
    'Ready': 'Sẵn sàng',
    'OutForDelivery': 'Đang giao hàng',
    'Delivered': 'Đã giao',
    'Cancelled': 'Đã hủy'
  }

  // 🔥 SỬA: Safe filter function
  const filteredOrders = Array.isArray(orders) ? orders.filter(order => {
    if (!order || typeof order !== 'object') return false
    
    const orderNumber = order.orderNumber || ''
    const customerName = order.customerName || ''
    const status = order.status || ''
    
    const matchesSearch = searchTerm === '' || 
      orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customerName.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === 'all' || status === statusFilter
    
    return matchesSearch && matchesStatus
  }) : []

  const statusFilters = [
    { value: 'all', label: 'Tất cả trạng thái' },
    { value: 'Pending', label: 'Chờ xác nhận' },
    { value: 'Confirmed', label: 'Đã xác nhận' },
    { value: 'Preparing', label: 'Đang chuẩn bị' },
    { value: 'Ready', label: 'Sẵn sàng' },
    { value: 'OutForDelivery', label: 'Đang giao hàng' },
    { value: 'Delivered', label: 'Đã giao' },
    { value: 'Cancelled', label: 'Đã hủy' }
  ]

  const formatPrice = (price) => {
    if (price === undefined || price === null || isNaN(price)) return '0 ₫'
    return new Intl.NumberFormat('vi-VN', { 
      style: 'currency', 
      currency: 'VND',
      minimumFractionDigits: 0
    }).format(price)
  }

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
          <h1 className="text-3xl font-bold">Quản lý đơn hàng</h1>
          <p className="text-gray-600">Theo dõi và quản lý tất cả đơn hàng</p>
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
              placeholder="Tìm kiếm theo mã đơn hàng hoặc tên khách hàng..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <Filter size={20} className="text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {statusFilters.map(filter => (
                <option key={filter.value} value={filter.value}>
                  {filter.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="card">
        {loading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center justify-between animate-pulse">
                <div className="space-y-2">
                  <div className="h-4 bg-gray-300 rounded w-32"></div>
                  <div className="h-3 bg-gray-300 rounded w-24"></div>
                </div>
                <div className="h-6 bg-gray-300 rounded w-20"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4">Mã đơn hàng</th>
                  <th className="text-left py-3 px-4">Khách hàng</th>
                  <th className="text-left py-3 px-4">Số món</th>
                  <th className="text-left py-3 px-4">Tổng tiền</th>
                  <th className="text-left py-3 px-4">Trạng thái</th>
                  <th className="text-left py-3 px-4">Ngày đặt</th>
                  <th className="text-left py-3 px-4">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.length > 0 ? (
                  filteredOrders.map(order => {
                    const orderId = order.id || order.orderId
                    const orderNumber = order.orderNumber || `ORD-${Math.floor(Math.random() * 1000)}`
                    const customerName = order.customerName || 'Khách hàng'
                    const customerPhone = order.customerPhone || ''
                    const itemsCount = Array.isArray(order.items) ? order.items.length : 0
                    const totalAmount = order.totalAmount || 0
                    const status = order.status || 'Pending'
                    const createdAt = order.createdAt || new Date().toISOString()
                    
                    return (
                      <tr key={orderId} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <p className="font-semibold text-primary">#{orderNumber}</p>
                        </td>
                        <td className="py-3 px-4">
                          <div>
                            <p className="font-medium">{customerName}</p>
                            {customerPhone && (
                              <p className="text-sm text-gray-600">{customerPhone}</p>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <p className="flex items-center gap-2">
                            <Package size={14} />
                            {itemsCount} món
                          </p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-semibold">
                            {formatPrice(totalAmount)}
                          </p>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(status)}`}>
                              {statusLabels[status] || status}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <p className="text-sm text-gray-600">
                            {formatDate(createdAt)}
                          </p>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleViewDetails(order)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Xem chi tiết"
                            >
                              <Eye size={16} />
                            </button>
                            
                            {/* Status Actions */}
                            {getStatusActions(status).length > 0 && (
                              <select
                                onChange={(e) => handleStatusUpdate(orderId, e.target.value)}
                                className="border border-gray-300 rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                              >
                                <option value="">Thay đổi...</option>
                                {getStatusActions(status).map(action => (
                                  <option key={action} value={action}>
                                    {statusLabels[action] || action}
                                  </option>
                                ))}
                              </select>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td colSpan="7" className="py-12 text-center">
                      <Truck className="text-gray-400 mx-auto mb-4" size={48} />
                      <h3 className="text-lg font-semibold mb-2">Không tìm thấy đơn hàng</h3>
                      <p className="text-gray-600 mb-4">
                        {orders.length === 0 ? 'Chưa có đơn hàng nào.' : 'Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm.'}
                      </p>
                      <Button onClick={() => {
                        setSearchTerm('')
                        setStatusFilter('all')
                      }}>
                        Đặt lại bộ lọc
                      </Button>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {filteredOrders.length > 0 && (
              <div className="px-4 py-3 text-sm text-gray-600 border-t border-gray-200">
                Hiển thị {filteredOrders.length} trong tổng số {orders.length} đơn hàng
              </div>
            )}
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      <OrderDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false)
          setSelectedOrder(null)
        }}
        order={selectedOrder}
        onStatusUpdate={handleStatusUpdate}
      />
    </div>
  )
}

const OrderDetailModal = ({ isOpen, onClose, order, onStatusUpdate }) => {
  if (!order) return null

  const getStatusColor = (status) => {
    const colors = {
      'Pending': 'bg-yellow-100 text-yellow-800',
      'Confirmed': 'bg-blue-100 text-blue-800',
      'Preparing': 'bg-orange-100 text-orange-800',
      'Ready': 'bg-green-100 text-green-800',
      'OutForDelivery': 'bg-purple-100 text-purple-800',
      'Delivered': 'bg-green-100 text-green-800',
      'Cancelled': 'bg-red-100 text-red-800'
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
  }

  const statusLabels = {
    'Pending': 'Chờ xác nhận',
    'Confirmed': 'Đã xác nhận',
    'Preparing': 'Đang chuẩn bị',
    'Ready': 'Sẵn sàng',
    'OutForDelivery': 'Đang giao hàng',
    'Delivered': 'Đã giao',
    'Cancelled': 'Đã hủy'
  }

  const formatPrice = (price) => {
    if (price === undefined || price === null || isNaN(price)) return '0 ₫'
    return new Intl.NumberFormat('vi-VN', { 
      style: 'currency', 
      currency: 'VND',
      minimumFractionDigits: 0
    }).format(price)
  }

  const formatDateTime = (dateString) => {
    if (!dateString) return 'Chưa xác định'
    try {
      return new Date(dateString).toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    } catch (error) {
      return 'Invalid date'
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Chi tiết đơn hàng #${order.orderNumber}`}
      size="xl"
    >
      <div className="space-y-6">
        {/* Order Info */}
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-bold mb-3">Thông tin khách hàng</h3>
            <div className="space-y-2 text-sm">
              <p><strong>Họ tên:</strong> {order.customerName || 'Không có'}</p>
              <p><strong>Email:</strong> {order.customerEmail || 'Không có'}</p>
              <p><strong>Điện thoại:</strong> {order.customerPhone || 'Không có'}</p>
            </div>
          </div>

          <div>
            <h3 className="font-bold mb-3">Trạng thái đơn hàng</h3>
            <div className="space-y-3">
              <span className={`px-3 py-2 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                {statusLabels[order.status] || order.status}
              </span>
              <p className="text-sm text-gray-600">
                Đặt lúc: {formatDateTime(order.createdAt)}
              </p>
            </div>
          </div>
        </div>

        {/* Delivery Address */}
        <div>
          <h3 className="font-bold mb-3">Địa chỉ giao hàng</h3>
          <div className="bg-gray-50 rounded-lg p-4">
            {order.shippingAddress && order.shippingAddress.addressLine1 ? (
              <>
                <p className="font-medium">{order.shippingAddress.addressLine1}</p>
                {order.shippingAddress.addressLine2 && (
                  <p className="text-gray-600">{order.shippingAddress.addressLine2}</p>
                )}
                <p className="text-gray-600">
                  {[order.shippingAddress.city, order.shippingAddress.state, order.shippingAddress.zipCode]
                    .filter(Boolean).join(', ')}
                </p>
              </>
            ) : (
              <p className="text-gray-500">Không có thông tin địa chỉ</p>
            )}
          </div>
        </div>

        {/* Order Items */}
        <div>
          <h3 className="font-bold mb-3">Chi tiết đơn hàng</h3>
          <div className="space-y-3">
            {Array.isArray(order.items) && order.items.length > 0 ? (
              order.items.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div className="flex items-center gap-3">
                    <img 
                      src={item.imageUrl || 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=200&h=200&fit=crop&auto=format'} 
                      alt={item.productName}
                      className="w-12 h-12 object-cover rounded"
                      onError={(e) => {
                        e.target.src = 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=200&h=200&fit=crop&auto=format'
                      }}
                    />
                    <div>
                      <p className="font-medium">{item.productName || 'Sản phẩm'}</p>
                      <p className="text-sm text-gray-600">Số lượng: {item.quantity || 1}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">
                      {formatPrice(item.unitPrice || item.price || 0)}
                    </p>
                    <p className="text-lg font-bold">
                      {formatPrice(item.totalPrice || (item.unitPrice || 0) * (item.quantity || 1))}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-gray-500 py-4">Không có sản phẩm trong đơn hàng</p>
            )}
          </div>
        </div>

        {/* Order Summary */}
        <div className="border-t pt-4">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Tạm tính:</span>
              <span>{formatPrice(order.subtotal || order.totalAmount || 0)}</span>
            </div>
            <div className="flex justify-between">
              <span>Phí vận chuyển:</span>
              <span className="text-green-600">
                {order.deliveryFee === 0 ? 'Miễn phí' : formatPrice(order.deliveryFee)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Thuế (VAT):</span>
              <span>{formatPrice(order.tax || 0)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold border-t pt-2">
              <span>Tổng cộng:</span>
              <span className="text-primary">
                {formatPrice(order.totalAmount || 0)}
              </span>
            </div>
          </div>
        </div>

        {/* Customer Notes */}
        {order.notes && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h4 className="font-bold mb-2 text-yellow-800">Ghi chú của khách hàng</h4>
            <p className="text-sm text-yellow-700">{order.notes}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <Button
            onClick={onClose}
            variant="outline"
            className="flex-1"
          >
            Đóng
          </Button>
          <Button className="flex-1">
            In hóa đơn
          </Button>
        </div>
      </div>
    </Modal>
  )
}

export default Orders