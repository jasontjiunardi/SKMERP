from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from src.models.user import db
from src.models.customer import Customer
from sqlalchemy import or_

customer_bp = Blueprint('customer', __name__)

@customer_bp.route('/customers', methods=['GET'])
@jwt_required()
def get_customers():
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        search = request.args.get('search', '')
        
        query = Customer.query
        
        if search:
            query = query.filter(or_(
                Customer.code.ilike(f'%{search}%'),
                Customer.name.ilike(f'%{search}%'),
                Customer.email.ilike(f'%{search}%')
            ))
        
        customers = query.paginate(page=page, per_page=per_page, error_out=False)
        
        return jsonify({
            'success': True,
            'message': 'Customers retrieved successfully',
            'data': {
                'items': [customer.to_dict() for customer in customers.items],
                'pagination': {
                    'page': page,
                    'per_page': per_page,
                    'total': customers.total,
                    'pages': customers.pages
                }
            }
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Failed to retrieve customers: {str(e)}'
        }), 500

@customer_bp.route('/customers', methods=['POST'])
@jwt_required()
def create_customer():
    try:
        data = request.get_json()
        
        required_fields = ['name', 'type']
        for field in required_fields:
            if not data.get(field):
                return jsonify({
                    'success': False,
                    'message': f'{field} is required'
                }), 400
        
        # Auto-generate code if not provided
        customer_code = data.get('code')
        if not customer_code:
            # Generate code based on name
            import re
            name_parts = re.sub(r'[^a-zA-Z0-9\s]', '', data['name']).split()
            code_base = ''.join([part[:3].upper() for part in name_parts[:2]])
            
            # Find next available number
            counter = 1
            while True:
                customer_code = f"{code_base}{counter:03d}"
                existing = Customer.query.filter_by(code=customer_code).first()
                if not existing:
                    break
                counter += 1
        else:
            # Check if provided code already exists
            existing_customer = Customer.query.filter_by(code=customer_code).first()
            if existing_customer:
                return jsonify({
                    'success': False,
                    'message': 'Customer code already exists'
                }), 400
        
        customer = Customer(
            code=customer_code,
            name=data['name'],
            type=data['type'],
            email=data.get('email'),
            phone=data.get('phone'),
            address=data.get('address'),
            city=data.get('city'),
            postal_code=data.get('postal_code'),
            tax_number=data.get('tax_number'),
            credit_limit=data.get('credit_limit', 0),
            payment_terms=data.get('payment_terms', 30),
            notes=data.get('notes'),
            is_active=data.get('is_active', True)
        )
        
        db.session.add(customer)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Customer created successfully',
            'data': customer.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Failed to create customer: {str(e)}'
        }), 500

@customer_bp.route('/customers/<int:customer_id>', methods=['GET'])
@jwt_required()
def get_customer(customer_id):
    try:
        customer = Customer.query.get(customer_id)
        if not customer:
            return jsonify({
                'success': False,
                'message': 'Customer not found'
            }), 404
        
        return jsonify({
            'success': True,
            'message': 'Customer retrieved successfully',
            'data': customer.to_dict()
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Failed to retrieve customer: {str(e)}'
        }), 500

@customer_bp.route('/customers/<int:customer_id>', methods=['PUT'])
@jwt_required()
def update_customer(customer_id):
    try:
        customer = Customer.query.get(customer_id)
        if not customer:
            return jsonify({
                'success': False,
                'message': 'Customer not found'
            }), 404
        
        data = request.get_json()
        
        # Check if code is being changed and if it already exists
        if 'code' in data and data['code'] != customer.code:
            existing_customer = Customer.query.filter_by(code=data['code']).first()
            if existing_customer:
                return jsonify({
                    'success': False,
                    'message': 'Customer code already exists'
                }), 400
        
        # Update fields
        updatable_fields = [
            'code', 'name', 'type', 'email', 'phone', 'address', 'city',
            'postal_code', 'tax_number', 'credit_limit', 'payment_terms', 'is_active'
        ]
        
        for field in updatable_fields:
            if field in data:
                setattr(customer, field, data[field])
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Customer updated successfully',
            'data': customer.to_dict()
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Failed to update customer: {str(e)}'
        }), 500

