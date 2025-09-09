import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Search, Filter, Download, Calendar, TrendingUp, Package, ShoppingCart, Users, Truck } from 'lucide-react'

const DataEntry = () => {
  const [activeTab, setActiveTab] = useState('sales')
  const [salesData, setSalesData] = useState([])
  const [purchaseData, setPurchaseData] = useState([])
  const [inventoryData, setInventoryData] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('created_at')
  const [sortOrder, setSortOrder] = useState('desc')
  const [dateFilter, setDateFilter] = useState('')

  useEffect(() => {
    fetchAllData()
  }, [])

  const fetchAllData = async () => {
    setLoading(true)
    try {
      await Promise.all([
        fetchSalesData(),
        fetchPurchaseData(),
        fetchInventoryData()
      ])
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchSalesData = async () => {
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
        setSalesData(data.data.items || [])
      }
    } catch (error) {
      console.error('Error fetching sales data:', error)
    }
  }

  const fetchPurchaseData = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/v1/purchases/orders', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      
      const data = await response.json()
      if (data.success) {
        setPurchaseData(data.data.items || [])
      }
    } catch (error) {
      console.error('Error fetching purchase data:', error)
    }
  }

  const fetchInventoryData = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/v1/inventory', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      
      const data = await response.json()
      if (data.success) {
        setInventoryData(data.data.items || [])
      }
    } catch (error) {
      console.error('Error fetching inventory data:', error)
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
      case 'completed': case 'received': return 'default'
      case 'pending': case 'sent': return 'secondary'
      case 'cancelled': return 'destructive'
      case 'low_stock': return 'destructive'
      case 'out_of_stock': return 'destructive'
      default: return 'secondary'
    }
  }

  const getStatusText = (status) => {
    switch (status) {
      case 'completed': return 'Selesai'
      case 'pending': return 'Pending'
      case 'cancelled': return 'Dibatalkan'
      case 'sent': return 'Dikirim'
      case 'received': return 'Diterima'
      case 'low_stock': return 'Stok Rendah'
      case 'out_of_stock': return 'Stok Habis'
      default: return status
    }
  }

  const filterAndSortData = (data, searchFields) => {
    return data
      .filter(item => {
        const matchesSearch = searchFields.some(field => 
          item[field]?.toString().toLowerCase().includes(search.toLowerCase())
        )
        const matchesDate = !dateFilter || 
          new Date(item.created_at || item.order_date).toISOString().split('T')[0] === dateFilter
        return matchesSearch && matchesDate
      })
      .sort((a, b) => {
        const aValue = a[sortBy] || ''
        const bValue = b[sortBy] || ''
        
        if (sortBy === 'created_at' || sortBy === 'order_date') {
          const aDate = new Date(aValue)
          const bDate = new Date(bValue)
          return sortOrder === 'asc' ? aDate - bDate : bDate - aDate
        }
        
        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return sortOrder === 'asc' ? aValue - bValue : bValue - aValue
        }
        
        return sortOrder === 'asc' 
          ? aValue.toString().localeCompare(bValue.toString())
          : bValue.toString().localeCompare(aValue.toString())
      })
  }

  const exportToCSV = (data, filename) => {
    if (data.length === 0) return
    
    const headers = Object.keys(data[0]).join(',')
    const rows = data.map(item => 
      Object.values(item).map(value => 
        typeof value === 'string' && value.includes(',') ? `"${value}"` : value
      ).join(',')
    ).join('\n')
    
    const csv = `${headers}\n${rows}`
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Memuat data...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Data Entry & Analytics</h1>
          <p className="text-gray-600">Lihat dan analisis semua data transaksi</p>
        </div>
        <Button onClick={() => window.location.reload()} variant="outline">
          <TrendingUp className="h-4 w-4 mr-2" />
          Refresh Data
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex space-x-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Cari data..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex space-x-2">
              <Input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-40"
              />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="p-2 border border-gray-300 rounded-md"
              >
                <option value="created_at">Tanggal</option>
                <option value="total_amount">Total</option>
                <option value="status">Status</option>
              </select>
              <Button
                variant="outline"
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              >
                {sortOrder === 'asc' ? '↑' : '↓'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Data Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="sales" className="flex items-center">
            <ShoppingCart className="h-4 w-4 mr-2" />
            Penjualan ({salesData.length})
          </TabsTrigger>
          <TabsTrigger value="purchases" className="flex items-center">
            <Truck className="h-4 w-4 mr-2" />
            Pembelian ({purchaseData.length})
          </TabsTrigger>
          <TabsTrigger value="inventory" className="flex items-center">
            <Package className="h-4 w-4 mr-2" />
            Inventori ({inventoryData.length})
          </TabsTrigger>
        </TabsList>

        {/* Sales Data */}
        <TabsContent value="sales">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Data Penjualan</CardTitle>
                <Button 
                  onClick={() => exportToCSV(filterAndSortData(salesData, ['order_number', 'customer_name', 'status']), 'sales_data')}
                  variant="outline"
                  size="sm"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export CSV
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filterAndSortData(salesData, ['order_number', 'customer_name', 'status']).map((sale) => (
                  <Card key={sale.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="pt-4">
                      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
                        <div>
                          <p className="font-medium">{sale.order_number}</p>
                          <p className="text-sm text-gray-600">{sale.customer_name}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Tanggal</p>
                          <p className="font-medium">{new Date(sale.order_date).toLocaleDateString('id-ID')}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Total</p>
                          <p className="font-bold">{formatCurrency(sale.total_amount)}</p>
                        </div>
                        <div>
                          <Badge variant={getStatusColor(sale.status)}>
                            {getStatusText(sale.status)}
                          </Badge>
                        </div>
                        <div className="text-right">
                          <Button variant="outline" size="sm">
                            Detail
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Purchase Data */}
        <TabsContent value="purchases">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Data Pembelian</CardTitle>
                <Button 
                  onClick={() => exportToCSV(filterAndSortData(purchaseData, ['order_number', 'supplier_name', 'status']), 'purchase_data')}
                  variant="outline"
                  size="sm"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export CSV
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filterAndSortData(purchaseData, ['order_number', 'supplier_name', 'status']).map((purchase) => (
                  <Card key={purchase.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="pt-4">
                      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
                        <div>
                          <p className="font-medium">{purchase.order_number}</p>
                          <p className="text-sm text-gray-600">{purchase.supplier_name}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Tanggal</p>
                          <p className="font-medium">{new Date(purchase.order_date).toLocaleDateString('id-ID')}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Total</p>
                          <p className="font-bold">{formatCurrency(purchase.total_amount)}</p>
                        </div>
                        <div>
                          <Badge variant={getStatusColor(purchase.status)}>
                            {getStatusText(purchase.status)}
                          </Badge>
                        </div>
                        <div className="text-right">
                          <Button variant="outline" size="sm">
                            Detail
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Inventory Data */}
        <TabsContent value="inventory">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Data Inventori</CardTitle>
                <Button 
                  onClick={() => exportToCSV(filterAndSortData(inventoryData, ['product_name', 'warehouse_name', 'status']), 'inventory_data')}
                  variant="outline"
                  size="sm"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export CSV
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filterAndSortData(inventoryData, ['product_name', 'warehouse_name', 'status']).map((item) => (
                  <Card key={item.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="pt-4">
                      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
                        <div>
                          <p className="font-medium">{item.product_name}</p>
                          <p className="text-sm text-gray-600">{item.product_code}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Gudang</p>
                          <p className="font-medium">{item.warehouse_name}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Stok</p>
                          <p className="font-bold">{item.quantity} {item.unit}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Nilai</p>
                          <p className="font-medium">{formatCurrency(item.value)}</p>
                        </div>
                        <div>
                          <Badge variant={getStatusColor(item.status)}>
                            {getStatusText(item.status)}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default DataEntry

