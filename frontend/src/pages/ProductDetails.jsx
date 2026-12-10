import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api";
import "../styles/ProductDetails.css";
import { useCart } from "../context/CartContext";

function ProductDetails() {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { addToCart } = useCart();
  const [cartMessage, setCartMessage] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await api.get(`/api/products/${id}`);

        setProduct(response.data.product || response.data);
      } catch (error) {
        setError("Unable to load product details.");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  if (loading) {
    return <p className="product-details-message">Loading product...</p>;
  }

  if (error || !product) {
    return (
      <p className="product-details-error">{error || "Product not found."}</p>
    );
  }

  const handleAddToCart = () => {
    addToCart(product);
    setCartMessage(`${product.name} has been added to your cart!`);

    setTimeout(() => {
      setCartMessage("");
    }, 3000);
  };

  return (
    <section className="product-details-page">
      <Link to="/products" className="back-to-products">
        ← Back to Products
      </Link>

      <div className="product-details-container">
        <div className="product-details-image">
          <img src={product.image} alt={product.name} />
        </div>

        <div className="product-details-content">
          <span className="product-details-category">{product.category}</span>

          <h1>{product.name}</h1>

          <p className="product-details-price">
            ₦{(product.price / 100).toLocaleString("en-NG")}
          </p>

          <p className="product-details-description">
            {product.description ||
              "No description available for this product."}
          </p>

          <p className="product-details-stock">
            {product.stockQuantity > 0
              ? `${product.stockQuantity} units available`
              : "Out of stock"}
          </p>

          <button className="add-to-cart-btn" onClick={handleAddToCart}>
            Add to Cart
          </button>
          {cartMessage && (
            <p className="cart-success-message" role="status">
              {cartMessage}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export default ProductDetails;
