from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from src.models.user import db
from src.models.sales import SalesOrder, SalesOrderItem
from src.models.customer import Customer
from src.models.product import Product
from src.models.inventory import StockLevel
from sqlalchemy import func, extract
from datetime import datetime, timedelta

dashboard_bp = Blueprint("dashboard", __name__)

@dashboard_bp.route("/dashboard/stats", methods=["GET"])
@jwt_required()
def get_dashboard_stats():
    try:
        # Sales stats
        total_sales = db.session.query(func.sum(SalesOrder.total_amount)).scalar() or 0
        total_orders = SalesOrder.query.count()
        avg_order_value = total_sales / total_orders if total_orders > 0 else 0

        # Customer stats
        total_customers = Customer.query.count()

        # Product stats
        total_products = Product.query.count()

        return jsonify({
            "success": True,
            "message": "Statistik dashboard berhasil diambil",
            "data": {
                "total_sales": float(total_sales),
                "total_orders": total_orders,
                "avg_order_value": float(avg_order_value),
                "total_customers": total_customers,
                "total_products": total_products,
            },
        })

    except Exception as e:
        return jsonify({
            "success": False, 
            "message": f"Gagal mengambil statistik dashboard: {str(e)}"
        }), 500

@dashboard_bp.route("/dashboard/sales-performance", methods=["GET"])
@jwt_required()
def get_sales_performance():
    try:
        timeframe = request.args.get("timeframe", "month")  # week, month, year

        if timeframe == "week":
            start_date = datetime.now() - timedelta(days=7)
        elif timeframe == "year":
            start_date = datetime.now() - timedelta(days=365)
        else:  # month
            start_date = datetime.now() - timedelta(days=30)

        sales_data = (
            db.session.query(
                func.date(SalesOrder.order_date).label("date"),
                func.sum(SalesOrder.total_amount).label("total_sales"),
            )
            .filter(SalesOrder.order_date >= start_date)
            .group_by(func.date(SalesOrder.order_date))
            .order_by(func.date(SalesOrder.order_date))
            .all()
        )

        return jsonify({
            "success": True,
            "message": "Performa penjualan berhasil diambil",
            "data": [
                {"date": str(row.date), "total_sales": float(row.total_sales)} for row in sales_data
            ],
        })

    except Exception as e:
        return jsonify({
            "success": False,
            "message": f"Gagal mengambil performa penjualan: {str(e)}",
        }), 500

@dashboard_bp.route("/dashboard/best-performing-products", methods=["GET"])
@jwt_required()
def get_best_performing_products():
    try:
        timeframe = request.args.get("timeframe", "month")
        limit = request.args.get("limit", 5, type=int)

        if timeframe == "week":
            start_date = datetime.now() - timedelta(days=7)
        elif timeframe == "year":
            start_date = datetime.now() - timedelta(days=365)
        else:  # month
            start_date = datetime.now() - timedelta(days=30)

        best_products = (
            db.session.query(
                Product.name,
                func.sum(SalesOrderItem.quantity).label("total_quantity"),
                func.sum(SalesOrderItem.total_price).label("total_sales"),
            )
            .join(SalesOrderItem, SalesOrderItem.product_id == Product.id)
            .join(SalesOrder, SalesOrder.id == SalesOrderItem.sales_order_id)
            .filter(SalesOrder.order_date >= start_date)
            .group_by(Product.name)
            .order_by(func.sum(SalesOrderItem.quantity).desc())
            .limit(limit)
            .all()
        )

        return jsonify({
            "success": True,
            "message": "Produk terlaris berhasil diambil",
            "data": [
                {
                    "product_name": row.name,
                    "total_quantity": int(row.total_quantity),
                    "total_sales": float(row.total_sales),
                }
                for row in best_products
            ],
        })

    except Exception as e:
        return jsonify({
            "success": False,
            "message": f"Gagal mengambil produk terlaris: {str(e)}",
        }), 500

@dashboard_bp.route("/dashboard/customer-sales-proportion", methods=["GET"])
@jwt_required()
def get_customer_sales_proportion():
    try:
        customer_sales = (
            db.session.query(
                Customer.name,
                func.sum(SalesOrder.total_amount).label("total_sales"),
            )
            .join(SalesOrder, SalesOrder.customer_id == Customer.id)
            .group_by(Customer.name)
            .order_by(func.sum(SalesOrder.total_amount).desc())
            .all()
        )

        return jsonify({
            "success": True,
            "message": "Proporsi penjualan per pelanggan berhasil diambil",
            "data": [
                {"customer_name": row.name, "total_sales": float(row.total_sales)}
                for row in customer_sales
            ],
        })

    except Exception as e:
        return jsonify({
            "success": False,
            "message": f"Gagal mengambil proporsi penjualan: {str(e)}",
        }), 500

@dashboard_bp.route("/dashboard/stock-alerts", methods=["GET"])
@jwt_required()
def get_stock_alerts():
    try:
        low_stock_products = (
            db.session.query(Product, StockLevel.quantity)
            .join(StockLevel, StockLevel.product_id == Product.id)
            .filter(StockLevel.quantity <= Product.reorder_point)
            .all()
        )

        return jsonify({
            "success": True,
            "message": "Peringatan stok berhasil diambil",
            "data": [
                {
                    "product_id": product.id,
                    "product_code": product.code,
                    "product_name": product.name,
                    "current_stock": quantity,
                    "reorder_point": product.reorder_point,
                }
                for product, quantity in low_stock_products
            ],
        })

    except Exception as e:
        return jsonify({
            "success": False, 
            "message": f"Gagal mengambil peringatan stok: {str(e)}"
        }), 500

