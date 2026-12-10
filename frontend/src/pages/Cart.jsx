import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "../styles/Cart.css";

function Cart() {
  const { cartItems, removeFromCart, updateQuantity } = useCart();

  const total = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  if (cartItems.length === 0) {
    return (
      <div className="cart-page">
        <h2>Your cart is empty</h2>
        <Link to="/products">Continue Shopping</Link>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <h2>Shopping Cart</h2>

      {cartItems.map((item) => (
        <div className="cart-item" key={item._id || item.id}>
          <img src={item.image} alt={item.name} />

          <div>
            <h3>{item.name}</h3>
            <p>₦{(item.price / 100).toLocaleString("en-NG")}</p>

            <label>
              Quantity:
              <input
                type="number"
                min="1"
                value={item.quantity}
                onChange={(event) =>
                  updateQuantity(
                    item._id || item.id,
                    Number(event.target.value),
                  )
                }
              />
            </label>

            <button
              type="button"
              onClick={() => removeFromCart(item._id || item.id)}
            >
              Remove
            </button>
          </div>
        </div>
      ))}

      <h3>Total: ₦{(total / 100).toLocaleString("en-NG")}</h3>

      <Link to="/checkout" className="checkout-btn">
        Proceed to Checkout
      </Link>

      <Link to="/products">Continue Shopping</Link>
    </div>
  );
}

export default Cart;
