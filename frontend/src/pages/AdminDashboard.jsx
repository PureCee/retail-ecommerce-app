import { useEffect, useState } from "react";
import api from "../services/api";
import "../styles/AdminDashboard.css";
import { Link } from "react-router-dom";

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    pendingOrders: 0,
    totalAvailable: 0,
    totalSold: 0,
  });

  const [inventory, setInventory] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");
  const [showOrders, setShowOrders] = useState(false);

  const handleOrderStatusChange = async (orderId, status) => {
    try {
      const token = sessionStorage.getItem("token");

      const response = await api.patch(
        `/api/orders/${orderId}/status`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order._id === orderId ? response.data.order : order,
        ),
      );
    } catch (err) {
      setOrdersError(
        err.response?.data?.message || "Failed to update order status.",
      );
    }
  };

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const token = sessionStorage.getItem("token");

        const response = await api.get("/api/admin/dashboard", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setStats(response.data.stats);
        setInventory(response.data.inventory);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load dashboard statistics.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = sessionStorage.getItem("token");

        const response = await api.get("/api/orders", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

      setOrders(
  [...response.data.orders].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  )
);
} catch (err) {
        setOrdersError(err.response?.data?.message || "Failed to load orders.");
      } finally {
        setOrdersLoading(false);
      }
    };

    fetchOrders();
  }, []);

  return (
    <div className="admin-dashboard">
      <h1>Store Administrator</h1>
      <div className="admin-product-actions">
        <Link to="/admin/products/add" className="manage-products-btn">
          Add Product
        </Link>

        <Link to="/admin/products" className="manage-products-btn">
          Manage Products
        </Link>
      </div>

      {loading && <p>Loading dashboard statistics...</p>}
      {error && <p className="dashboard-error">{error}</p>}

      {!loading && !error && (
        <div className="dashboard-stats">
          <div className="stat-card">
            <h2>Total Products</h2>
            <p>{stats.totalProducts}</p>
          </div>

          <div className="stat-card">
            <h2>Total Orders</h2>
            <p>{stats.totalOrders}</p>
          </div>

          <div className="stat-card">
            <h2>Pending Orders</h2>
            <p>{stats.pendingOrders}</p>
          </div>

          <div className="stat-card">
            <h2>Units Available</h2>
            <p>{stats.totalAvailable}</p>
          </div>

          <div className="stat-card">
            <h2>Units Sold</h2>
            <p>{stats.totalSold}</p>
          </div>
        </div>
      )}

      {/* <section className="admin-inventory">
  <h2>Product Inventory</h2>

  {inventory.length === 0 ? (
    <p>No products found.</p>
  ) : (
    <div className="admin-inventory-list">
      {inventory.map((product) => (
        <article className="admin-inventory-card" key={product._id}>
          <h3>{product.name}</h3>
          <p>Available: {product.stockQuantity}</p>
          <p>Sold: {product.soldQuantity}</p>
          <p>Status: {product.isActive ? "Active" : "Inactive"}</p>
        </article>
      ))}
    </div>
  )}
</section> */}

      <section className="admin-orders">
        <button
          type="button"
          className="customer-orders-toggle"
          onClick={() => setShowOrders((current) => !current)}
        >
          Customer Orders {showOrders ? "▲" : "▼"}
        </button>

        {showOrders && (
          <div>
            {ordersLoading && <p>Loading orders...</p>}
            {ordersError && <p className="dashboard-error">{ordersError}</p>}

            {!ordersLoading && !ordersError && orders.length === 0 && (
              <p>No orders have been placed yet.</p>
            )}
          </div>
        )}

        {showOrders && !ordersLoading && !ordersError && orders.length > 0 && (
          <div className="admin-orders-list">
            {orders.map((order) => (
              <article className="admin-order-card" key={order._id}>
                <div className="admin-order-header">
                  <strong>Order #{order._id.slice(-8)}</strong>
                  <span>
                    Ordered:{" "}
                    {new Date(order.createdAt).toLocaleString("en-NG", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: true,
                    })}
                  </span>
                </div>

                <div className="admin-order-delivery">
                  <h3>Delivery Details</h3>
                  <p>Name: {order.deliveryDetails.fullName}</p>
                  <p>Email: {order.deliveryDetails.email}</p>
                  <p>Phone: {order.deliveryDetails.phone}</p>
                  <p>Address: {order.deliveryDetails.address}</p>
                  <p>City: {order.deliveryDetails.city}</p>
                </div>

                <div className="admin-order-items">
                  {order.items.map((item, index) => (
                    <p key={`${order._id}-${index}`}>
                      {item.name} × {item.quantity}
                    </p>
                  ))}
                </div>

                <div className="admin-order-footer">
                  <label className="admin-order-status">
                    Status:
                    <select
                      value={order.status}
                      onChange={(e) =>
                        handleOrderStatusChange(order._id, e.target.value)
                      }
                    >
                      <option value="pending">Pending</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </label>
                  <strong>
                    Total: ₦{(order.total / 100).toLocaleString("en-NG")}
                  </strong>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminDashboard;
