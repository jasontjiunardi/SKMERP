# Sukamaju Paper ERP API Specification

## Base URL
```
http://localhost:5000/api/v1
```

## Authentication
All API endpoints (except login) require JWT token in the Authorization header:
```
Authorization: Bearer <jwt_token>
```

## Response Format
All responses follow this format:
```json
{
    "success": true|false,
    "message": "Success/Error message",
    "data": {...} // Response data (for successful requests)
}
```

## API Endpoints

### 1. Authentication
```
POST /auth/login
POST /auth/logout
POST /auth/refresh
GET  /auth/profile
PUT  /auth/profile
```

### 2. User Management
```
GET    /users              # List all users
POST   /users              # Create new user
GET    /users/{id}         # Get user by ID
PUT    /users/{id}         # Update user
DELETE /users/{id}         # Delete user
```

### 3. Product Management
```
GET    /products           # List products with pagination and filters
POST   /products           # Create new product
GET    /products/{id}      # Get product by ID
PUT    /products/{id}      # Update product
DELETE /products/{id}      # Delete product

GET    /product-categories # List product categories
POST   /product-categories # Create category
PUT    /product-categories/{id} # Update category
DELETE /product-categories/{id} # Delete category
```

### 4. Inventory Management
```
GET    /inventory/stock-levels     # Get current stock levels
GET    /inventory/stock-movements  # Get stock movement history
POST   /inventory/stock-adjustment # Create stock adjustment
POST   /inventory/stock-transfer   # Transfer stock between warehouses

GET    /warehouses         # List warehouses
POST   /warehouses         # Create warehouse
PUT    /warehouses/{id}    # Update warehouse
DELETE /warehouses/{id}    # Delete warehouse
```

### 5. Customer Management
```
GET    /customers          # List customers with pagination and search
POST   /customers          # Create new customer
GET    /customers/{id}     # Get customer by ID
PUT    /customers/{id}     # Update customer
DELETE /customers/{id}     # Delete customer
GET    /customers/{id}/orders # Get customer's order history
```

### 6. Supplier Management
```
GET    /suppliers          # List suppliers
POST   /suppliers          # Create new supplier
GET    /suppliers/{id}     # Get supplier by ID
PUT    /suppliers/{id}     # Update supplier
DELETE /suppliers/{id}     # Delete supplier
GET    /suppliers/{id}/orders # Get supplier's purchase history
```

### 7. Sales Management
```
GET    /sales/orders       # List sales orders
POST   /sales/orders       # Create new sales order
GET    /sales/orders/{id}  # Get sales order by ID
PUT    /sales/orders/{id}  # Update sales order
DELETE /sales/orders/{id}  # Delete sales order
POST   /sales/orders/{id}/confirm # Confirm sales order

GET    /sales/invoices     # List invoices
POST   /sales/invoices     # Create invoice from sales order
GET    /sales/invoices/{id} # Get invoice by ID
PUT    /sales/invoices/{id} # Update invoice
POST   /sales/invoices/{id}/payment # Record payment
```

### 8. Purchase Management
```
GET    /purchases/orders   # List purchase orders
POST   /purchases/orders   # Create new purchase order
GET    /purchases/orders/{id} # Get purchase order by ID
PUT    /purchases/orders/{id} # Update purchase order
DELETE /purchases/orders/{id} # Delete purchase order
POST   /purchases/orders/{id}/receive # Receive goods

GET    /purchases/invoices # List purchase invoices
POST   /purchases/invoices # Create purchase invoice
GET    /purchases/invoices/{id} # Get purchase invoice by ID
PUT    /purchases/invoices/{id} # Update purchase invoice
POST   /purchases/invoices/{id}/payment # Record payment
```

### 9. Financial Management
```
GET    /finance/accounts   # Chart of accounts
POST   /finance/accounts   # Create account
PUT    /finance/accounts/{id} # Update account

GET    /finance/journal-entries # List journal entries
POST   /finance/journal-entries # Create journal entry
GET    /finance/journal-entries/{id} # Get journal entry

GET    /finance/payments   # List payments
POST   /finance/payments   # Create payment
GET    /finance/payments/{id} # Get payment details
```

### 10. Reports
```
GET    /reports/sales-summary      # Sales summary report
GET    /reports/inventory-summary  # Inventory summary report
GET    /reports/financial-summary  # Financial summary report
GET    /reports/customer-aging     # Customer aging report
GET    /reports/supplier-aging     # Supplier aging report
GET    /reports/profit-loss        # Profit & Loss statement
GET    /reports/balance-sheet      # Balance sheet
```

### 11. Dashboard
```
GET    /dashboard/stats    # Dashboard statistics
GET    /dashboard/charts   # Dashboard chart data
```

## Request/Response Examples

### Login
```
POST /auth/login
{
    "username": "admin",
    "password": "password123"
}

Response:
{
    "success": true,
    "message": "Login successful",
    "data": {
        "token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
        "user": {
            "id": 1,
            "username": "admin",
            "full_name": "Administrator",
            "role": "admin"
        }
    }
}
```

### Create Product
```
POST /products
{
    "code": "A4-80-WHT",
    "name": "A4 White Paper 80gsm",
    "description": "High quality A4 white paper",
    "category_id": 1,
    "brand": "PaperOne",
    "unit_of_measure": "ream",
    "weight_gsm": 80,
    "size": "A4",
    "cost_price": 45000,
    "selling_price": 55000,
    "minimum_stock": 50,
    "reorder_point": 100
}

Response:
{
    "success": true,
    "message": "Product created successfully",
    "data": {
        "id": 1,
        "code": "A4-80-WHT",
        "name": "A4 White Paper 80gsm",
        ...
    }
}
```

### Create Sales Order
```
POST /sales/orders
{
    "customer_id": 1,
    "order_date": "2025-01-15",
    "delivery_date": "2025-01-20",
    "items": [
        {
            "product_id": 1,
            "quantity": 10,
            "unit_price": 55000
        },
        {
            "product_id": 2,
            "quantity": 5,
            "unit_price": 65000
        }
    ],
    "notes": "Urgent delivery required"
}

Response:
{
    "success": true,
    "message": "Sales order created successfully",
    "data": {
        "id": 1,
        "order_number": "SO-2025-0001",
        "customer_id": 1,
        "total_amount": 875000,
        ...
    }
}
```

## Error Codes
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 422: Validation Error
- 500: Internal Server Error

## Pagination
List endpoints support pagination:
```
GET /products?page=1&per_page=20&search=A4&category_id=1

Response:
{
    "success": true,
    "data": {
        "items": [...],
        "pagination": {
            "page": 1,
            "per_page": 20,
            "total": 150,
            "pages": 8
        }
    }
}
```

