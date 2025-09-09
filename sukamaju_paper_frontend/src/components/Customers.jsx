import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Plus, Search, Users, Phone, Mail, MapPin } from 'lucide-react'

const Customers = () => {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [sortBy, setSortBy] = useState('name')
  const [sortOrder, setSortOrder] = useState('asc')

  useEffect(() => {
    fetchCustomers()
  }, [])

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
    } finally {
      setLoading(false)
    }
  }

  const filteredAndSortedCustomers = customers
    .filter(customer =>
      customer.name?.toLowerCase().includes(search.toLowerCase()) ||
      customer.code?.toLowerCase().includes(search.toLowerCase()) ||
      customer.email?.toLowerCase().includes(search.toLowerCase()) ||
      customer.phone?.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      const aValue = a[sortBy] || ''
      const bValue = b[sortBy] || ''
      if (sortOrder === 'asc') {
        return aValue.localeCompare(bValue)
      } else {
        return bValue.localeCompare(aValue)
      }
    })

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Memuat data pelanggan...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Manajemen Pelanggan</h1>
          <p className="text-gray-600">Kelola data pelanggan dan kontak</p>
        </div>
        <Button 
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="flex items-center"
        >
          <Plus className="h-4 w-4 mr-2" />
          Tambah Pelanggan
        </Button>
      </div>

      {/* Create Form */}
      {showCreateForm && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="flex items-center text-green-900">
              <Plus className="h-5 w-5 mr-2" />
              Tambah Pelanggan Baru
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CreateCustomerForm 
              onSuccess={() => {
                fetchCustomers()
                setShowCreateForm(false)
              }}
              onCancel={() => setShowCreateForm(false)}
            />
          </CardContent>
        </Card>
      )}

      {/* Search and Sort */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex space-x-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Cari pelanggan berdasarkan nama, kode, email, atau telepon..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex space-x-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="p-2 border border-gray-300 rounded-md"
              >
                <option value="name">Nama</option>
                <option value="code">Kode</option>
                <option value="email">Email</option>
                <option value="created_at">Tanggal Dibuat</option>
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

      {/* Customers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAndSortedCustomers.map((customer) => (
          <Card key={customer.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center justify-between">
                <Users className="h-8 w-8 text-blue-600" />
                <Badge variant={customer.is_active ? "default" : "secondary"}>
                  {customer.is_active ? "Aktif" : "Tidak Aktif"}
                </Badge>
              </div>
              <CardTitle className="text-lg">{customer.name}</CardTitle>
              <CardDescription>Kode: {customer.code}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {customer.email && (
                  <div className="flex items-center space-x-2">
                    <Mail className="h-4 w-4 text-gray-500" />
                    <span className="text-sm">{customer.email}</span>
                  </div>
                )}
                {customer.phone && (
                  <div className="flex items-center space-x-2">
                    <Phone className="h-4 w-4 text-gray-500" />
                    <span className="text-sm">{customer.phone}</span>
                  </div>
                )}
                {customer.address && (
                  <div className="flex items-start space-x-2">
                    <MapPin className="h-4 w-4 text-gray-500 mt-0.5" />
                    <span className="text-sm">{customer.address}</span>
                  </div>
                )}
                <div className="pt-2 border-t">
                  <div className="text-xs text-gray-500">
                    Bergabung: {new Date(customer.created_at).toLocaleDateString('id-ID')}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredAndSortedCustomers.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Tidak ada pelanggan ditemukan</h3>
            <p className="text-gray-600">Coba ubah kata kunci pencarian atau tambah pelanggan baru.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// Create Customer Form Component
const CreateCustomerForm = ({ onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    type: 'company',
    email: '',
    phone: '',
    address: '',
    city: '',
    postal_code: '',
    tax_number: '',
    credit_limit: '',
    payment_terms: '30',
    notes: ''
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    // Validation
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      alert('Format email tidak valid')
      setLoading(false)
      return
    }

    if (formData.phone && !/^[0-9+\-\s()]{8,15}$/.test(formData.phone)) {
      alert('Format nomor telepon tidak valid (8-15 digit)')
      setLoading(false)
      return
    }

    if (formData.tax_number && !/^\d{2}\.\d{3}\.\d{3}\.\d{1}-\d{3}\.\d{3}$/.test(formData.tax_number)) {
      alert('Format NPWP tidak valid (contoh: 01.234.567.8-901.000)')
      setLoading(false)
      return
    }

    try {
      const token = localStorage.getItem('token')
      // Convert credit_limit and payment_terms to numbers before sending
      const payload = {
        ...formData,
        credit_limit: formData.credit_limit ? Number(formData.credit_limit) : 0,
        payment_terms: formData.payment_terms ? Number(formData.payment_terms) : 30
      }
      const response = await fetch('/api/v1/customers', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })
      
      const data = await response.json()
      if (data.success) {
        alert('Pelanggan berhasil dibuat!')
        onSuccess()
      } else {
        alert(data.message)
      }
    } catch (error) {
      console.error('Error creating customer:', error)
      alert('Gagal membuat pelanggan')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="name">Nama Pelanggan *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
            placeholder="Contoh: PT Maju Jaya"
            required
          />
        </div>
        <div>
          <Label htmlFor="code">Kode Pelanggan</Label>
          <Input
            id="code"
            value={formData.code}
            onChange={(e) => setFormData({...formData, code: e.target.value})}
            placeholder="Contoh: CUST001 (opsional)"
          />
        </div>
        <div>
          <Label htmlFor="type">Tipe Pelanggan *</Label>
          <select
            id="type"
            value={formData.type}
            onChange={(e) => setFormData({...formData, type: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="company">Perusahaan</option>
            <option value="individual">Perorangan</option>
          </select>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
            placeholder="email@contoh.com"
          />
        </div>
        <div>
          <Label htmlFor="phone">Telepon</Label>
          <Input
            id="phone"
            value={formData.phone}
            onChange={(e) => setFormData({...formData, phone: e.target.value})}
            placeholder="081234567890"
          />
        </div>
      </div>
      
      <div>
        <Label htmlFor="address">Alamat</Label>
        <Textarea
          id="address"
          value={formData.address}
          onChange={(e) => setFormData({...formData, address: e.target.value})}
          placeholder="Alamat lengkap pelanggan..."
          rows="3"
        />
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="city">Kota</Label>
          <Input
            id="city"
            value={formData.city}
            onChange={(e) => setFormData({...formData, city: e.target.value})}
            placeholder="Medan"
          />
        </div>
        <div>
          <Label htmlFor="postal_code">Kode Pos</Label>
          <Input
            id="postal_code"
            value={formData.postal_code}
            onChange={(e) => setFormData({...formData, postal_code: e.target.value})}
            placeholder="20111"
          />
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="tax_number">NPWP</Label>
          <Input
            id="tax_number"
            value={formData.tax_number}
            onChange={(e) => setFormData({...formData, tax_number: e.target.value})}
            placeholder="01.234.567.8-901.000"
          />
        </div>
        <div>
          <Label htmlFor="contact_person">Kontak Person</Label>
          <Input
            id="contact_person"
            value={formData.contact_person}
            onChange={(e) => setFormData({...formData, contact_person: e.target.value})}
            placeholder="Nama kontak utama"
          />
        </div>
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
          {loading ? 'Membuat...' : 'Buat Pelanggan'}
        </Button>
      </div>
    </form>
  )
}

export default Customers

