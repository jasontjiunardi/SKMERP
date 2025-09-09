from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from src.models.user import db
from src.models.pallet import Pallet, PalletMovement
from src.models.product import Product
from src.models.inventory import Warehouse, StockLevel, StockMovement
from sqlalchemy import or_
from datetime import datetime

pallet_bp = Blueprint('pallet', __name__)

@pallet_bp.route('/pallets', methods=['GET'])
@jwt_required()
def get_pallets():
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        search = request.args.get('search', '')
        warehouse_id = request.args.get('warehouse_id', type=int)
        status = request.args.get('status')
        
        query = Pallet.query
        
        # Apply filters
        if search:
            query = query.join(Product).filter(or_(
                Pallet.pallet_code.ilike(f'%{search}%'),
                Pallet.barcode.ilike(f'%{search}%'),
                Pallet.qr_code.ilike(f'%{search}%'),
                Product.name.ilike(f'%{search}%'),
                Product.code.ilike(f'%{search}%')
            ))
        
        if warehouse_id:
            query = query.filter(Pallet.warehouse_id == warehouse_id)
        
        if status:
            query = query.filter(Pallet.status == status)
        
        # Order by created_at desc
        query = query.order_by(Pallet.created_at.desc())
        
        # Paginate
        pallets = query.paginate(
            page=page, 
            per_page=per_page, 
            error_out=False
        )
        
        return jsonify({
            'success': True,
            'message': 'Pallet berhasil diambil',
            'data': {
                'items': [pallet.to_dict() for pallet in pallets.items],
                'pagination': {
                    'page': page,
                    'per_page': per_page,
                    'total': pallets.total,
                    'pages': pallets.pages
                }
            }
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Gagal mengambil data pallet: {str(e)}'
        }), 500

@pallet_bp.route('/pallets', methods=['POST'])
@jwt_required()
def create_pallet():
    try:
        current_user_id = get_jwt_identity()
        data = request.get_json()
        
        required_fields = ['product_id', 'warehouse_id', 'quantity', 'received_date']
        for field in required_fields:
            if field not in data:
                return jsonify({
                    'success': False,
                    'message': f'{field} diperlukan'
                }), 400
        
        # Validate product and warehouse exist
        product = Product.query.get(data['product_id'])
        warehouse = Warehouse.query.get(data['warehouse_id'])
        
        if not product:
            return jsonify({
                'success': False,
                'message': 'Produk tidak ditemukan'
            }), 404
        
        if not warehouse:
            return jsonify({
                'success': False,
                'message': 'Gudang tidak ditemukan'
            }), 404
        
        # Create pallet
        pallet = Pallet(
            product_id=data['product_id'],
            warehouse_id=data['warehouse_id'],
            quantity=data['quantity'],
            batch_number=data.get('batch_number'),
            received_date=datetime.strptime(data['received_date'], '%Y-%m-%d').date(),
            expiry_date=datetime.strptime(data['expiry_date'], '%Y-%m-%d').date() if data.get('expiry_date') else None,
            location=data.get('location'),
            notes=data.get('notes'),
            created_by=current_user_id
        )
        
        db.session.add(pallet)
        db.session.flush()  # Get the ID
        
        # Update stock levels
        stock_level = StockLevel.query.filter_by(
            product_id=data['product_id'],
            warehouse_id=data['warehouse_id']
        ).first()
        
        if not stock_level:
            stock_level = StockLevel(
                product_id=data['product_id'],
                warehouse_id=data['warehouse_id'],
                quantity=0
            )
            db.session.add(stock_level)
        
        stock_level.quantity += data['quantity']
        
        # Create stock movement
        stock_movement = StockMovement(
            product_id=data['product_id'],
            warehouse_id=data['warehouse_id'],
            movement_type='in',
            quantity=data['quantity'],
            reference_type='pallet_received',
            reference_id=pallet.id,
            notes=f'Pallet diterima: {pallet.pallet_code}',
            created_by=current_user_id
        )
        
        # Create pallet movement
        pallet_movement = PalletMovement(
            pallet_id=pallet.id,
            movement_type='received',
            to_location=data.get('location'),
            quantity_moved=data['quantity'],
            notes=f'Pallet diterima di gudang {warehouse.name}',
            created_by=current_user_id
        )
        
        db.session.add(stock_movement)
        db.session.add(pallet_movement)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Pallet berhasil dibuat',
            'data': pallet.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Gagal membuat pallet: {str(e)}'
        }), 500

@pallet_bp.route('/pallets/scan/<code>', methods=['GET'])
@jwt_required()
def scan_pallet(code):
    try:
        # Search by barcode or QR code
        pallet = Pallet.query.filter(or_(
            Pallet.barcode == code,
            Pallet.qr_code == code,
            Pallet.pallet_code == code
        )).first()
        
        if not pallet:
            return jsonify({
                'success': False,
                'message': 'Pallet tidak ditemukan dengan kode tersebut'
            }), 404
        
        return jsonify({
            'success': True,
            'message': 'Pallet berhasil ditemukan',
            'data': pallet.to_dict()
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Gagal memindai pallet: {str(e)}'
        }), 500

@pallet_bp.route('/pallets/<int:pallet_id>', methods=['GET'])
@jwt_required()
def get_pallet(pallet_id):
    try:
        pallet = Pallet.query.get(pallet_id)
        if not pallet:
            return jsonify({
                'success': False,
                'message': 'Pallet tidak ditemukan'
            }), 404
        
        return jsonify({
            'success': True,
            'message': 'Pallet berhasil diambil',
            'data': pallet.to_dict()
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Gagal mengambil data pallet: {str(e)}'
        }), 500

@pallet_bp.route('/pallets/<int:pallet_id>', methods=['PUT'])
@jwt_required()
def update_pallet(pallet_id):
    try:
        current_user_id = get_jwt_identity()
        pallet = Pallet.query.get(pallet_id)
        if not pallet:
            return jsonify({
                'success': False,
                'message': 'Pallet tidak ditemukan'
            }), 404
        
        data = request.get_json()
        old_quantity = pallet.quantity
        
        # Update fields
        updatable_fields = [
            'quantity', 'batch_number', 'expiry_date', 'status', 'location', 'notes'
        ]
        
        for field in updatable_fields:
            if field in data:
                if field == 'expiry_date' and data[field]:
                    setattr(pallet, field, datetime.strptime(data[field], '%Y-%m-%d').date())
                else:
                    setattr(pallet, field, data[field])
        
        # If quantity changed, update stock levels
        if 'quantity' in data and data['quantity'] != old_quantity:
            quantity_diff = data['quantity'] - old_quantity
            
            stock_level = StockLevel.query.filter_by(
                product_id=pallet.product_id,
                warehouse_id=pallet.warehouse_id
            ).first()
            
            if stock_level:
                stock_level.quantity += quantity_diff
                
                # Create stock movement for quantity adjustment
                stock_movement = StockMovement(
                    product_id=pallet.product_id,
                    warehouse_id=pallet.warehouse_id,
                    movement_type='adjustment',
                    quantity=quantity_diff,
                    reference_type='pallet_adjustment',
                    reference_id=pallet.id,
                    notes=f'Penyesuaian kuantitas pallet {pallet.pallet_code}: {old_quantity} → {data["quantity"]}',
                    created_by=current_user_id
                )
                db.session.add(stock_movement)
                
                # Create pallet movement
                pallet_movement = PalletMovement(
                    pallet_id=pallet.id,
                    movement_type='adjusted',
                    quantity_moved=quantity_diff,
                    notes=f'Kuantitas disesuaikan dari {old_quantity} ke {data["quantity"]}',
                    created_by=current_user_id
                )
                db.session.add(pallet_movement)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Pallet berhasil diperbarui',
            'data': pallet.to_dict()
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Gagal memperbarui pallet: {str(e)}'
        }), 500

@pallet_bp.route('/pallets/<int:pallet_id>/movements', methods=['GET'])
@jwt_required()
def get_pallet_movements(pallet_id):
    try:
        pallet = Pallet.query.get(pallet_id)
        if not pallet:
            return jsonify({
                'success': False,
                'message': 'Pallet tidak ditemukan'
            }), 404
        
        movements = PalletMovement.query.filter_by(pallet_id=pallet_id).order_by(
            PalletMovement.created_at.desc()
        ).all()
        
        return jsonify({
            'success': True,
            'message': 'Riwayat pergerakan pallet berhasil diambil',
            'data': [movement.to_dict() for movement in movements]
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Gagal mengambil riwayat pergerakan: {str(e)}'
        }), 500

@pallet_bp.route('/pallets/<int:pallet_id>/move', methods=['POST'])
@jwt_required()
def move_pallet(pallet_id):
    try:
        current_user_id = get_jwt_identity()
        pallet = Pallet.query.get(pallet_id)
        if not pallet:
            return jsonify({
                'success': False,
                'message': 'Pallet tidak ditemukan'
            }), 404
        
        data = request.get_json()
        
        if 'to_location' not in data:
            return jsonify({
                'success': False,
                'message': 'Lokasi tujuan diperlukan'
            }), 400
        
        from_location = pallet.location
        to_location = data['to_location']
        
        # Update pallet location
        pallet.location = to_location
        
        # Create pallet movement
        pallet_movement = PalletMovement(
            pallet_id=pallet.id,
            movement_type='moved',
            from_location=from_location,
            to_location=to_location,
            notes=data.get('notes', f'Pallet dipindah dari {from_location or "lokasi tidak diketahui"} ke {to_location}'),
            created_by=current_user_id
        )
        
        db.session.add(pallet_movement)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Pallet berhasil dipindahkan',
            'data': pallet.to_dict()
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Gagal memindahkan pallet: {str(e)}'
        }), 500

@pallet_bp.route('/pallets/generate-codes', methods=['POST'])
@jwt_required()
def generate_pallet_codes():
    try:
        data = request.get_json()
        count = data.get('count', 1)
        
        if count > 100:
            return jsonify({
                'success': False,
                'message': 'Maksimal 100 kode dapat dibuat sekaligus'
            }), 400
        
        codes = []
        for i in range(count):
            pallet = Pallet()
            codes.append({
                'pallet_code': pallet.generate_pallet_code(),
                'barcode': pallet.generate_barcode(),
                'qr_code': pallet.generate_qr_code()
            })
        
        return jsonify({
            'success': True,
            'message': f'{count} kode pallet berhasil dibuat',
            'data': codes
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Gagal membuat kode pallet: {str(e)}'
        }), 500

