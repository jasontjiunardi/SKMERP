from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from src.models.user import db
from src.models.inventory import Warehouse, StockLevel, StockMovement
from src.models.product import Product
from sqlalchemy import or_

inventory_bp = Blueprint('inventory', __name__)

# Warehouses
@inventory_bp.route('/warehouses', methods=['GET'])
@jwt_required()
def get_warehouses():
    try:
        warehouses = Warehouse.query.filter_by(is_active=True).all()
        return jsonify({
            'success': True,
            'message': 'Warehouses retrieved successfully',
            'data': [warehouse.to_dict() for warehouse in warehouses]
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Failed to retrieve warehouses: {str(e)}'
        }), 500

@inventory_bp.route('/warehouses', methods=['POST'])
@jwt_required()
def create_warehouse():
    try:
        data = request.get_json()
        
        required_fields = ['code', 'name']
        for field in required_fields:
            if not data.get(field):
                return jsonify({
                    'success': False,
                    'message': f'{field} is required'
                }), 400
        
        # Check if warehouse code already exists
        existing_warehouse = Warehouse.query.filter_by(code=data['code']).first()
        if existing_warehouse:
            return jsonify({
                'success': False,
                'message': 'Warehouse code already exists'
            }), 400
        
        warehouse = Warehouse(
            code=data['code'],
            name=data['name'],
            address=data.get('address'),
            is_active=data.get('is_active', True)
        )
        
        db.session.add(warehouse)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Warehouse created successfully',
            'data': warehouse.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Failed to create warehouse: {str(e)}'
        }), 500

# Stock Levels
@inventory_bp.route('/inventory/stock-levels', methods=['GET'])
@jwt_required()
def get_stock_levels():
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        search = request.args.get('search', '')
        warehouse_id = request.args.get('warehouse_id', type=int)
        low_stock = request.args.get('low_stock', type=bool)
        
        query = db.session.query(StockLevel).join(Product)
        
        # Apply filters
        if search:
            query = query.filter(or_(
                Product.code.ilike(f'%{search}%'),
                Product.name.ilike(f'%{search}%')
            ))
        
        if warehouse_id:
            query = query.filter(StockLevel.warehouse_id == warehouse_id)
        
        if low_stock:
            query = query.filter(StockLevel.quantity <= Product.minimum_stock)
        
        # Paginate
        stock_levels = query.paginate(
            page=page, 
            per_page=per_page, 
            error_out=False
        )
        
        return jsonify({
            'success': True,
            'message': 'Stock levels retrieved successfully',
            'data': {
                'items': [stock.to_dict() for stock in stock_levels.items],
                'pagination': {
                    'page': page,
                    'per_page': per_page,
                    'total': stock_levels.total,
                    'pages': stock_levels.pages
                }
            }
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Failed to retrieve stock levels: {str(e)}'
        }), 500

# Stock Movements
@inventory_bp.route('/inventory/stock-movements', methods=['GET'])
@jwt_required()
def get_stock_movements():
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        product_id = request.args.get('product_id', type=int)
        warehouse_id = request.args.get('warehouse_id', type=int)
        movement_type = request.args.get('movement_type')
        
        query = StockMovement.query
        
        # Apply filters
        if product_id:
            query = query.filter(StockMovement.product_id == product_id)
        
        if warehouse_id:
            query = query.filter(StockMovement.warehouse_id == warehouse_id)
        
        if movement_type:
            query = query.filter(StockMovement.movement_type == movement_type)
        
        # Order by created_at desc
        query = query.order_by(StockMovement.created_at.desc())
        
        # Paginate
        movements = query.paginate(
            page=page, 
            per_page=per_page, 
            error_out=False
        )
        
        return jsonify({
            'success': True,
            'message': 'Stock movements retrieved successfully',
            'data': {
                'items': [movement.to_dict() for movement in movements.items],
                'pagination': {
                    'page': page,
                    'per_page': per_page,
                    'total': movements.total,
                    'pages': movements.pages
                }
            }
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Failed to retrieve stock movements: {str(e)}'
        }), 500

# Stock Adjustment
@inventory_bp.route('/inventory/stock-adjustment', methods=['POST'])
@jwt_required()
def create_stock_adjustment():
    try:
        current_user_id = get_jwt_identity()
        data = request.get_json()
        
        required_fields = ['product_id', 'warehouse_id', 'quantity', 'movement_type']
        for field in required_fields:
            if field not in data:
                return jsonify({
                    'success': False,
                    'message': f'{field} is required'
                }), 400
        
        product_id = data['product_id']
        warehouse_id = data['warehouse_id']
        quantity = data['quantity']
        movement_type = data['movement_type']  # 'in', 'out', 'adjustment'
        notes = data.get('notes', '')
        
        # Validate product and warehouse exist
        product = Product.query.get(product_id)
        warehouse = Warehouse.query.get(warehouse_id)
        
        if not product:
            return jsonify({
                'success': False,
                'message': 'Product not found'
            }), 404
        
        if not warehouse:
            return jsonify({
                'success': False,
                'message': 'Warehouse not found'
            }), 404
        
        # Get or create stock level
        stock_level = StockLevel.query.filter_by(
            product_id=product_id,
            warehouse_id=warehouse_id
        ).first()
        
        if not stock_level:
            stock_level = StockLevel(
                product_id=product_id,
                warehouse_id=warehouse_id,
                quantity=0
            )
            db.session.add(stock_level)
        
        # Calculate new quantity
        if movement_type == 'in':
            new_quantity = stock_level.quantity + quantity
        elif movement_type == 'out':
            if stock_level.quantity < quantity:
                return jsonify({
                    'success': False,
                    'message': 'Insufficient stock'
                }), 400
            new_quantity = stock_level.quantity - quantity
        elif movement_type == 'adjustment':
            new_quantity = quantity
        else:
            return jsonify({
                'success': False,
                'message': 'Invalid movement type'
            }), 400
        
        # Update stock level
        old_quantity = stock_level.quantity
        stock_level.quantity = new_quantity
        
        # Create stock movement record
        movement = StockMovement(
            product_id=product_id,
            warehouse_id=warehouse_id,
            movement_type=movement_type,
            quantity=quantity if movement_type != 'adjustment' else (new_quantity - old_quantity),
            reference_type='adjustment',
            notes=notes,
            created_by=current_user_id
        )
        
        db.session.add(movement)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Stock adjustment completed successfully',
            'data': {
                'stock_level': stock_level.to_dict(),
                'movement': movement.to_dict()
            }
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Failed to adjust stock: {str(e)}'
        }), 500

# Stock Transfer
@inventory_bp.route('/inventory/stock-transfer', methods=['POST'])
@jwt_required()
def create_stock_transfer():
    try:
        current_user_id = get_jwt_identity()
        data = request.get_json()
        
        required_fields = ['product_id', 'from_warehouse_id', 'to_warehouse_id', 'quantity']
        for field in required_fields:
            if field not in data:
                return jsonify({
                    'success': False,
                    'message': f'{field} is required'
                }), 400
        
        product_id = data['product_id']
        from_warehouse_id = data['from_warehouse_id']
        to_warehouse_id = data['to_warehouse_id']
        quantity = data['quantity']
        notes = data.get('notes', '')
        
        if from_warehouse_id == to_warehouse_id:
            return jsonify({
                'success': False,
                'message': 'Source and destination warehouses cannot be the same'
            }), 400
        
        # Validate product and warehouses exist
        product = Product.query.get(product_id)
        from_warehouse = Warehouse.query.get(from_warehouse_id)
        to_warehouse = Warehouse.query.get(to_warehouse_id)
        
        if not product or not from_warehouse or not to_warehouse:
            return jsonify({
                'success': False,
                'message': 'Product or warehouse not found'
            }), 404
        
        # Get source stock level
        from_stock = StockLevel.query.filter_by(
            product_id=product_id,
            warehouse_id=from_warehouse_id
        ).first()
        
        if not from_stock or from_stock.quantity < quantity:
            return jsonify({
                'success': False,
                'message': 'Insufficient stock in source warehouse'
            }), 400
        
        # Get or create destination stock level
        to_stock = StockLevel.query.filter_by(
            product_id=product_id,
            warehouse_id=to_warehouse_id
        ).first()
        
        if not to_stock:
            to_stock = StockLevel(
                product_id=product_id,
                warehouse_id=to_warehouse_id,
                quantity=0
            )
            db.session.add(to_stock)
        
        # Update stock levels
        from_stock.quantity -= quantity
        to_stock.quantity += quantity
        
        # Create movement records
        out_movement = StockMovement(
            product_id=product_id,
            warehouse_id=from_warehouse_id,
            movement_type='out',
            quantity=quantity,
            reference_type='transfer',
            notes=f'Transfer to {to_warehouse.name}: {notes}',
            created_by=current_user_id
        )
        
        in_movement = StockMovement(
            product_id=product_id,
            warehouse_id=to_warehouse_id,
            movement_type='in',
            quantity=quantity,
            reference_type='transfer',
            notes=f'Transfer from {from_warehouse.name}: {notes}',
            created_by=current_user_id
        )
        
        db.session.add(out_movement)
        db.session.add(in_movement)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Stock transfer completed successfully',
            'data': {
                'from_stock': from_stock.to_dict(),
                'to_stock': to_stock.to_dict(),
                'movements': [out_movement.to_dict(), in_movement.to_dict()]
            }
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Failed to transfer stock: {str(e)}'
        }), 500

