import { Link } from "react-router-dom";
import { useState } from "react";
import { useCart } from "../context/CartContext";
import "../styles/Checkout.css";
import api from "../services/api";

function Checkout() {
  const { cartItems, clearCart } = useCart();

  const [formMessage, setFormMessage] = useState("");
  const [deliveryDetails, setDeliveryDetails] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
  });

  const total = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const handleChange = (event) => {
    setDeliveryDetails({
      ...deliveryDetails,
      [event.target.name]: event.target.value,
    });
  };

  const handleCheckout = async (event) => {
  event.preventDefault();
  setFormMessage("");

  try {
    const token = sessionStorage.getItem("token");

    // Create the order first
    const orderResponse = await api.post(
      "/api/orders",
      {
        deliveryDetails,
        items: cartItems.map((item) => ({
          productId: item._id || item.id,
          quantity: item.quantity,
        })),
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    // Support either { order: {...} } or a direct order response
    const order = orderResponse.data.order || orderResponse.data;
    const orderId = order._id;

    if (!orderId) {
      throw new Error("Order was created, but its ID was not returned.");
    }

    // Initialize Paystack payment for this order
    const paymentResponse = await api.post(
      "/api/orders/initialize-payment",
      { orderId },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const authorizationUrl = paymentResponse.data.authorizationUrl;

    if (!authorizationUrl) {
      throw new Error("Paystack did not return a checkout link.");
    }

    // Redirect to Paystack
    window.location.href = authorizationUrl;
  } catch (err) {
    setFormMessage(
      err.response?.data?.message ||
        err.message ||
        "Unable to proceed to payment. Please try again."
    );
  }
};

  return (
    <div className="checkout-page">
      <h2>Checkout</h2>

      <section className="checkout-order-summary">
        <h3>Order Summary</h3>

        {cartItems.map((item) => (
          <div className="checkout-order-item" key={item._id || item.id}>
            <div className="checkout-item-info">
              <img src={item.image} alt={item.name} />

              <span>
                {item.name} × {item.quantity}
              </span>
            </div>

            <span>
              ₦{((item.price * item.quantity) / 100).toLocaleString("en-NG")}
            </span>
          </div>
        ))}

        <h3>Total: ₦{(total / 100).toLocaleString("en-NG")}</h3>
      </section>

      <form className="checkout-form" onSubmit={handleCheckout}>
        <h3>Delivery Details</h3>

        <label>
          Full Name
          <input
            type="text"
            name="fullName"
            value={deliveryDetails.fullName}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Email
          <input
            type="email"
            name="email"
            value={deliveryDetails.email}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Phone Number
          <input
            type="tel"
            name="phone"
            value={deliveryDetails.phone}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Delivery Address
          <textarea
            name="address"
            rows="3"
            value={deliveryDetails.address}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          City
          <input
            type="text"
            name="city"
            value={deliveryDetails.city}
            onChange={handleChange}
            required
          />
        </label>

        <button type="submit">Continue to Payment</button>

        {formMessage && (
          <p className="checkout-success-message" role="status">
            {formMessage}
          </p>
        )}
      </form>
    </div>
  );
}

export default Checkout;