from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from src.models.user import db
from src.models.purchase import PurchaseOrder, PurchaseOrderItem
from src.models.supplier import Supplier
from datetime import datetime

purchase_bp = Blueprint('purchase', __name__)

@purchase_bp.route('/purchases/orders', methods=['GET'])
@jwt_required()
def get_purchase_orders():
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        status = request.args.get('status')
        
        query = PurchaseOrder.query
        
        if status:
            query = query.filter(PurchaseOrder.status == status)
        
        orders = query.order_by(PurchaseOrder.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        return jsonify({
            'success': True,
            'message': 'Purchase orders retrieved successfully',
            'data': {
                'items': [order.to_dict() for order in orders.items],
                'pagination': {
                    'page': page,
                    'per_page': per_page,
                    'total': orders.total,
                    'pages': orders.pages
                }
            }
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Failed to retrieve purchase orders: {str(e)}'
        }), 500

@purchase_bp.route('/purchases/orders', methods=['POST'])
@jwt_required()
def create_purchase_order():
    try:
        current_user_id = get_jwt_identity()
        data = request.get_json()
        
        required_fields = ['supplier_id', 'order_date', 'items']
        for field in required_fields:
            if field not in data:
                return jsonify({
                    'success': False,
                    'message': f'{field} is required'
                }), 400
        
        # Validate supplier exists
        supplier = Supplier.query.get(data['supplier_id'])
        if not supplier:
            return jsonify({
                'success': False,
                'message': 'Supplier not found'
            }), 404
        
        # Generate order number
        order_count = PurchaseOrder.query.count() + 1
        order_number = f"PO-{datetime.now().year}-{order_count:04d}"
        
        # Calculate totals
        subtotal = 0
        items_data = data['items']
        
        for item in items_data:
            if not all(k in item for k in ['product_id', 'quantity', 'unit_price']):
                return jsonify({
                    'success': False,
                    'message': 'Each item must have product_id, quantity, and unit_price'
                }), 400
            
            item_total = item['quantity'] * item['unit_price']
            subtotal += item_total
        
        tax_amount = data.get('tax_amount', 0)
        total_amount = subtotal + tax_amount
        
        # Create purchase order
        purchase_order = PurchaseOrder(
            order_number=order_number,
            supplier_id=data['supplier_id'],
            order_date=datetime.strptime(data['order_date'], '%Y-%m-%d').date(),
            expected_date=datetime.strptime(data['expected_date'], '%Y-%m-%d').date() if data.get('expected_date') else None,
            status='draft',
            subtotal=subtotal,
            tax_amount=tax_amount,
            total_amount=total_amount,
            notes=data.get('notes'),
            created_by=current_user_id
        )
        
        db.session.add(purchase_order)
        db.session.flush()  # Get the ID
        
        # Create purchase order items
        for item in items_data:
            order_item = PurchaseOrderItem(
                purchase_order_id=purchase_order.id,
                product_id=item['product_id'],
                quantity=item['quantity'],
                unit_price=item['unit_price'],
                total_price=item['quantity'] * item['unit_price']
            )
            db.session.add(order_item)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Purchase order created successfully',
            'data': purchase_order.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Failed to create purchase order: {str(e)}'
        }), 500

