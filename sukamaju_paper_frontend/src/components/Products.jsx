import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Plus, Search, Package } from 'lucide-react'

const Products = () => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editProduct, setEditProduct] = useState(null)

  useEffect(() => {
    fetchProducts()
  }, [])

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

  const filteredProducts = products.filter(product =>
    product.name?.toLowerCase().includes(search.toLowerCase()) ||
    product.code?.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Memuat data produk...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Manajemen Produk</h1>
          <p className="text-gray-600">Kelola katalog produk kertas</p>
        </div>
        <Button 
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="flex items-center"
        >
          <Plus className="h-4 w-4 mr-2" />
          Tambah Produk
        </Button>
      </div>

      {/* Create/Edit Form */}
      {(showCreateForm || editProduct) && (
        <Card className={editProduct ? "border-blue-200 bg-blue-50" : "border-green-200 bg-green-50"}>
          <CardHeader>
            <CardTitle className={editProduct ? "flex items-center text-blue-900" : "flex items-center text-green-900"}>
              {editProduct ? (
                <>
                  <Package className="h-5 w-5 mr-2" />
                  Edit Produk
                </>
              ) : (
                <>
                  <Plus className="h-5 w-5 mr-2" />
                  Tambah Produk Baru
                </>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ProductForm
              initialData={editProduct}
              onSuccess={() => {
                fetchProducts()
                setShowCreateForm(false)
                setEditProduct(null)
              }}
              onCancel={() => {
                setShowCreateForm(false)
                setEditProduct(null)
              }}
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
              placeholder="Cari produk berdasarkan nama atau kode..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.map((product) => (
          <Card key={product.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center justify-between">
                <Package className="h-8 w-8 text-blue-600" />
                <Badge variant={product.is_active ? "default" : "secondary"}>
                  {product.is_active ? "Aktif" : "Tidak Aktif"}
                </Badge>
              </div>
              <CardTitle className="text-lg">{product.name}</CardTitle>
              <CardDescription>Kode: {product.code}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Merek:</span>
                  <span className="text-sm font-medium">{product.brand || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Ukuran:</span>
                  <span className="text-sm font-medium">{product.size || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Berat:</span>
                  <span className="text-sm font-medium">{product.weight_gsm ? `${product.weight_gsm} gsm` : '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Harga Jual:</span>
                  <span className="text-sm font-medium">{formatCurrency(product.selling_price || 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Stok Minimum:</span>
                  <span className="text-sm font-medium">{product.minimum_stock} {product.unit_of_measure}</span>
                </div>
              </div>
              <div className="flex justify-end mt-4 space-x-2">
                <Button size="sm" variant="outline" onClick={() => setEditProduct(product)}>
                  Edit
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Tidak ada produk ditemukan</h3>
            <p className="text-gray-600">Coba ubah kata kunci pencarian atau tambah produk baru.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}


// Create/Edit Product Form Component
const ProductForm = ({ initialData, onSuccess, onCancel }) => {
  const isEdit = Boolean(initialData)
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    code: initialData?.code || '',
    brand: initialData?.brand || '',
    size: initialData?.size || '',
    weight_gsm: initialData?.weight_gsm || '',
    unit_of_measure: initialData?.unit_of_measure || 'rim',
    description: initialData?.description || '',
    selling_price: initialData?.selling_price || '',
    minimum_stock: initialData?.minimum_stock || '',
    is_active: initialData?.is_active ?? true
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const token = localStorage.getItem('token')
      const url = isEdit ? `/api/v1/products/${initialData.id}` : '/api/v1/products'
      const method = isEdit ? 'PUT' : 'POST'
      // Convert numeric fields
      const payload = {
        ...formData,
        weight_gsm: formData.weight_gsm ? Number(formData.weight_gsm) : null,
        selling_price: formData.selling_price ? Number(formData.selling_price) : null,
        minimum_stock: formData.minimum_stock ? Number(formData.minimum_stock) : null,
        is_active: Boolean(formData.is_active)
      }
      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })
      const data = await response.json()
      if (data.success) {
        alert(isEdit ? 'Produk berhasil diupdate!' : 'Produk berhasil dibuat!')
        onSuccess()
      } else {
        alert(data.message)
      }
    } catch (error) {
      console.error('Error saving product:', error)
      alert(isEdit ? 'Gagal mengupdate produk' : 'Gagal membuat produk')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nama Produk *
          </label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
            placeholder="Contoh: HVS A4 80gsm"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Kode Produk *
          </label>
          <Input
            value={formData.code}
            onChange={(e) => setFormData({...formData, code: e.target.value})}
            placeholder="Contoh: HVS-A4-80"
            required
            disabled={isEdit}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Merek
          </label>
          <Input
            value={formData.brand}
            onChange={(e) => setFormData({...formData, brand: e.target.value})}
            placeholder="Contoh: Sinar Dunia"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Ukuran
          </label>
          <Input
            value={formData.size}
            onChange={(e) => setFormData({...formData, size: e.target.value})}
            placeholder="Contoh: A4, F4, A3"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Berat (GSM)
          </label>
          <Input
            type="number"
            value={formData.weight_gsm}
            onChange={(e) => setFormData({...formData, weight_gsm: e.target.value})}
            placeholder="Contoh: 80"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Satuan *
          </label>
          <select
            value={formData.unit_of_measure}
            onChange={(e) => setFormData({...formData, unit_of_measure: e.target.value})}
            className="w-full p-2 border border-gray-300 rounded-md"
            required
          >
            <option value="rim">Rim</option>
            <option value="pack">Pack</option>
            <option value="sheet">Lembar</option>
            <option value="roll">Roll</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Harga Jual
          </label>
          <Input
            type="number"
            value={formData.selling_price}
            onChange={(e) => setFormData({...formData, selling_price: e.target.value})}
            placeholder="Contoh: 50000"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Stok Minimum
          </label>
          <Input
            type="number"
            value={formData.minimum_stock}
            onChange={(e) => setFormData({...formData, minimum_stock: e.target.value})}
            placeholder="Contoh: 10"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex items-center space-x-2 mt-2">
          <input
            type="checkbox"
            checked={formData.is_active}
            onChange={(e) => setFormData({...formData, is_active: e.target.checked})}
            id="is_active"
          />
          <label htmlFor="is_active" className="text-sm text-gray-700">Aktif</label>
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Deskripsi
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData({...formData, description: e.target.value})}
          placeholder="Deskripsi produk..."
          className="w-full p-2 border border-gray-300 rounded-md"
          rows="3"
        />
      </div>
      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Batal
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? (isEdit ? 'Menyimpan...' : 'Membuat...') : (isEdit ? 'Simpan Perubahan' : 'Buat Produk')}
        </Button>
      </div>
    </form>
  )
}

export default Products

