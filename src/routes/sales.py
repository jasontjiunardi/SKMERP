from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from src.models.user import db
from src.models.sales import SalesOrder, SalesOrderItem, Invoice
from src.models.customer import Customer
from src.models.product import Product
from datetime import datetime, date

sales_bp = Blueprint('sales', __name__)

@sales_bp.route('/sales/orders', methods=['GET'])
@jwt_required()
def get_sales_orders():
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        status = request.args.get('status')
        
        query = SalesOrder.query
        
        if status:
            query = query.filter(SalesOrder.status == status)
        
        orders = query.order_by(SalesOrder.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        return jsonify({
            'success': True,
            'message': 'Sales orders retrieved successfully',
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
            'message': f'Failed to retrieve sales orders: {str(e)}'
        }), 500

@sales_bp.route('/sales/orders', methods=['POST'])
@jwt_required()
def create_sales_order():
    try:
        current_user_id = get_jwt_identity()
        data = request.get_json()
        
        required_fields = ['customer_id', 'order_date', 'items']
        for field in required_fields:
            if field not in data:
                return jsonify({
                    'success': False,
                    'message': f'{field} is required'
                }), 400
        
        # Validate customer exists
        customer = Customer.query.get(data['customer_id'])
        if not customer:
            return jsonify({
                'success': False,
                'message': 'Customer not found'
            }), 404
        
        # Generate order number
        order_count = SalesOrder.query.count() + 1
        order_number = f"SO-{datetime.now().year}-{order_count:04d}"
        
        # Calculate totals
        subtotal = 0
        items_data = data['items']
        
        for item in items_data:
            if not all(k in item for k in ['product_id', 'quantity', 'unit_price']):
                return jsonify({
                    'success': False,
                    'message': 'Each item must have product_id, quantity, and unit_price'
                }), 400
            
            # Validate product exists
            product = Product.query.get(item['product_id'])
            if not product:
                return jsonify({
                    'success': False,
                    'message': f'Product with ID {item["product_id"]} not found'
                }), 404
            
            item_total = item['quantity'] * item['unit_price']
            subtotal += item_total
        
        tax_amount = data.get('tax_amount', 0)
        total_amount = subtotal + tax_amount
        
        # Create sales order
        sales_order = SalesOrder(
            order_number=order_number,
            customer_id=data['customer_id'],
            order_date=datetime.strptime(data['order_date'], '%Y-%m-%d').date(),
            delivery_date=datetime.strptime(data['delivery_date'], '%Y-%m-%d').date() if data.get('delivery_date') else None,
            status='draft',
            subtotal=subtotal,
            tax_amount=tax_amount,
            total_amount=total_amount,
            notes=data.get('notes'),
            created_by=current_user_id
        )
        
        db.session.add(sales_order)
        db.session.flush()  # Get the ID
        
        # Create sales order items
        for item in items_data:
            order_item = SalesOrderItem(
                sales_order_id=sales_order.id,
                product_id=item['product_id'],
                quantity=item['quantity'],
                unit_price=item['unit_price'],
                total_price=item['quantity'] * item['unit_price']
            )
            db.session.add(order_item)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Sales order created successfully',
            'data': sales_order.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Failed to create sales order: {str(e)}'
        }), 500

@sales_bp.route('/sales/orders/<int:order_id>', methods=['GET'])
@jwt_required()
def get_sales_order(order_id):
    try:
        order = SalesOrder.query.get(order_id)
        if not order:
            return jsonify({
                'success': False,
                'message': 'Sales order not found'
            }), 404
        
        return jsonify({
            'success': True,
            'message': 'Sales order retrieved successfully',
            'data': order.to_dict()
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Failed to retrieve sales order: {str(e)}'
        }), 500

