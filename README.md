# SKMERP - Sistem ERP Sukamaju Paper

Sistem ERP untuk perusahaan distribusi kertas Sukamaju Paper di Medan, Indonesia.

## Struktur Proyek

```
SKMERP/
├── src/                    # Backend Flask application
│   ├── main.py            # Main Flask application
│   ├── init_db.py         # Database initialization script
│   ├── models/            # Database models
│   └── routes/            # API routes
├── sukamaju_paper_frontend/  # Frontend React application
│   ├── src/               # React source files
│   ├── index.html         # Main HTML file
│   └── package.json       # Node.js dependencies
├── requirements.md        # System requirements
├── database_schema.md     # Database schema documentation
├── api_specification.md   # API endpoints documentation
└── todo.md               # Development tasks and progress
```

## Fitur Utama

- **Manajemen Produk**: Kelola data produk kertas dengan berbagai jenis dan ukuran
- **Manajemen Pelanggan**: Data pelanggan dengan informasi lengkap
- **Manajemen Pemasok**: Data supplier dan vendor
- **Manajemen Inventori**: Tracking stok dan pergerakan barang
- **Sistem Pallet**: Barcode/QR code untuk tracking pallet
- **Penjualan**: Pembuatan sales order dan invoice
- **Pembelian**: Purchase order dan manajemen pembelian
- **Dashboard**: Analytics dan laporan penjualan

## Instalasi dan Setup

### Backend (Flask)

1. Install dependencies:
```bash
pip3 install flask flask-cors flask-jwt-extended flask-sqlalchemy
```

2. Initialize database:
```bash
cd src
python init_db.py
```

3. Run Flask server:
```bash
cd src
python main.py
```

Server akan berjalan di `http://localhost:5001`

### Frontend (React)

1. Install dependencies:
```bash
cd sukamaju_paper_frontend
npm install
```

2. Run development server:
```bash
npm run dev
```

Frontend akan berjalan di `http://localhost:5173`

## Login Default

- Username: `admin`
- Password: `admin123`

## Status Pengembangan

Sistem ini masih dalam tahap pengembangan. Beberapa fitur yang sudah diimplementasikan:

✅ Database schema dan models
✅ Authentication system
✅ Basic CRUD operations
✅ Frontend UI components
✅ Dashboard layout
✅ Product management
✅ Customer management
✅ Supplier management
✅ Pallet management dengan barcode/QR

## Fitur yang Sedang Dikembangkan

🔄 Form submission fixes
🔄 Error handling improvements
🔄 Data filtering and search
🔄 Shipping management
🔄 Print functionality
🔄 Advanced reporting

## Teknologi yang Digunakan

**Backend:**
- Flask (Python web framework)
- SQLAlchemy (ORM)
- SQLite (Database)
- JWT (Authentication)

**Frontend:**
- React.js
- Tailwind CSS
- Lucide Icons
- Recharts (untuk grafik)

## Kontribusi

Proyek ini dikembangkan untuk Sukamaju Paper. Untuk pertanyaan atau kontribusi, silakan hubungi tim pengembang.

