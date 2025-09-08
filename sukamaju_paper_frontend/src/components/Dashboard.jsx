import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts'
import { 
  TrendingUp, 
  Users, 
  Package, 
  ShoppingCart, 
  AlertTriangle,
  Calendar,
  DollarSign
} from 'lucide-react'

const Dashboard = () => {
  const [timeframe, setTimeframe] = useState('month')
  const [stats, setStats] = useState({})
  const [salesPerformance, setSalesPerformance] = useState([])
  const [bestProducts, setBestProducts] = useState([])
  const [customerSales, setCustomerSales] = useState([])
  const [stockAlerts, setStockAlerts] = useState([])
  const [loading, setLoading] = useState(true)

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8']

  useEffect(() => {
    fetchDashboardData()
  }, [timeframe])

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token')
      const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }

      // Fetch all dashboard data
      const [statsRes, salesRes, productsRes, customersRes, alertsRes] = await Promise.all([
        fetch('/api/v1/dashboard/stats', { headers }),
        fetch(`/api/v1/dashboard/sales-performance?timeframe=${timeframe}`, { headers }),
        fetch(`/api/v1/dashboard/best-performing-products?timeframe=${timeframe}&limit=5`, { headers }),
        fetch('/api/v1/dashboard/customer-sales-proportion', { headers }),
        fetch('/api/v1/dashboard/stock-alerts', { headers })
      ])

      const [statsData, salesData, productsData, customersData, alertsData] = await Promise.all([
        statsRes.json(),
        salesRes.json(),
        productsRes.json(),
        customersRes.json(),
        alertsRes.json()
      ])

      if (statsData.success) setStats(statsData.data)
      if (salesData.success) setSalesPerformance(salesData.data)
      if (productsData.success) setBestProducts(productsData.data)
      if (customersData.success) setCustomerSales(customersData.data)
      if (alertsData.success) setStockAlerts(alertsData.data)

    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const getTimeframeLabel = () => {
    switch (timeframe) {
      case 'week': return 'Minggu Ini'
      case 'month': return 'Bulan Ini'
      case 'year': return 'Tahun Ini'
      default: return 'Bulan Ini'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Memuat data dashboard...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Analytics</h1>
          <p className="text-gray-600">Analisis performa penjualan dan inventori</p>
        </div>
        <div className="flex items-center space-x-4">
          <Select value={timeframe} onValueChange={setTimeframe}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">Minggu Ini</SelectItem>
              <SelectItem value="month">Bulan Ini</SelectItem>
              <SelectItem value="year">Tahun Ini</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Penjualan</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.total_sales || 0)}</div>
            <p className="text-xs text-muted-foreground">
              Dari {stats.total_orders || 0} pesanan
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rata-rata Nilai Pesanan</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.avg_order_value || 0)}</div>
            <p className="text-xs text-muted-foreground">
              Per pesanan
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Pelanggan</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total_customers || 0}</div>
            <p className="text-xs text-muted-foreground">
              Pelanggan aktif
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Produk</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total_products || 0}</div>
            <p className="text-xs text-muted-foreground">
              Produk tersedia
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Performance Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Performa Penjualan - {getTimeframeLabel()}</CardTitle>
            <CardDescription>
              Tren penjualan harian dalam periode yang dipilih
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={salesPerformance}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis tickFormatter={(value) => formatCurrency(value)} />
                <Tooltip 
                  formatter={(value) => [formatCurrency(value), 'Penjualan']}
                  labelFormatter={(label) => `Tanggal: ${label}`}
                />
                <Line 
                  type="monotone" 
                  dataKey="total_sales" 
                  stroke="#2563eb" 
                  strokeWidth={2}
                  dot={{ fill: '#2563eb' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Best Performing Products */}
        <Card>
          <CardHeader>
            <CardTitle>Produk Terlaris - {getTimeframeLabel()}</CardTitle>
            <CardDescription>
              5 produk dengan penjualan tertinggi
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={bestProducts} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" tickFormatter={(value) => `${value} unit`} />
                <YAxis dataKey="product_name" type="category" width={100} />
                <Tooltip 
                  formatter={(value, name) => [
                    name === 'total_quantity' ? `${value} unit` : formatCurrency(value),
                    name === 'total_quantity' ? 'Jumlah Terjual' : 'Total Penjualan'
                  ]}
                />
                <Bar dataKey="total_quantity" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Customer Sales Proportion and Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Customer Sales Proportion */}
        <Card>
          <CardHeader>
            <CardTitle>Proporsi Penjualan per Pelanggan</CardTitle>
            <CardDescription>
              Distribusi penjualan berdasarkan pelanggan
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={customerSales.slice(0, 5)}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ customer_name, percent }) => `${customer_name} (${(percent * 100).toFixed(0)}%)`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="total_sales"
                >
                  {customerSales.slice(0, 5).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Stock Alerts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <AlertTriangle className="h-5 w-5 text-orange-500 mr-2" />
              Peringatan Stok Rendah
            </CardTitle>
            <CardDescription>
              Produk yang perlu segera diisi ulang
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {stockAlerts.length === 0 ? (
                <p className="text-gray-500 text-center py-4">
                  Tidak ada produk dengan stok rendah
                </p>
              ) : (
                stockAlerts.map((alert) => (
                  <div key={alert.product_id} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-200">
                    <div>
                      <p className="font-medium text-gray-900">{alert.product_name}</p>
                      <p className="text-sm text-gray-600">Kode: {alert.product_code}</p>
                    </div>
                    <div className="text-right">
                      <Badge variant="destructive" className="mb-1">
                        {alert.current_stock} unit
                      </Badge>
                      <p className="text-xs text-gray-500">
                        Min: {alert.reorder_point} unit
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default Dashboard

