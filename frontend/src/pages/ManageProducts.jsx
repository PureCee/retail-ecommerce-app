import { useEffect, useState } from "react";
import api from "../services/api";
import "../styles/ManageProducts.css";
import { Pencil, Power } from "lucide-react";

function ManageProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingProduct, setEditingProduct] = useState(null);
  const [formMessage, setFormMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchProducts = async () => {
    try {
      const token = sessionStorage.getItem("token");

      const response = await api.get("/api/admin/products", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setProducts(response.data.products);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load products.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleEditClick = (product) => {
    setEditingProduct({
      ...product,
      price: product.price / 100,
    });
    setFormMessage("");
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setEditingProduct((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormMessage("");

    try {
      const token = sessionStorage.getItem("token");

      await api.put(
        `/api/admin/products/${editingProduct._id}`,
        {
          name: editingProduct.name,
          description: editingProduct.description,
          price: Math.round(Number(editingProduct.price) * 100),
          category: editingProduct.category,
          image: editingProduct.image,
          stockQuantity: Number(editingProduct.stockQuantity),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setFormMessage("Product updated successfully.");
      setEditingProduct(null);
      await fetchProducts();
    } catch (err) {
      setFormMessage(
        err.response?.data?.message || "Failed to update product.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (product) => {
    try {
      const token = sessionStorage.getItem("token");

      await api.put(
        `/api/admin/products/${product._id}`,
        { isActive: !product.isActive },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      await fetchProducts();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update product status.",
      );
    }
  };

  return (
    <div className="manage-products-page">
      <h1>Manage Products</h1>

      {loading && <p>Loading products...</p>}
      {error && <p className="manage-products-error">{error}</p>}

      {!loading && !error && products.length === 0 && <p>No products found.</p>}

      {!loading && !error && products.length > 0 && (
        <div className="manage-products-list">
          {products.map((product) => (
            <article className="manage-product-card" key={product._id}>
              <h2>{product.name}</h2>
              <p>Price: ₦{(product.price / 100).toLocaleString("en-NG")}</p>
              <p>Available: {product.stockQuantity}</p>
              <p>Sold: {product.soldQuantity || 0}</p>
              <p>Status: {product.isActive ? "Active" : "Inactive"}</p>

              <button
                type="button"
                className="edit-product-btn"
                onClick={() => handleEditClick(product)}
                aria-label={`Edit ${product.name}`}
                title="Edit product"
              >
                <Pencil size={16} />
                <span>Edit</span>
              </button>

              <button
                type="button"
                className={
                  product.isActive
                    ? "deactivate-product-btn"
                    : "activate-product-btn"
                }
                onClick={() => handleToggleStatus(product)}
                aria-label={
                  product.isActive ? "Deactivate product" : "Activate product"
                }
                title={
                  product.isActive ? "Deactivate product" : "Activate product"
                }
              >
                <Power size={16} />
                <span>{product.isActive ? "Deactivate" : "Activate"}</span>
              </button>
            </article>
          ))}
        </div>
      )}

      {editingProduct && (
        <div
          className="edit-product-overlay"
          onClick={() => setEditingProduct(null)}
        >
          <form
            className="edit-product-form"
            onSubmit={handleUpdateProduct}
            onClick={(e) => e.stopPropagation()}
          >
            <h2>Edit Product</h2>

            <label>
              Product Name
              <input
                name="name"
                value={editingProduct.name || ""}
                onChange={handleFormChange}
                required
              />
            </label>

            <label>
              Description
              <textarea
                name="description"
                value={editingProduct.description || ""}
                onChange={handleFormChange}
                required
              />
            </label>

            <label>
              Price (₦)
              <input
                name="price"
                type="number"
                min="0"
                step="0.01"
                value={editingProduct.price}
                onChange={handleFormChange}
                required
              />
            </label>

            <label>
              Category
              <input
                name="category"
                value={editingProduct.category || ""}
                onChange={handleFormChange}
                required
              />
            </label>

            <label>
              Image URL
              <input
                name="image"
                value={editingProduct.image || ""}
                onChange={handleFormChange}
                required
              />
            </label>

            <label>
              Stock Quantity
              <input
                name="stockQuantity"
                type="number"
                min="0"
                value={editingProduct.stockQuantity}
                onChange={handleFormChange}
                required
              />
            </label>

            <button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </button>

            <button
              type="button"
              onClick={() => setEditingProduct(null)}
              disabled={saving}
            >
              Cancel
            </button>

            {formMessage && <p>{formMessage}</p>}
          </form>
        </div>
      )}
    </div>
  );
}

export default ManageProducts;
