import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Plus, Search, Package, QrCode, Scan, MapPin, Calendar, Printer } from 'lucide-react'

const Pallets = () => {
  const [pallets, setPallets] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [showScanForm, setShowScanForm] = useState(false)
  const [scanCode, setScanCode] = useState('')
  const [scannedPallet, setScannedPallet] = useState(null)
  const [products, setProducts] = useState([])
  const [warehouses, setWarehouses] = useState([])

  useEffect(() => {
    fetchPallets()
    fetchProducts()
    fetchWarehouses()
  }, [])

  const fetchPallets = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/v1/pallets', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      
      const data = await response.json()
      if (data.success) {
        setPallets(data.data.items || [])
      }
    } catch (error) {
      console.error('Error fetching pallets:', error)
    } finally {
      setLoading(false)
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

  const fetchWarehouses = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/v1/inventory/warehouses', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      
      const data = await response.json()
      if (data.success) {
        setWarehouses(data.data.items || [])
      }
    } catch (error) {
      console.error('Error fetching warehouses:', error)
    }
  }

  const handleScanCode = async () => {
    if (!scanCode.trim()) {
      alert('Silakan masukkan kode barcode/QR')
      return
    }

    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/v1/pallets/scan/${scanCode}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      
      const data = await response.json()
      if (data.success) {
        setScannedPallet(data.data)
        setShowScanForm(false)
        setScanCode('')
        alert('Pallet berhasil ditemukan!')
      } else {
        alert(data.message || 'Pallet tidak ditemukan')
      }
    } catch (error) {
      console.error('Error scanning pallet:', error)
      alert('Gagal memindai kode pallet. Silakan coba lagi.')
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'default'
      case 'consumed': return 'secondary'
      case 'damaged': return 'destructive'
      default: return 'secondary'
    }
  }

  const getStatusText = (status) => {
    switch (status) {
      case 'active': return 'Aktif'
      case 'consumed': return 'Terpakai'
      case 'damaged': return 'Rusak'
      default: return status
    }
  }

  const handlePrintTag = (pallet) => {
    const printWindow = window.open('', '_blank')
    const tagHTML = generateTagHTML(pallet)
    printWindow.document.write(tagHTML)
    printWindow.document.close()
    printWindow.print()
  }

  const generateTagHTML = (pallet) => {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Tag Pallet - ${pallet.pallet_code}</title>
        <style>
          body { 
            font-family: Arial, sans-serif; 
            margin: 0; 
            padding: 20px;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
          }
          .tag-container {
            width: 300px;
            border: 3px solid #000;
            padding: 15px;
            text-align: center;
            background: white;
          }
          .company-name { 
            font-size: 18px; 
            font-weight: bold; 
            margin-bottom: 10px;
            border-bottom: 2px solid #000;
            padding-bottom: 5px;
          }
          .pallet-code { 
            font-size: 24px; 
            font-weight: bold; 
            margin: 15px 0;
            background: #f0f0f0;
            padding: 10px;
            border: 2px solid #000;
          }
          .barcode-section {
            margin: 15px 0;
            padding: 10px;
            border: 1px solid #ccc;
            background: #f9f9f9;
          }
          .barcode-text {
            font-family: 'Courier New', monospace;
            font-size: 14px;
            letter-spacing: 2px;
            margin: 5px 0;
          }
          .product-info {
            text-align: left;
            margin: 15px 0;
            font-size: 12px;
          }
          .info-row {
            display: flex;
            justify-content: space-between;
            margin: 5px 0;
            padding: 2px 0;
            border-bottom: 1px dotted #ccc;
          }
          .qr-placeholder {
            width: 80px;
            height: 80px;
            border: 2px solid #000;
            margin: 10px auto;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 10px;
          }
        </style>
      </head>
      <body>
        <div class="tag-container">
          <div class="company-name">SUKAMAJU PAPER</div>
          
          <div class="pallet-code">${pallet.pallet_code}</div>
          
          <div class="barcode-section">
            <div class="barcode-text">||||| |||| | |||| |||||</div>
            <div class="barcode-text">${pallet.barcode}</div>
          </div>
          
          <div class="qr-placeholder">
            QR CODE<br/>
            ${pallet.qr_code}
          </div>
          
          <div class="product-info">
            <div class="info-row">
              <span><strong>Produk:</strong></span>
              <span>${pallet.product_name}</span>
            </div>
            <div class="info-row">
              <span><strong>Qty:</strong></span>
              <span>${pallet.quantity} unit</span>
            </div>
            <div class="info-row">
              <span><strong>Gudang:</strong></span>
              <span>${pallet.warehouse_name}</span>
            </div>
            ${pallet.location ? `
            <div class="info-row">
              <span><strong>Lokasi:</strong></span>
              <span>${pallet.location}</span>
            </div>
            ` : ''}
            <div class="info-row">
              <span><strong>Diterima:</strong></span>
              <span>${new Date(pallet.received_date).toLocaleDateString('id-ID')}</span>
            </div>
            ${pallet.batch_number ? `
            <div class="info-row">
              <span><strong>Batch:</strong></span>
              <span>${pallet.batch_number}</span>
            </div>
            ` : ''}
          </div>
          
          <div style="font-size: 10px; margin-top: 15px; border-top: 1px solid #ccc; padding-top: 5px;">
            Dicetak: ${new Date().toLocaleString('id-ID')}
          </div>
        </div>
      </body>
      </html>
    `
  }

  const filteredPallets = pallets.filter(pallet => {
    const matchesSearch = pallet.pallet_code?.toLowerCase().includes(search.toLowerCase()) ||
                         pallet.product_name?.toLowerCase().includes(search.toLowerCase()) ||
                         pallet.barcode?.toLowerCase().includes(search.toLowerCase())
    return matchesSearch
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Memuat data pallet...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Manajemen Pallet</h1>
          <p className="text-gray-600">Kelola pallet dengan barcode/QR code</p>
        </div>
        <div className="flex space-x-2">
          <Button 
            variant="outline" 
            onClick={() => setShowScanForm(!showScanForm)}
            className="flex items-center"
          >
            <Scan className="h-4 w-4 mr-2" />
            Scan Pallet
          </Button>
          
          <Button 
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="flex items-center"
          >
            <Plus className="h-4 w-4 mr-2" />
            Tambah Pallet
          </Button>
        </div>
      </div>

      {/* Scan Form */}
      {showScanForm && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center text-blue-900">
              <Scan className="h-5 w-5 mr-2" />
              Scan Barcode/QR Code
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex space-x-2">
              <Input
                value={scanCode}
                onChange={(e) => setScanCode(e.target.value)}
                placeholder="Masukkan kode barcode/QR atau gunakan scanner"
                onKeyPress={(e) => e.key === 'Enter' && handleScanCode()}
                className="flex-1"
              />
              <Button onClick={handleScanCode}>
                <QrCode className="h-4 w-4 mr-2" />
                Scan
              </Button>
              <Button variant="outline" onClick={() => setShowScanForm(false)}>
                Tutup
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Create Form */}
      {showCreateForm && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="flex items-center text-green-900">
              <Plus className="h-5 w-5 mr-2" />
              Tambah Pallet Baru
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CreatePalletForm 
              products={products}
              warehouses={warehouses}
              onSuccess={() => {
                fetchPallets()
                setShowCreateForm(false)
              }}
              onCancel={() => setShowCreateForm(false)}
            />
          </CardContent>
        </Card>
      )}

      {/* Scanned Pallet Details */}
      {scannedPallet && (
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="flex items-center text-orange-900">
              <QrCode className="h-5 w-5 mr-2" />
              Pallet yang Dipindai: {scannedPallet.pallet_code}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <EditPalletForm 
              pallet={scannedPallet}
              onSuccess={(updatedPallet) => {
                fetchPallets()
                setScannedPallet(updatedPallet)
              }}
              onClose={() => setScannedPallet(null)}
            />
          </CardContent>
        </Card>
      )}

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Cari pallet berdasarkan kode, produk, atau barcode..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Pallets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPallets.map((pallet) => (
          <Card key={pallet.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center justify-between">
                <Package className="h-8 w-8 text-blue-600" />
                <Badge variant={getStatusColor(pallet.status)}>
                  {getStatusText(pallet.status)}
                </Badge>
              </div>
              <CardTitle className="text-lg">{pallet.pallet_code}</CardTitle>
              <CardDescription>{pallet.product_name}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Kuantitas:</span>
                  <span className="text-sm font-medium">{pallet.quantity} unit</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Gudang:</span>
                  <span className="text-sm font-medium">{pallet.warehouse_name}</span>
                </div>
                {pallet.location && (
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Lokasi:</span>
                    <span className="text-sm font-medium flex items-center">
                      <MapPin className="h-3 w-3 mr-1" />
                      {pallet.location}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Diterima:</span>
                  <span className="text-sm font-medium flex items-center">
                    <Calendar className="h-3 w-3 mr-1" />
                    {new Date(pallet.received_date).toLocaleDateString('id-ID')}
                  </span>
                </div>
                <div className="pt-2 border-t">
                  <div className="text-xs text-gray-500">Barcode: {pallet.barcode}</div>
                  <div className="text-xs text-gray-500">QR Code: {pallet.qr_code}</div>
                </div>
                <div className="flex space-x-2 mt-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1"
                    onClick={() => setScannedPallet(pallet)}
                  >
                    Edit Pallet
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => handlePrintTag(pallet)}
                  >
                    <Printer className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredPallets.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Tidak ada pallet ditemukan</h3>
            <p className="text-gray-600">Coba ubah kata kunci pencarian atau tambah pallet baru.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// Create Pallet Form Component
const CreatePalletForm = ({ products, warehouses, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    product_id: '',
    warehouse_id: '',
    quantity: '',
    batch_number: '',
    received_date: new Date().toISOString().split('T')[0],
    expiry_date: '',
    location: '',
    notes: ''
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/v1/pallets', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })
      
      const data = await response.json()
      if (data.success) {
        alert('Pallet berhasil dibuat!')
        onSuccess()
      } else {
        alert(data.message)
      }
    } catch (error) {
      console.error('Error creating pallet:', error)
      alert('Gagal membuat pallet')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="product_id">Produk *</Label>
          <select
            id="product_id"
            value={formData.product_id}
            onChange={(e) => setFormData({...formData, product_id: e.target.value})}
            className="w-full p-2 border border-gray-300 rounded-md"
            required
          >
            <option value="">Pilih produk</option>
            {products.map(product => (
              <option key={product.id} value={product.id}>
                {product.name} ({product.code})
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="warehouse_id">Gudang *</Label>
          <select
            id="warehouse_id"
            value={formData.warehouse_id}
            onChange={(e) => setFormData({...formData, warehouse_id: e.target.value})}
            className="w-full p-2 border border-gray-300 rounded-md"
            required
          >
            <option value="">Pilih gudang</option>
            {warehouses.map(warehouse => (
              <option key={warehouse.id} value={warehouse.id}>
                {warehouse.name} ({warehouse.code})
              </option>
            ))}
          </select>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="quantity">Kuantitas *</Label>
          <Input
            id="quantity"
            type="number"
            value={formData.quantity}
            onChange={(e) => setFormData({...formData, quantity: e.target.value})}
            required
          />
        </div>
        <div>
          <Label htmlFor="batch_number">Nomor Batch</Label>
          <Input
            id="batch_number"
            value={formData.batch_number}
            onChange={(e) => setFormData({...formData, batch_number: e.target.value})}
          />
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="received_date">Tanggal Diterima *</Label>
          <Input
            id="received_date"
            type="date"
            value={formData.received_date}
            onChange={(e) => setFormData({...formData, received_date: e.target.value})}
            required
          />
        </div>
        <div>
          <Label htmlFor="expiry_date">Tanggal Kadaluarsa</Label>
          <Input
            id="expiry_date"
            type="date"
            value={formData.expiry_date}
            onChange={(e) => setFormData({...formData, expiry_date: e.target.value})}
          />
        </div>
      </div>
      
      <div>
        <Label htmlFor="location">Lokasi di Gudang</Label>
        <Input
          id="location"
          value={formData.location}
          onChange={(e) => setFormData({...formData, location: e.target.value})}
          placeholder="Contoh: Rak A-1, Lantai 2"
        />
      </div>
      
      <div>
        <Label htmlFor="notes">Catatan</Label>
        <Textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => setFormData({...formData, notes: e.target.value})}
          placeholder="Catatan tambahan..."
        />
      </div>
      
      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Batal
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? 'Membuat...' : 'Buat Pallet'}
        </Button>
      </div>
    </form>
  )
}

// Edit Pallet Form Component
const EditPalletForm = ({ pallet, onSuccess, onClose }) => {
  const [formData, setFormData] = useState({
    quantity: pallet.quantity,
    batch_number: pallet.batch_number || '',
    expiry_date: pallet.expiry_date || '',
    status: pallet.status,
    location: pallet.location || '',
    notes: pallet.notes || ''
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/v1/pallets/${pallet.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })
      
      const data = await response.json()
      if (data.success) {
        alert('Pallet berhasil diperbarui!')
        onSuccess(data.data)
      } else {
        alert(data.message)
      }
    } catch (error) {
      console.error('Error updating pallet:', error)
      alert('Gagal memperbarui pallet')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 text-sm bg-white p-3 rounded border">
        <div>
          <span className="font-medium">Kode Pallet:</span> {pallet.pallet_code}
        </div>
        <div>
          <span className="font-medium">Produk:</span> {pallet.product_name}
        </div>
        <div>
          <span className="font-medium">Gudang:</span> {pallet.warehouse_name}
        </div>
        <div>
          <span className="font-medium">Barcode:</span> {pallet.barcode}
        </div>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="quantity">Kuantitas *</Label>
            <Input
              id="quantity"
              type="number"
              value={formData.quantity}
              onChange={(e) => setFormData({...formData, quantity: parseInt(e.target.value)})}
              required
            />
          </div>
          <div>
            <Label htmlFor="status">Status</Label>
            <select
              id="status"
              value={formData.status}
              onChange={(e) => setFormData({...formData, status: e.target.value})}
              className="w-full p-2 border border-gray-300 rounded-md"
            >
              <option value="active">Aktif</option>
              <option value="consumed">Terpakai</option>
              <option value="damaged">Rusak</option>
            </select>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="batch_number">Nomor Batch</Label>
            <Input
              id="batch_number"
              value={formData.batch_number}
              onChange={(e) => setFormData({...formData, batch_number: e.target.value})}
            />
          </div>
          <div>
            <Label htmlFor="expiry_date">Tanggal Kadaluarsa</Label>
            <Input
              id="expiry_date"
              type="date"
              value={formData.expiry_date}
              onChange={(e) => setFormData({...formData, expiry_date: e.target.value})}
            />
          </div>
        </div>
        
        <div>
          <Label htmlFor="location">Lokasi di Gudang</Label>
          <Input
            id="location"
            value={formData.location}
            onChange={(e) => setFormData({...formData, location: e.target.value})}
            placeholder="Contoh: Rak A-1, Lantai 2"
          />
        </div>
        
        <div>
          <Label htmlFor="notes">Catatan</Label>
          <Textarea
            id="notes"
            value={formData.notes}
            onChange={(e) => setFormData({...formData, notes: e.target.value})}
            placeholder="Catatan tambahan..."
          />
        </div>
        
        <div className="flex justify-end space-x-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Tutup
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? 'Memperbarui...' : 'Perbarui Pallet'}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default Pallets

