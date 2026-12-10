import "../styles/CustomerDashboard.css";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../services/api";

function CustomerDashboard() {
  const navigate = useNavigate();


  const savedUser = sessionStorage.getItem("user");
  const user = savedUser ? JSON.parse(savedUser) : null;

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");

  const [notifications, setNotifications] = useState([]);
  const [notificationsError, setNotificationsError] = useState("");

  useEffect(() => {
    if (!sessionStorage.getItem("token")) {
      navigate("/login");
    }
  }, [navigate]);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = sessionStorage.getItem("token");

        const response = await api.get("/api/orders/my-orders", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setOrders(response.data.orders);
      } catch (error) {
        setOrdersError(
          error.response?.data?.message || "Unable to load your orders.",
        );
      } finally {
        setOrdersLoading(false);
      }
    };

    fetchOrders();
  }, []);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const token = sessionStorage.getItem("token");

        const response = await api.get("/api/notifications", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setNotifications(response.data.notifications);
      } catch (err) {
        setNotificationsError(
          err.response?.data?.message || "Failed to load notifications.",
        );
      }
    };

    fetchNotifications();
  }, []);

  return (
    <div className="customer-dashboard">
      <h2>Welcome{user?.name ? `, ${user.name}` : ""}!</h2>
      <p>Manage your account and view your orders here.</p>

      <section className="account-details">
        <h2>Account Details</h2>

        <p>
          <strong>Name:</strong> {user?.name || "Not available"}
        </p>

        <p>
          <strong>Email:</strong> {user?.email || "Not available"}
        </p>
      </section>

      <section className="my-orders">
        <h2>My Orders</h2>

        {ordersLoading && <p>Loading your orders...</p>}

        {ordersError && <p className="orders-error">{ordersError}</p>}

        {!ordersLoading && !ordersError && orders.length === 0 && (
          <p>You haven’t placed any orders yet.</p>
        )}

        {!ordersLoading && orders.length > 0 && (
          <div className="orders-list">
            {orders.map((order) => (
              <article className="order-card" key={order._id}>
                <div className="order-header">
                  <span>Order #{order._id.slice(-8)}</span>
                  <span>
                    {new Date(order.createdAt).toLocaleDateString("en-NG")}
                  </span>
                </div>

                <div className="order-items">
                  {order.items.map((item, index) => (
                    <div className="order-item" key={`${order._id}-${index}`}>
                      <span>
                        {item.name} × {item.quantity}
                      </span>
                      <span>
                        ₦
                        {((item.price * item.quantity) / 100).toLocaleString(
                          "en-NG",
                        )}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="order-footer">
                  <span>Status: {order.status}</span>
                  <strong>
                    Total: ₦{(order.total / 100).toLocaleString("en-NG")}
                  </strong>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="customer-notifications">
        <h2>Notifications</h2>

        {notificationsError && (
          <p className="dashboard-error">{notificationsError}</p>
        )}

        {!notificationsError && notifications.length === 0 && (
          <p>You have no notifications yet.</p>
        )}

        {notifications.map((notification) => (
          <article className="customer-notification" key={notification._id}>
            <p>{notification.message}</p>
            <small>
              {new Date(notification.createdAt).toLocaleString("en-NG")}
            </small>
          </article>
        ))}
      </section>
    </div>
  );
}

export default CustomerDashboard;
