import { useEffect, useState } from "react";
import api from "../services/api";
import "../styles/AdminProducts.css";

function AdminProducts() {
  const token = sessionStorage.getItem("token");
  const user = JSON.parse(sessionStorage.getItem("user") || "null");
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    image: "",
    stockQuantity: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };


  const [products, setProducts] = useState([]);
const [productsLoading, setProductsLoading] = useState(true);
const [productsError, setProductsError] = useState("");

useEffect(() => {
  const fetchProducts = async () => {
    try {
      const response = await api.get("/api/admin/products", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setProducts(response.data.products);
    } catch (error) {
      setProductsError(
        error.response?.data?.message || "Failed to load products."
      );
    } finally {
      setProductsLoading(false);
    }
  };

  fetchProducts();
}, [token]);


  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");
    setLoading(true);

    try {
      const productData = {
        ...formData,
        price: Math.round(Number(formData.price) * 100),
        stockQuantity: Number(formData.stockQuantity),
      };

      await api.post("/api/admin/products", productData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setMessage("Product added successfully!");

      setFormData({
        name: "",
        description: "",
        price: "",
        category: "",
        image: "",
        stockQuantity: "",
      });
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Failed to add product. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  if (!token || !user || user.role !== "admin") {
    window.location.href = "/admin/login";
    return null;
  }

  return (
    <div className="admin-products-page">
      <div className="admin-products-container">
        <div className="admin-products-header">
          <span>ADMINISTRATION</span>
          <h1>Add New Product</h1>
          <p>
            Enter the details of the product you want to add to Pure Retail.
          </p>
        </div>

        {message && <div className="admin-success">{message}</div>}
        {error && <div className="admin-error">{error}</div>}

        <form className="admin-product-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Product Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter product name"
              required
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe the product"
              rows="4"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Price (₦)</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="Enter price in Naira"
                min="0"
                step="0.01"
                required
              />
            </div>

            <div className="form-group">
              <label>Stock Quantity</label>
              <input
                type="number"
                name="stockQuantity"
                value={formData.stockQuantity}
                onChange={handleChange}
                placeholder="Enter stock quantity"
                min="0"
                step="1"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Category</label>
            <input
              type="text"
              name="category"
              value={formData.category}
              onChange={handleChange}
              placeholder="e.g. Electronics"
              required
            />
          </div>

          <div className="form-group">
            <label>Product Image URL</label>
            <input
              type="url"
              name="image"
              value={formData.image}
              onChange={handleChange}
              placeholder="https://example.com/product-image.jpg"
              required
            />
          </div>

          <button
            type="submit"
            className="admin-submit-button"
            disabled={loading}
          >
            {loading ? "Adding Product..." : "Add Product"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AdminProducts;
