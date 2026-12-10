import "../styles/Home.css";

function Home() {
  return (
    <section className="hero">
      <div className="hero-content">
        <span className="hero-label">WELCOME TO PURE RETAIL</span>

        <h1>
          Shopping made <span>simple.</span>
        </h1>

        <p>
          Discover quality products, exceptional value, and a shopping
          experience designed around you.
        </p>

        <a href="/products" className="hero-button">
          Shop Now
        </a>
      </div>
    </section>
  );
}

export default Home;