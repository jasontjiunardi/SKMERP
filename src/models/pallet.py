from src.models.user import db
from datetime import datetime
import uuid

class Pallet(db.Model):
    __tablename__ = 'pallets'
    
    id = db.Column(db.Integer, primary_key=True)
    pallet_code = db.Column(db.String(50), unique=True, nullable=False)
    barcode = db.Column(db.String(100), unique=True, nullable=False)
    qr_code = db.Column(db.String(100), unique=True, nullable=False)
    product_id = db.Column(db.Integer, db.ForeignKey('products.id'), nullable=False)
    warehouse_id = db.Column(db.Integer, db.ForeignKey('warehouses.id'), nullable=False)
    quantity = db.Column(db.Integer, nullable=False)
    batch_number = db.Column(db.String(50))
    received_date = db.Column(db.Date, nullable=False)
    expiry_date = db.Column(db.Date)
    status = db.Column(db.String(20), default='active')  # active, consumed, damaged
    location = db.Column(db.String(100))  # specific location in warehouse
    notes = db.Column(db.Text)
    created_by = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    product = db.relationship('Product', backref='pallets')
    warehouse = db.relationship('Warehouse', backref='pallets')
    user = db.relationship('User', backref='pallets')

    def __init__(self, **kwargs):
        super(Pallet, self).__init__(**kwargs)
        if not self.pallet_code:
            self.pallet_code = self.generate_pallet_code()
        if not self.barcode:
            self.barcode = self.generate_barcode()
        if not self.qr_code:
            self.qr_code = self.generate_qr_code()

    def generate_pallet_code(self):
        """Generate unique pallet code"""
        timestamp = datetime.now().strftime('%Y%m%d%H%M%S')
        unique_id = str(uuid.uuid4())[:8].upper()
        return f"PLT-{timestamp}-{unique_id}"

    def generate_barcode(self):
        """Generate unique barcode"""
        return f"BC{datetime.now().strftime('%Y%m%d')}{str(uuid.uuid4()).replace('-', '')[:12].upper()}"

    def generate_qr_code(self):
        """Generate unique QR code"""
        return f"QR{datetime.now().strftime('%Y%m%d')}{str(uuid.uuid4()).replace('-', '')[:12].upper()}"

    def __repr__(self):
        return f'<Pallet {self.pallet_code}>'

    def to_dict(self):
        return {
            'id': self.id,
            'pallet_code': self.pallet_code,
            'barcode': self.barcode,
            'qr_code': self.qr_code,
            'product_id': self.product_id,
            'product_code': self.product.code if self.product else None,
            'product_name': self.product.name if self.product else None,
            'warehouse_id': self.warehouse_id,
            'warehouse_code': self.warehouse.code if self.warehouse else None,
            'warehouse_name': self.warehouse.name if self.warehouse else None,
            'quantity': self.quantity,
            'batch_number': self.batch_number,
            'received_date': self.received_date.isoformat() if self.received_date else None,
            'expiry_date': self.expiry_date.isoformat() if self.expiry_date else None,
            'status': self.status,
            'location': self.location,
            'notes': self.notes,
            'created_by': self.created_by,
            'created_by_name': self.user.full_name if self.user else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

class PalletMovement(db.Model):
    __tablename__ = 'pallet_movements'
    
    id = db.Column(db.Integer, primary_key=True)
    pallet_id = db.Column(db.Integer, db.ForeignKey('pallets.id'), nullable=False)
    movement_type = db.Column(db.String(20), nullable=False)  # received, moved, consumed, damaged
    from_location = db.Column(db.String(100))
    to_location = db.Column(db.String(100))
    quantity_moved = db.Column(db.Integer)
    notes = db.Column(db.Text)
    created_by = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    pallet = db.relationship('Pallet', backref='movements')
    user = db.relationship('User', backref='pallet_movements')

    def __repr__(self):
        return f'<PalletMovement {self.movement_type}>'

    def to_dict(self):
        return {
            'id': self.id,
            'pallet_id': self.pallet_id,
            'pallet_code': self.pallet.pallet_code if self.pallet else None,
            'movement_type': self.movement_type,
            'from_location': self.from_location,
            'to_location': self.to_location,
            'quantity_moved': self.quantity_moved,
            'notes': self.notes,
            'created_by': self.created_by,
            'created_by_name': self.user.full_name if self.user else None,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

