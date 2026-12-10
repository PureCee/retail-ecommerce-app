import { useEffect, useState } from "react";
import api from "../services/api";
import "../styles/Products.css";
import { Link } from "react-router-dom";

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await api.get("/api/products");

        setProducts(response.data.products);
      } catch (error) {
        setError("Unable to load products. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const [category, setCategory] = useState("");

  const filteredProducts = products
    .filter((product) => {
      const matchesSearch = product.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesCategory = category === "" || product.category === category;

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sort === "price-low") {
        return a.price - b.price;
      }

      if (sort === "price-high") {
        return b.price - a.price;
      }

      if (sort === "newest") {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }

      return 0;
    });

  return (
    <section className="products-page">
      <div className="products-header">
        <span className="products-label">OUR COLLECTION</span>
        <h1>Explore Our Products</h1>
        <p>Discover products selected to make everyday shopping better.</p>
      </div>

      <div className="products-toolbar">
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All Categories</option>

          {[...new Set(products.map((product) => product.category))].map(
            (cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ),
          )}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="">Sort By</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="newest">Newest Arrivals</option>
        </select>
      </div>

      {loading && <p className="products-message">Loading products...</p>}

      {error && <p className="products-error">{error}</p>}

      {!loading && !error && products.length === 0 && (
        <p className="products-message">No products available at the moment.</p>
      )}

      {!loading && !error && products.length > 0 && (
        <div className="products-grid">
          {filteredProducts.map((product) => (
            <div className="product-card" key={product._id}>
              <img
                src={product.image}
                alt={product.name}
                className="product-image"
              />

              <div className="product-card-content">
                <span className="product-category">{product.category}</span>

                <h3>{product.name}</h3>

                <p className="product-price">
                  ₦{(product.price / 100).toLocaleString("en-NG")}
                </p>

                <Link
                  to={`/products/${product._id}`}
                  className="product-button"
                >
                  View Product
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default Products;
