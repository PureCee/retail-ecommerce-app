import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useCart } from "../context/CartContext";
import api from "../services/api";

function PaymentVerify() {
  const [searchParams] = useSearchParams();
  const { clearCart } = useCart();

  const [message, setMessage] = useState("Verifying your payment...");
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    const verifyPayment = async () => {
      const reference = searchParams.get("reference");
      const token = sessionStorage.getItem("token");

      if (!reference) {
        setMessage("Payment reference was not found.");
        return;
      }

      try {
        await api.post(
          "/api/orders/verify-payment",
          { reference },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        clearCart();
        setVerified(true);
        setMessage("Payment successful! Your order has been confirmed.");
      } catch (err) {
        setMessage(
          err.response?.data?.message ||
            "We couldn't verify your payment. Please contact support if you were charged."
        );
      }
    };

    verifyPayment();
  }, [searchParams, clearCart]);

  return (
    <div className="checkout-page">
      <h2>{verified ? "Payment Confirmed" : "Payment Status"}</h2>
      <p role="status">{message}</p>

      <Link to="/products">Continue Shopping</Link>
    </div>
  );
}

export default PaymentVerify;