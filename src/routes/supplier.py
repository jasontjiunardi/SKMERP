from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from src.models.user import db
from src.models.supplier import Supplier
from sqlalchemy import or_

supplier_bp = Blueprint('supplier', __name__)

@supplier_bp.route('/suppliers', methods=['GET'])
@jwt_required()
def get_suppliers():
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        search = request.args.get('search', '')
        
        query = Supplier.query
        
        if search:
            query = query.filter(or_(
                Supplier.code.ilike(f'%{search}%'),
                Supplier.name.ilike(f'%{search}%'),
                Supplier.email.ilike(f'%{search}%')
            ))
        
        suppliers = query.paginate(page=page, per_page=per_page, error_out=False)
        
        return jsonify({
            'success': True,
            'message': 'Suppliers retrieved successfully',
            'data': {
                'items': [supplier.to_dict() for supplier in suppliers.items],
                'pagination': {
                    'page': page,
                    'per_page': per_page,
                    'total': suppliers.total,
                    'pages': suppliers.pages
                }
            }
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Failed to retrieve suppliers: {str(e)}'
        }), 500

@supplier_bp.route('/suppliers', methods=['POST'])
@jwt_required()
def create_supplier():
    try:
        data = request.get_json()
        
        required_fields = ['name']
        for field in required_fields:
            if not data.get(field):
                return jsonify({
                    'success': False,
                    'message': f'{field} is required'
                }), 400
        
        # Auto-generate code if not provided
        supplier_code = data.get('code')
        if not supplier_code:
            # Generate code based on name
            import re
            name_parts = re.sub(r'[^a-zA-Z0-9\s]', '', data['name']).split()
            code_base = ''.join([part[:3].upper() for part in name_parts[:2]])
            
            # Find next available number
            counter = 1
            while True:
                supplier_code = f"SUP{code_base}{counter:03d}"
                existing = Supplier.query.filter_by(code=supplier_code).first()
                if not existing:
                    break
                counter += 1
        else:
            # Check if provided code already exists
            existing_supplier = Supplier.query.filter_by(code=supplier_code).first()
            if existing_supplier:
                return jsonify({
                    'success': False,
                    'message': 'Supplier code already exists'
                }), 400
        
        supplier = Supplier(
            code=supplier_code,
            name=data['name'],
            email=data.get('email'),
            phone=data.get('phone'),
            address=data.get('address'),
            city=data.get('city'),
            postal_code=data.get('postal_code'),
            tax_number=data.get('tax_number'),
            payment_terms=data.get('payment_terms', 30),
            is_active=data.get('is_active', True)
        )
        
        db.session.add(supplier)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Supplier created successfully',
            'data': supplier.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Failed to create supplier: {str(e)}'
        }), 500

