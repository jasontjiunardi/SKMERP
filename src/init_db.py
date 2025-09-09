#!/usr/bin/env python3
"""
Database initialization script for Sukamaju Paper ERP
"""

from main import app
from src.models.user import db, User
from src.models.product import Product, ProductCategory
from src.models.customer import Customer
from src.models.supplier import Supplier
from src.models.inventory import Warehouse, StockLevel, StockMovement
from src.models.sales import SalesOrder, SalesOrderItem, Invoice
from src.models.purchase import PurchaseOrder, PurchaseOrderItem, PurchaseInvoice
from src.models.finance import Payment, ChartOfAccounts, JournalEntry, JournalEntryLine
from src.models.pallet import Pallet, PalletMovement
from werkzeug.security import generate_password_hash

def init_database():
    """Initialize database with tables and default data"""
    with app.app_context():
        # Drop all tables and recreate them
        print("Dropping existing tables...")
        db.drop_all()
        
        print("Creating database tables...")
        db.create_all()
        
        # Create default admin user
        print("Creating default admin user...")
        admin_user = User(
            username='admin',
            email='admin@sukamaju.com',
            password_hash=generate_password_hash('admin123'),
            full_name='Administrator',
            role='admin',
            is_active=True
        )
        
        db.session.add(admin_user)
        db.session.commit()
        
        print("Database initialized successfully!")
        print("Default admin credentials:")
        print("Username: admin")
        print("Password: admin123")

if __name__ == '__main__':
    init_database()

