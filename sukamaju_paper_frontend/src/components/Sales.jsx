import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Plus, ShoppingCart, Eye, Printer, Trash2 } from 'lucide-react'

const Sales = () => {
  const [salesOrders, setSalesOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [customers, setCustomers] = useState([])
  const [products, setProducts] = useState([])

  useEffect(() => {
    fetchSalesOrders()
    fetchCustomers()
    fetchProducts()
  }, [])

  const fetchSalesOrders = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/v1/sales/orders', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      
      const data = await response.json()
      if (data.success) {
        setSalesOrders(data.data.items || [])
      }
    } catch (error) {
      console.error('Error fetching sales orders:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCustomers = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/v1/customers', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      
      const data = await response.json()
      if (data.success) {
        setCustomers(data.data.items || [])
      }
    } catch (error) {
      console.error('Error fetching customers:', error)
    }
  }

  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/v1/products', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      
      const data = await response.json()
      if (data.success) {
        setProducts(data.data.items || [])
      }
    } catch (error) {
      console.error('Error fetching products:', error)
    }
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'draft': return 'secondary'
      case 'confirmed': return 'default'
      case 'delivered': return 'default'
      case 'cancelled': return 'destructive'
      default: return 'secondary'
    }
  }

  const getStatusText = (status) => {
    switch (status) {
      case 'draft': return 'Draft'
      case 'confirmed': return 'Dikonfirmasi'
      case 'delivered': return 'Dikirim'
      case 'cancelled': return 'Dibatalkan'
      default: return status
    }
  }

  const handlePrintReceipt = (order) => {
    const printWindow = window.open('', '_blank')
    const receiptHTML = generateReceiptHTML(order)
    printWindow.document.write(receiptHTML)
    printWindow.document.close()
    printWindow.print()
  }

  const generateReceiptHTML = (order) => {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Bon Penjualan - ${order.order_number}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 20px; }
          .company-name { font-size: 24px; font-weight: bold; }
          .order-info { margin-bottom: 20px; }
          .items-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
          .items-table th, .items-table td { border: 1px solid #000; padding: 8px; text-align: left; }
          .items-table th { background-color: #f0f0f0; }
          .total-section { text-align: right; font-weight: bold; }
          .footer { margin-top: 30px; text-align: center; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="company-name">SUKAMAJU PAPER</div>
          <div>Sistem Distribusi Kertas - Medan</div>
        </div>
        
        <div class="order-info">
          <table>
            <tr><td><strong>No. Pesanan:</strong></td><td>${order.order_number}</td></tr>
            <tr><td><strong>Tanggal:</strong></td><td>${new Date(order.order_date).toLocaleDateString('id-ID')}</td></tr>
            <tr><td><strong>Pelanggan:</strong></td><td>${order.customer_name}</td></tr>
            <tr><td><strong>Status:</strong></td><td>${getStatusText(order.status)}</td></tr>
          </table>
        </div>
        
        <table class="items-table">
          <thead>
            <tr>
              <th>Produk</th>
              <th>Qty</th>
              <th>Harga</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Detail produk akan ditampilkan di sini</td>
              <td>-</td>
              <td>-</td>
              <td>-</td>
            </tr>
          </tbody>
        </table>
        
        <div class="total-section">
          <div>Subtotal: ${formatCurrency(order.subtotal)}</div>
          <div>Pajak: ${formatCurrency(order.tax_amount)}</div>
          <div style="font-size: 18px; border-top: 1px solid #000; padding-top: 5px;">
            <strong>TOTAL: ${formatCurrency(order.total_amount)}</strong>
          </div>
        </div>
        
        <div class="footer">
          <p>Terima kasih atas kepercayaan Anda!</p>
          <p>Dicetak pada: ${new Date().toLocaleString('id-ID')}</p>
        </div>
      </body>
      </html>
    `
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Memuat data penjualan...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Manajemen Penjualan</h1>
          <p className="text-gray-600">Kelola pesanan dan transaksi penjualan</p>
        </div>
        <Button 
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="flex items-center"
        >
          <Plus className="h-4 w-4 mr-2" />
          Buat Pesanan Baru
        </Button>
      </div>

      {/* Create Form */}
      {showCreateForm && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="flex items-center text-green-900">
              <Plus className="h-5 w-5 mr-2" />
              Buat Pesanan Penjualan Baru
            </CardTitle>
          </CardHeader>
          <CardContent>
            {customers.length === 0 || products.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-600">
                  {customers.length === 0 && "Belum ada data pelanggan. "}
                  {products.length === 0 && "Belum ada data produk. "}
                  Silakan tambahkan data terlebih dahulu.
                </p>
                <Button 
                  variant="outline" 
                  onClick={() => setShowCreateForm(false)}
                  className="mt-4"
                >
                  Tutup
                </Button>
              </div>
            ) : (
              <CreateSalesOrderForm 
                customers={customers}
                products={products}
                onSuccess={() => {
                  fetchSalesOrders()
                  setShowCreateForm(false)
                }}
                onCancel={() => setShowCreateForm(false)}
              />
            )}
          </CardContent>
        </Card>
      )}

      {/* Sales Orders */}
      <div className="space-y-4">
        {salesOrders.map((order) => (
          <Card key={order.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <ShoppingCart className="h-6 w-6 text-blue-600" />
                  <div>
                    <CardTitle className="text-lg">{order.order_number}</CardTitle>
                    <CardDescription>
                      Pelanggan: {order.customer_name} • Tanggal: {new Date(order.order_date).toLocaleDateString('id-ID')}
                    </CardDescription>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant={getStatusColor(order.status)}>
                    {getStatusText(order.status)}
                  </Badge>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => handlePrintReceipt(order)}
                  >
                    <Printer className="h-4 w-4 mr-1" />
                    Print Bon
                  </Button>
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4 mr-1" />
                    Detail
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Subtotal</p>
                  <p className="font-medium">{formatCurrency(order.subtotal)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Pajak</p>
                  <p className="font-medium">{formatCurrency(order.tax_amount)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total</p>
                  <p className="font-bold text-lg">{formatCurrency(order.total_amount)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Tanggal Kirim</p>
                  <p className="font-medium">
                    {order.delivery_date ? new Date(order.delivery_date).toLocaleDateString('id-ID') : '-'}
                  </p>
                </div>
              </div>
              {order.notes && (
                <div className="mt-3 p-2 bg-gray-50 rounded-md">
                  <p className="text-sm text-gray-700">
                    <strong>Catatan:</strong> {order.notes}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {salesOrders.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <ShoppingCart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Belum ada pesanan penjualan</h3>
            <p className="text-gray-600">Mulai dengan membuat pesanan penjualan baru.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// Create Sales Order Form Component
const CreateSalesOrderForm = ({ customers, products, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    customer_id: '',
    order_date: new Date().toISOString().split('T')[0],
    delivery_date: '',
    notes: ''
  })
  const [orderItems, setOrderItems] = useState([
    { product_id: '', quantity: '', unit_price: '' }
  ])
  const [loading, setLoading] = useState(false)

  const addOrderItem = () => {
    setOrderItems([...orderItems, { product_id: '', quantity: '', unit_price: '' }])
  }

  const removeOrderItem = (index) => {
    setOrderItems(orderItems.filter((_, i) => i !== index))
  }

  const updateOrderItem = (index, field, value) => {
    const updatedItems = [...orderItems]
    updatedItems[index][field] = value
    
    // Auto-fill price when product is selected
    if (field === 'product_id' && value) {
      const product = products.find(p => p.id.toString() === value)
      if (product) {
        updatedItems[index].unit_price = product.selling_price
      }
    }
    
    setOrderItems(updatedItems)
  }

  const calculateTotal = () => {
    return orderItems.reduce((total, item) => {
      return total + (parseFloat(item.quantity || 0) * parseFloat(item.unit_price || 0))
    }, 0)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const token = localStorage.getItem('token')
      const orderData = {
        ...formData,
        items: orderItems.filter(item => item.product_id && item.quantity)
      }

      const response = await fetch('/api/v1/sales/orders', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(orderData)
      })
      
      const data = await response.json()
      if (data.success) {
        alert('Pesanan penjualan berhasil dibuat!')
        onSuccess()
      } else {
        alert(data.message)
      }
    } catch (error) {
      console.error('Error creating sales order:', error)
      alert('Gagal membuat pesanan penjualan')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="customer_id">Pelanggan *</Label>
          <select
            id="customer_id"
            value={formData.customer_id}
            onChange={(e) => setFormData({...formData, customer_id: e.target.value})}
            className="w-full p-2 border border-gray-300 rounded-md"
            required
          >
            <option value="">Pilih pelanggan</option>
            {customers.map(customer => (
              <option key={customer.id} value={customer.id}>
                {customer.name} ({customer.code})
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="order_date">Tanggal Pesanan *</Label>
          <Input
            id="order_date"
            type="date"
            value={formData.order_date}
            onChange={(e) => setFormData({...formData, order_date: e.target.value})}
            required
          />
        </div>
      </div>

      <div>
        <Label htmlFor="delivery_date">Tanggal Pengiriman</Label>
        <Input
          id="delivery_date"
          type="date"
          value={formData.delivery_date}
          onChange={(e) => setFormData({...formData, delivery_date: e.target.value})}
        />
      </div>

      <div>
        <div className="flex justify-between items-center mb-4">
          <Label>Item Pesanan</Label>
          <Button type="button" onClick={addOrderItem} variant="outline" size="sm">
            <Plus className="h-4 w-4 mr-1" />
            Tambah Item
          </Button>
        </div>
        
        {orderItems.map((item, index) => (
          <div key={index} className="grid grid-cols-5 gap-2 mb-2 items-end">
            <div>
              <select
                value={item.product_id}
                onChange={(e) => updateOrderItem(index, 'product_id', e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="">Pilih produk</option>
                {products.map(product => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Input
                type="number"
                placeholder="Qty"
                value={item.quantity}
                onChange={(e) => updateOrderItem(index, 'quantity', e.target.value)}
              />
            </div>
            <div>
              <Input
                type="number"
                placeholder="Harga"
                value={item.unit_price}
                onChange={(e) => updateOrderItem(index, 'unit_price', e.target.value)}
              />
            </div>
            <div>
              <span className="text-sm font-medium">
                {formatCurrency((item.quantity || 0) * (item.unit_price || 0))}
              </span>
            </div>
            <div>
              <Button 
                type="button" 
                onClick={() => removeOrderItem(index)}
                variant="outline" 
                size="sm"
                disabled={orderItems.length === 1}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
        
        <div className="text-right mt-4 p-3 bg-gray-50 rounded">
          <strong>Total: {formatCurrency(calculateTotal())}</strong>
        </div>
      </div>

      <div>
        <Label htmlFor="notes">Catatan</Label>
        <Textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => setFormData({...formData, notes: e.target.value})}
          placeholder="Catatan pesanan..."
        />
      </div>
      
      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Batal
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? 'Membuat...' : 'Buat Pesanan'}
        </Button>
      </div>
    </form>
  )
}

export default Sales

