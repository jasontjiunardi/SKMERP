from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from src.models.user import db
from src.models.product import Product, ProductCategory
from sqlalchemy import or_

product_bp = Blueprint('product', __name__)

# Product Categories
@product_bp.route('/product-categories', methods=['GET'])
@jwt_required()
def get_product_categories():
    try:
        categories = ProductCategory.query.all()
        return jsonify({
            'success': True,
            'message': 'Product categories retrieved successfully',
            'data': [category.to_dict() for category in categories]
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Failed to retrieve categories: {str(e)}'
        }), 500

@product_bp.route('/product-categories', methods=['POST'])
@jwt_required()
def create_product_category():
    try:
        data = request.get_json()
        
        if not data.get('name'):
            return jsonify({
                'success': False,
                'message': 'Category name is required'
            }), 400
        
        category = ProductCategory(
            name=data['name'],
            description=data.get('description')
        )
        
        db.session.add(category)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Product category created successfully',
            'data': category.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Failed to create category: {str(e)}'
        }), 500

@product_bp.route('/product-categories/<int:category_id>', methods=['PUT'])
@jwt_required()
def update_product_category(category_id):
    try:
        category = ProductCategory.query.get(category_id)
        if not category:
            return jsonify({
                'success': False,
                'message': 'Category not found'
            }), 404
        
        data = request.get_json()
        
        if 'name' in data:
            category.name = data['name']
        if 'description' in data:
            category.description = data['description']
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Product category updated successfully',
            'data': category.to_dict()
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Failed to update category: {str(e)}'
        }), 500

@product_bp.route('/product-categories/<int:category_id>', methods=['DELETE'])
@jwt_required()
def delete_product_category(category_id):
    try:
        category = ProductCategory.query.get(category_id)
        if not category:
            return jsonify({
                'success': False,
                'message': 'Category not found'
            }), 404
        
        # Check if category has products
        if category.products:
            return jsonify({
                'success': False,
                'message': 'Cannot delete category with existing products'
            }), 400
        
        db.session.delete(category)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Product category deleted successfully'
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Failed to delete category: {str(e)}'
        }), 500

# Products
@product_bp.route('/products', methods=['GET'])
@jwt_required()
def get_products():
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        search = request.args.get('search', '')
        category_id = request.args.get('category_id', type=int)
        is_active = request.args.get('is_active', type=bool)
        
        query = Product.query
        
        # Apply filters
        if search:
            query = query.filter(or_(
                Product.code.ilike(f'%{search}%'),
                Product.name.ilike(f'%{search}%'),
                Product.brand.ilike(f'%{search}%')
            ))
        
        if category_id:
            query = query.filter(Product.category_id == category_id)
        
        if is_active is not None:
            query = query.filter(Product.is_active == is_active)
        
        # Paginate
        products = query.paginate(
            page=page, 
            per_page=per_page, 
            error_out=False
        )
        
        return jsonify({
            'success': True,
            'message': 'Products retrieved successfully',
            'data': {
                'items': [product.to_dict() for product in products.items],
                'pagination': {
                    'page': page,
                    'per_page': per_page,
                    'total': products.total,
                    'pages': products.pages
                }
            }
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Failed to retrieve products: {str(e)}'
        }), 500

@product_bp.route('/products', methods=['POST'])
@jwt_required()
def create_product():
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['code', 'name']
        for field in required_fields:
            if not data.get(field):
                return jsonify({
                    'success': False,
                    'message': f'{field} is required'
                }), 400
        
        # Check if product code already exists
        existing_product = Product.query.filter_by(code=data['code']).first()
        if existing_product:
            return jsonify({
                'success': False,
                'message': 'Product code already exists'
            }), 400
        
        product = Product(
            code=data['code'],
            name=data['name'],
            description=data.get('description'),
            category_id=data.get('category_id'),
            brand=data.get('brand'),
            unit_of_measure=data.get('unit_of_measure'),
            weight_gsm=data.get('weight_gsm'),
            size=data.get('size'),
            cost_price=data.get('cost_price', 0),
            selling_price=data.get('selling_price', 0),
            minimum_stock=data.get('minimum_stock', 0),
            reorder_point=data.get('reorder_point', 0),
            is_active=data.get('is_active', True)
        )
        
        db.session.add(product)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Product created successfully',
            'data': product.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Failed to create product: {str(e)}'
        }), 500

@product_bp.route('/products/<int:product_id>', methods=['GET'])
@jwt_required()
def get_product(product_id):
    try:
        product = Product.query.get(product_id)
        if not product:
            return jsonify({
                'success': False,
                'message': 'Product not found'
            }), 404
        
        return jsonify({
            'success': True,
            'message': 'Product retrieved successfully',
            'data': product.to_dict()
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Failed to retrieve product: {str(e)}'
        }), 500

@product_bp.route('/products/<int:product_id>', methods=['PUT'])
@jwt_required()
def update_product(product_id):
    try:
        product = Product.query.get(product_id)
        if not product:
            return jsonify({
                'success': False,
                'message': 'Product not found'
            }), 404
        
        data = request.get_json()
        
        # Check if code is being changed and if it already exists
        if 'code' in data and data['code'] != product.code:
            existing_product = Product.query.filter_by(code=data['code']).first()
            if existing_product:
                return jsonify({
                    'success': False,
                    'message': 'Product code already exists'
                }), 400
        
        # Update fields
        updatable_fields = [
            'code', 'name', 'description', 'category_id', 'brand',
            'unit_of_measure', 'weight_gsm', 'size', 'cost_price',
            'selling_price', 'minimum_stock', 'reorder_point', 'is_active'
        ]
        
        for field in updatable_fields:
            if field in data:
                setattr(product, field, data[field])
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Product updated successfully',
            'data': product.to_dict()
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Failed to update product: {str(e)}'
        }), 500

@product_bp.route('/products/<int:product_id>', methods=['DELETE'])
@jwt_required()
def delete_product(product_id):
    try:
        product = Product.query.get(product_id)
        if not product:
            return jsonify({
                'success': False,
                'message': 'Product not found'
            }), 404
        
        # Check if product has stock or transactions
        if product.stock_levels or product.stock_movements:
            return jsonify({
                'success': False,
                'message': 'Cannot delete product with existing stock or transactions'
            }), 400
        
        db.session.delete(product)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Product deleted successfully'
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Failed to delete product: {str(e)}'
        }), 500

