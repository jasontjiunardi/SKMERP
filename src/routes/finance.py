from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from src.models.user import db
from src.models.finance import Payment
from src.models.sales import Invoice
from src.models.purchase import PurchaseInvoice

finance_bp = Blueprint('finance', __name__)

@finance_bp.route('/finance/payments', methods=['GET'])
@jwt_required()
def get_payments():
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        payment_type = request.args.get('payment_type')
        
        query = Payment.query
        
        if payment_type:
            query = query.filter(Payment.payment_type == payment_type)
        
        payments = query.order_by(Payment.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        return jsonify({
            'success': True,
            'message': 'Pembayaran berhasil diambil',
            'data': {
                'items': [payment.to_dict() for payment in payments.items],
                'pagination': {
                    'page': page,
                    'per_page': per_page,
                    'total': payments.total,
                    'pages': payments.pages
                }
            }
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Gagal mengambil data pembayaran: {str(e)}'
        }), 500

@finance_bp.route('/finance/payments', methods=['POST'])
@jwt_required()
def create_payment():
    try:
        data = request.get_json()
        
        required_fields = ['payment_type', 'reference_type', 'reference_id', 'payment_date', 'amount']
        for field in required_fields:
            if field not in data:
                return jsonify({
                    'success': False,
                    'message': f'{field} diperlukan'
                }), 400
        
        # Generate payment number
        payment_count = Payment.query.count() + 1
        payment_number = f"PAY-{payment_count:06d}"
        
        payment = Payment(
            payment_number=payment_number,
            payment_type=data['payment_type'],
            reference_type=data['reference_type'],
            reference_id=data['reference_id'],
            payment_date=data['payment_date'],
            amount=data['amount'],
            payment_method=data.get('payment_method'),
            notes=data.get('notes'),
            created_by=1  # Should be current user
        )
        
        db.session.add(payment)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Pembayaran berhasil dicatat',
            'data': payment.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'message': f'Gagal mencatat pembayaran: {str(e)}'
        }), 500

