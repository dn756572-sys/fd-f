import React, { useState, useEffect } from 'react'
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Package
} from 'lucide-react'
import { apiClient } from '../../services/api'
import { adminService } from '../../services/admin' // 🔥 THÊM: Import adminService
import Button from '../../components/UI/Button'
import Modal from '../../components/UI/Modal'
import toast from 'react-hot-toast'

const Products = () => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)

  useEffect(() => {
    loadProducts()
  }, [])

  const loadProducts = async () => {
    try {
      console.log('📦 Loading products...')
      
      // 🔥 SỬA: Sử dụng adminService thay vì apiClient trực tiếp
      const response = await adminService.getProducts()
      console.log('📦 Products response:', response)
      
      let productsData = []
      
      if (response && typeof response === 'object') {
        if (response.success === false) {
          throw new Error(response.message || 'Failed to load products')
        }
        
        // Extract data từ response
        if (response.data && Array.isArray(response.data)) {
          productsData = response.data
        } else if (Array.isArray(response.data?.data)) {
          productsData = response.data.data
        } else if (Array.isArray(response)) {
          productsData = response
        } else if (response.products && Array.isArray(response.products)) {
          productsData = response.products
        } else if (response.data && typeof response.data === 'object') {
          // Kiểm tra xem có phải paginated response không
          if (Array.isArray(response.data)) {
            productsData = response.data
          } else if (response.data.data && Array.isArray(response.data.data)) {
            productsData = response.data.data
          }
        }
      }
      
      console.log(`📦 Extracted products data:`, productsData)
      
      // 🔥 FIX: Xử lý image URLs để sử dụng placeholder images
      const processedProducts = productsData.map(product => {
        const imageUrl = product.imageUrl || ''
        
        // Nếu imageUrl trống hoặc không hợp lệ, sử dụng placeholder
        let validImageUrl = imageUrl
        
        if (!imageUrl || imageUrl === '' || imageUrl.includes('/images/')) {
          // Tạo placeholder image dựa trên category hoặc random
          const categoryId = product.categoryId || product.category?.id || ''
          const productName = (product.productName || product.name || '').toLowerCase()
          
          // Placeholder images từ Unsplash
          const placeholders = {
            pizza: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=300&fit=crop&auto=format',
            burger: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop&auto=format',
            vietnamese: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400&h=300&fit=crop&auto=format',
            drink: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop&auto=format',
            default: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=300&fit=crop&auto=format'
          }
          
          // Xác định category
          if (categoryId.includes('aaaa') || productName.includes('pizza')) {
            validImageUrl = placeholders.pizza
          } else if (categoryId.includes('bbbb') || productName.includes('burger')) {
            validImageUrl = placeholders.burger
          } else if (categoryId.includes('cccc') || productName.includes('phở') || productName.includes('bánh')) {
            validImageUrl = placeholders.vietnamese
          } else if (categoryId.includes('dddd') || productName.includes('nước') || productName.includes('trà')) {
            validImageUrl = placeholders.drink
          } else {
            validImageUrl = placeholders.default
          }
        }
        
        // Đảm bảo product có đầy đủ properties
        return {
          id: product.id || product.productId || `product-${Math.random().toString(36).substr(2, 9)}`,
          productId: product.productId || product.id,
          name: product.productName || product.name || 'Không tên',
          description: product.description || 'Không có mô tả',
          price: product.price || 0,
          imageUrl: validImageUrl,
          categoryId: product.categoryId || product.category?.id || '',
          stock: product.quantity || product.stock || 0,
          isAvailable: product.isAvailable !== false,
          category: product.category || { name: 'Không xác định' }
        }
      })
      
      console.log(`📦 Loaded ${processedProducts.length} products`)
      setProducts(processedProducts)
      toast.success(`Đã tải ${processedProducts.length} sản phẩm`)
    } catch (error) {
      console.error('❌ Error loading products:', error)
      toast.error('Lỗi khi tải danh sách sản phẩm: ' + error.message)
      
      // Fallback to mock data
      const mockProducts = [
        {
          id: '11111111-1111-1111-1111-111111111111',
          productId: '11111111-1111-1111-1111-111111111111',
          name: 'Pizza Margherita',
          description: 'Pizza phô mai mozzarella thượng hạng',
          price: 12.99,
          imageUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=300&fit=crop&auto=format',
          categoryId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
          stock: 50,
          isAvailable: true
        },
        {
          id: '22222222-2222-2222-2222-222222222222',
          productId: '22222222-2222-2222-2222-222222222222',
          name: 'Pizza Pepperoni',
          description: 'Pizza xúc xích pepperoni',
          price: 15.99,
          imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop&auto=format',
          categoryId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
          stock: 45,
          isAvailable: true
        }
      ]
      
      setProducts(mockProducts)
      toast.info('Đang sử dụng dữ liệu mẫu')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (productId) => {
    if (!window.confirm('Bạn có chắc muốn xóa sản phẩm này?')) return

    try {
      console.log(`🗑️ Deleting product: ${productId}`)
      
      // 🔥 SỬA: Sử dụng adminService.deleteProduct
      await adminService.deleteProduct(productId)
      
      // Update local state
      setProducts(prev => prev.filter(p => p.id !== productId && p.productId !== productId))
      toast.success('Xóa sản phẩm thành công')
    } catch (error) {
      console.error('❌ Error deleting product:', error)
      toast.error('Lỗi khi xóa sản phẩm: ' + error.message)
      
      // Fallback: Remove from local state even if API fails
      setProducts(prev => prev.filter(p => p.id !== productId && p.productId !== productId))
      toast.info('Đã xóa khỏi danh sách cục bộ')
    }
  }

  const handleEdit = (product) => {
    console.log('✏️ Editing product:', product)
    setEditingProduct(product)
    setIsModalOpen(true)
  }

  const handleSubmit = async (formData) => {
    try {
      console.log('💾 Submitting product:', formData)
      
      if (editingProduct) {
        const productId = editingProduct.productId || editingProduct.id
        console.log(`📝 Updating product ${productId}`)
        
        // 🔥 SỬA: Sử dụng adminService.updateProduct
        await adminService.updateProduct(productId, formData)
        toast.success('Cập nhật sản phẩm thành công')
      } else {
        console.log(`➕ Creating new product`)
        
        // 🔥 SỬA: Sử dụng adminService.createProduct
        await adminService.createProduct(formData)
        toast.success('Thêm sản phẩm thành công')
      }
      
      setIsModalOpen(false)
      setEditingProduct(null)
      loadProducts() // Reload products
    } catch (error) {
      console.error('❌ Error saving product:', error)
      toast.error('Lỗi khi lưu sản phẩm: ' + error.message)
    }
  }

  const filteredProducts = Array.isArray(products) ? products.filter(product => {
    if (!product || typeof product !== 'object') return false
    
    const productName = product.name || ''
    const description = product.description || ''
    const categoryId = product.categoryId || ''
    
    const matchesSearch = searchTerm === '' || 
      productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      description.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesCategory = selectedCategory === 'all' || 
      categoryId === selectedCategory
    
    return matchesSearch && matchesCategory
  }) : []

  const categories = [
    { id: 'all', name: 'Tất cả danh mục' },
    { id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', name: 'Pizza' },
    { id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', name: 'Burgers' },
    { id: 'cccccccc-cccc-cccc-cccc-cccccccccccc', name: 'Món Việt' },
    { id: 'dddddddd-dddd-dddd-dddd-dddddddddddd', name: 'Đồ uống' }
  ]

  const getCategoryName = (categoryId) => {
    if (!categoryId) return 'Không xác định'
    const category = categories.find(cat => cat.id === categoryId)
    return category ? category.name : 'Không xác định'
  }

  const formatPrice = (price) => {
    if (price === undefined || price === null || isNaN(price)) return '0 ₫'
    return new Intl.NumberFormat('vi-VN', { 
      style: 'currency', 
      currency: 'VND',
      minimumFractionDigits: 0
    }).format(price)
  }

  // 🔥 FIX: Improved image error handler
  const handleImageError = (e, productName = '') => {
    console.log('🖼️ Image load error for:', productName)
    
    // Remove onerror to prevent infinite loop
    e.target.onerror = null
    
    // Set placeholder based on product name
    const productNameLower = productName.toLowerCase()
    
    if (productNameLower.includes('pizza')) {
      e.target.src = 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=200&h=200&fit=crop&auto=format'
    } else if (productNameLower.includes('burger')) {
      e.target.src = 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200&h=200&fit=crop&auto=format'
    } else if (productNameLower.includes('phở') || productNameLower.includes('bánh')) {
      e.target.src = 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=200&h=200&fit=crop&auto=format'
    } else if (productNameLower.includes('nước') || productNameLower.includes('trà')) {
      e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&h=200&fit=crop&auto=format'
    } else {
      // Default food placeholder
      e.target.src = 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=200&h=200&fit=crop&auto=format'
    }
    
    // Add error styling
    e.target.classList.add('border', 'border-gray-300')
  }

  return (
    <div className="container py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-bold">Quản lý sản phẩm</h1>
          <p className="text-gray-600">Quản lý danh sách sản phẩm và tồn kho</p>
        </div>
        <Button onClick={() => {
          setEditingProduct(null)
          setIsModalOpen(true)
        }}>
          <Plus size={16} className="mr-2" />
          Thêm sản phẩm
        </Button>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Tìm kiếm sản phẩm..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-2">
            <Filter size={20} className="text-gray-400" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="card">
        {loading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-4 animate-pulse">
                <div className="w-16 h-16 bg-gray-300 rounded"></div>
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
                  <th className="text-left py-3 px-4">Sản phẩm</th>
                  <th className="text-left py-3 px-4">Danh mục</th>
                  <th className="text-left py-3 px-4">Giá</th>
                  <th className="text-left py-3 px-4">Tồn kho</th>
                  <th className="text-left py-3 px-4">Trạng thái</th>
                  <th className="text-left py-3 px-4">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.length > 0 ? (
                  filteredProducts.map(product => {
                    const productName = product.name || 'Không tên'
                    const imageUrl = product.imageUrl || ''
                    const categoryId = product.categoryId || ''
                    const categoryName = getCategoryName(categoryId)
                    const price = product.price || 0
                    const stock = product.stock || 0
                    const isAvailable = product.isAvailable !== false
                    const productId = product.productId || product.id
                    
                    return (
                      <tr key={productId} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <img 
                              src={imageUrl} 
                              alt={productName}
                              className="w-12 h-12 object-cover rounded-lg bg-gray-100"
                              onError={(e) => handleImageError(e, productName)}
                              loading="lazy"
                            />
                            <div>
                              <p className="font-semibold">{productName}</p>
                              <p className="text-sm text-gray-600 line-clamp-1">
                                {product.description || 'Không có mô tả'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                            {categoryName}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-semibold">
                            {formatPrice(price)}
                          </p>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${
                              stock > 10 ? 'bg-green-500' : 
                              stock > 0 ? 'bg-yellow-500' : 'bg-red-500'
                            }`}></span>
                            <span>{stock}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            isAvailable 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {isAvailable ? 'Đang bán' : 'Ngừng bán'}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleEdit(product)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Chỉnh sửa"
                            >
                              <Edit size={16} />
                            </button>
                            <button
                              onClick={() => handleDelete(productId)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Xóa"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td colSpan="6" className="py-12 text-center">
                      <Package className="text-gray-400 mx-auto mb-4" size={48} />
                      <h3 className="text-lg font-semibold mb-2">Không tìm thấy sản phẩm</h3>
                      <p className="text-gray-600 mb-4">
                        {products.length === 0 ? 'Chưa có sản phẩm nào.' : 'Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm.'}
                      </p>
                      <Button onClick={() => {
                        setSearchTerm('')
                        setSelectedCategory('all')
                      }}>
                        Đặt lại bộ lọc
                      </Button>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {filteredProducts.length > 0 && (
              <div className="px-4 py-3 text-sm text-gray-600 border-t border-gray-200">
                Hiển thị {filteredProducts.length} trong tổng số {products.length} sản phẩm
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add/Edit Product Modal */}
      <ProductModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setEditingProduct(null)
        }}
        product={editingProduct}
        onSubmit={handleSubmit}
      />
    </div>
  )
}

const ProductModal = ({ isOpen, onClose, product, onSubmit }) => {
  const [formData, setFormData] = useState({
    productName: '',
    description: '',
    price: '',
    categoryId: '',
    imageUrl: '',
    quantity: '',
    isAvailable: true,
    preparationTime: '',
    calories: '',
    ingredients: '',
    allergens: ''
  })

  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (product) {
      console.log('📝 Setting form data for product:', product)
      setFormData({
        productName: product.name || '',
        description: product.description || '',
        price: product.price || '',
        categoryId: product.categoryId || '',
        imageUrl: product.imageUrl || '',
        quantity: product.stock || '',
        isAvailable: product.isAvailable !== false,
        preparationTime: product.preparationTime || '',
        calories: product.calories || '',
        ingredients: product.ingredients || '',
        allergens: product.allergens || ''
      })
    } else {
      // Reset form
      setFormData({
        productName: '',
        description: '',
        price: '',
        categoryId: '',
        imageUrl: '',
        quantity: '',
        isAvailable: true,
        preparationTime: '',
        calories: '',
        ingredients: '',
        allergens: ''
      })
    }
  }, [product])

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
        productName: formData.productName,
        description: formData.description,
        price: parseFloat(formData.price) || 0,
        categoryId: formData.categoryId,
        imageUrl: formData.imageUrl || undefined,
        quantity: parseInt(formData.quantity) || 0,
        isAvailable: formData.isAvailable,
        preparationTime: formData.preparationTime ? parseInt(formData.preparationTime) : undefined,
        calories: formData.calories ? parseInt(formData.calories) : undefined,
        ingredients: formData.ingredients || undefined,
        allergens: formData.allergens || undefined
      }
      
      console.log('📤 Submitting product data:', submitData)
      await onSubmit(submitData)
    } catch (error) {
      console.error('❌ Error submitting form:', error)
      toast.error('Lỗi khi xử lý dữ liệu: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const categories = [
    { id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', name: 'Pizza' },
    { id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', name: 'Burgers' },
    { id: 'cccccccc-cccc-cccc-cccc-cccccccccccc', name: 'Món Việt' },
    { id: 'dddddddd-dddd-dddd-dddd-dddddddddddd', name: 'Đồ uống' }
  ]

  // Image error handler
  const handleModalImageError = (e) => {
    console.log('🖼️ Modal image load error')
    e.target.style.display = 'none'
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={product ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tên sản phẩm *
            </label>
            <input
              type="text"
              name="productName"
              value={formData.productName}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Ví dụ: Pizza Margherita"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Danh mục *
            </label>
            <select
              name="categoryId"
              value={formData.categoryId}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Chọn danh mục</option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Mô tả
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="3"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="Mô tả chi tiết về sản phẩm..."
          />
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Giá (VND) *
            </label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              required
              min="0"
              step="1000"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Ví dụ: 120000"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tồn kho *
            </label>
            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              required
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Số lượng trong kho"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Thời gian chuẩn bị (phút)
            </label>
            <input
              type="number"
              name="preparationTime"
              value={formData.preparationTime}
              onChange={handleChange}
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Ví dụ: 20"
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Hình ảnh URL
            </label>
            <input
              type="url"
              name="imageUrl"
              value={formData.imageUrl}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="https://images.unsplash.com/photo-..."
            />
            {formData.imageUrl && (
              <div className="mt-2">
                <img 
                  src={formData.imageUrl} 
                  alt="Preview"
                  className="w-20 h-20 object-cover rounded-lg border"
                  onError={handleModalImageError}
                  loading="lazy"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Gợi ý: Sử dụng Unsplash URLs
                </p>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Calories
            </label>
            <input
              type="number"
              name="calories"
              value={formData.calories}
              onChange={handleChange}
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Số calories"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Thành phần
          </label>
          <textarea
            name="ingredients"
            value={formData.ingredients}
            onChange={handleChange}
            rows="2"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="Liệt kê các thành phần, phân cách bằng dấu phẩy"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Chất gây dị ứng
          </label>
          <input
            type="text"
            name="allergens"
            value={formData.allergens}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="Ví dụ: Đậu phộng, sữa, gluten..."
          />
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            name="isAvailable"
            checked={formData.isAvailable}
            onChange={handleChange}
            className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
          />
          <label className="ml-2 text-sm text-gray-700">
            Sản phẩm đang bán
          </label>
        </div>

        <div className="flex gap-3 pt-4">
          <Button
            type="submit"
            loading={loading}
            className="flex-1"
          >
            {product ? 'Cập nhật' : 'Thêm sản phẩm'}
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

export default Products