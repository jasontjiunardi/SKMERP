import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Warehouse, AlertTriangle, TrendingUp, TrendingDown } from 'lucide-react'

const Inventory = () => {
  const [stockLevels, setStockLevels] = useState([])
  const [loading, setLoading] = useState(true)
  const [showTransferForm, setShowTransferForm] = useState(false)
  const [showAdjustmentForm, setShowAdjustmentForm] = useState(false)

  useEffect(() => {
    fetchStockLevels()
  }, [])

  const fetchStockLevels = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/v1/inventory/stock-levels', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      
      const data = await response.json()
      if (data.success) {
        setStockLevels(data.data.items || [])
      }
    } catch (error) {
      console.error('Error fetching stock levels:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStockStatus = (current, minimum) => {
    if (current <= minimum) return { status: 'low', color: 'destructive', icon: AlertTriangle }
    if (current <= minimum * 1.5) return { status: 'medium', color: 'secondary', icon: TrendingDown }
    return { status: 'good', color: 'default', icon: TrendingUp }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Memuat data inventori...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Manajemen Inventori</h1>
          <p className="text-gray-600">Pantau dan kelola stok produk</p>
        </div>
        <div className="flex space-x-2">
          <Button 
            variant="outline"
            onClick={() => setShowAdjustmentForm(!showAdjustmentForm)}
          >
            Penyesuaian Stok
          </Button>
          <Button onClick={() => setShowTransferForm(!showTransferForm)}>
            Transfer Stok
          </Button>
        </div>
      </div>

      {/* Transfer Stock Form */}
      {showTransferForm && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-blue-900">Transfer Stok</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <p className="text-gray-600 mb-4">
                Fitur transfer stok akan segera tersedia. 
                Anda dapat memindahkan stok antar gudang dengan mudah.
              </p>
              <Button 
                variant="outline" 
                onClick={() => setShowTransferForm(false)}
              >
                Tutup
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stock Adjustment Form */}
      {showAdjustmentForm && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="text-green-900">Penyesuaian Stok</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <p className="text-gray-600 mb-4">
                Fitur penyesuaian stok akan segera tersedia. 
                Anda dapat menyesuaikan jumlah stok untuk koreksi inventori.
              </p>
              <Button 
                variant="outline" 
                onClick={() => setShowAdjustmentForm(false)}
              >
                Tutup
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stock Levels */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stockLevels.map((stock) => {
          const stockInfo = getStockStatus(stock.quantity, stock.product?.minimum_stock || 0)
          const StatusIcon = stockInfo.icon
          
          return (
            <Card key={`${stock.product_id}-${stock.warehouse_id}`} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <Warehouse className="h-8 w-8 text-blue-600" />
                  <Badge variant={stockInfo.color}>
                    <StatusIcon className="h-3 w-3 mr-1" />
                    {stockInfo.status === 'low' ? 'Stok Rendah' : 
                     stockInfo.status === 'medium' ? 'Perhatian' : 'Stok Baik'}
                  </Badge>
                </div>
                <CardTitle className="text-lg">{stock.product_name}</CardTitle>
                <CardDescription>
                  {stock.warehouse_name} • Kode: {stock.product_code}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-2xl font-bold text-gray-900">
                      {stock.quantity}
                    </span>
                    <span className="text-sm text-gray-600">unit tersedia</span>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Stok Minimum:</span>
                      <span className="font-medium">{stock.product?.minimum_stock || 0} unit</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Stok Direservasi:</span>
                      <span className="font-medium">{stock.reserved_quantity || 0} unit</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Stok Tersedia:</span>
                      <span className="font-medium text-green-600">{stock.available_quantity} unit</span>
                    </div>
                  </div>

                  {stock.quantity <= (stock.product?.minimum_stock || 0) && (
                    <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded-md">
                      <p className="text-xs text-red-700">
                        ⚠️ Stok sudah mencapai batas minimum. Segera lakukan pembelian ulang.
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {stockLevels.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <Warehouse className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Tidak ada data stok</h3>
            <p className="text-gray-600">Belum ada produk yang memiliki stok di gudang.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default Inventory

