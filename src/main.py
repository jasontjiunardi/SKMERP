import os
import sys
# DON'T CHANGE THIS !!!
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from flask import Flask, send_from_directory
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from src.models.user import db
from src.models.product import ProductCategory, Product
from src.models.inventory import Warehouse, StockLevel, StockMovement
from src.models.customer import Customer
from src.models.supplier import Supplier
from src.models.sales import SalesOrder, SalesOrderItem, Invoice
from src.models.purchase import PurchaseOrder, PurchaseOrderItem, PurchaseInvoice
from src.models.finance import ChartOfAccounts, JournalEntry, JournalEntryLine, Payment
from src.models.pallet import Pallet, PalletMovement

# Import routes
from src.routes.user import user_bp
from src.routes.auth import auth_bp
from src.routes.product import product_bp
from src.routes.inventory import inventory_bp
from src.routes.customer import customer_bp
from src.routes.supplier import supplier_bp
from src.routes.sales import sales_bp
from src.routes.purchase import purchase_bp
from src.routes.finance import finance_bp
from src.routes.dashboard import dashboard_bp
from src.routes.pallet import pallet_bp

app = Flask(__name__, static_folder=os.path.join(os.path.dirname(__file__), 'static'))
app.config['SECRET_KEY'] = 'sukamaju-paper-erp-secret-key-2025'
app.config['JWT_SECRET_KEY'] = 'sukamaju-paper-jwt-secret-key-2025'

# Enable CORS for all routes
CORS(app, origins="*")

# Initialize JWT
jwt = JWTManager(app)

# Register blueprints
app.register_blueprint(auth_bp, url_prefix='/api/v1/auth')
app.register_blueprint(user_bp, url_prefix='/api/v1')
app.register_blueprint(product_bp, url_prefix='/api/v1')
app.register_blueprint(inventory_bp, url_prefix='/api/v1')
app.register_blueprint(customer_bp, url_prefix='/api/v1')
app.register_blueprint(supplier_bp, url_prefix='/api/v1')
app.register_blueprint(sales_bp, url_prefix='/api/v1')
app.register_blueprint(purchase_bp, url_prefix='/api/v1')
app.register_blueprint(finance_bp, url_prefix='/api/v1')
app.register_blueprint(dashboard_bp, url_prefix='/api/v1')
app.register_blueprint(pallet_bp, url_prefix='/api/v1')

# Database configuration
app.config['SQLALCHEMY_DATABASE_URI'] = f"sqlite:///{os.path.join(os.path.dirname(__file__), 'database', 'app.db')}"
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db.init_app(app)

# Create tables and seed data
with app.app_context():
    db.create_all()
    
    # Create default admin user if not exists
    from src.models.user import User
    admin_user = User.query.filter_by(username='admin').first()
    if not admin_user:
        admin_user = User(
            username='admin',
            email='admin@sukamaju.com',
            full_name='Administrator',
            role='admin'
        )
        admin_user.set_password('admin123')
        db.session.add(admin_user)
        db.session.commit()
        print("Default admin user created: admin/admin123")

@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve(path):
    static_folder_path = app.static_folder
    if static_folder_path is None:
            return "Static folder not configured", 404

    if path != "" and os.path.exists(os.path.join(static_folder_path, path)):
        return send_from_directory(static_folder_path, path)
    else:
        index_path = os.path.join(static_folder_path, 'index.html')
        if os.path.exists(index_path):
            return send_from_directory(static_folder_path, 'index.html')
        else:
            return "index.html not found", 404


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True)
