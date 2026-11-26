import "../App.css";
import Navbar from "../components/Navbar";

function Home() {
  return (
    <div className="app">

      <Navbar />
      

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">

          <p className="tagline">
            YOUR DAILY TRAVEL, MADE EASY
          </p>

          <h1>
            Reliable Pickup & Drop
            <span> Every Day.</span>
          </h1>

          <p className="description">
            Subscribe once and enjoy comfortable daily transportation
            with fixed routes, fixed timings and trusted drivers.
          </p>

          <div className="hero-buttons">
            <a href="/login" className="primary-btn">
              Get Started
            </a>

            <a href="/plans" className="secondary-btn">
              View Plans
            </a> 
          </div>

        </div>

        <div className="hero-card">
          <div className="car-icon">🚕</div>

          <h3>Daily Ride</h3>

          <p>Your trusted ride is waiting.</p>

          <div className="ride-info">
            <div>
              <small>Pickup</small>
              <strong> 08:00 AM </strong>
            </div>

            <div>
              <small>Drop</small>
              <strong> 09:00 AM </strong>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features">

        <div className="feature-card">
          <div className="feature-icon">🚗</div>
          <h3>Fixed Vehicle</h3>
          <p>
            Get a consistent vehicle and driver for your daily journey.
          </p>
        </div>

        <div className="feature-card">
          <div className="feature-icon">⏰</div>
          <h3>Fixed Timings</h3>
          <p>
            No daily booking. Your pickup and drop schedule stays fixed.
          </p>
        </div>

        <div className="feature-card">
          <div className="feature-icon">💳</div>
          <h3>Affordable Plans</h3>
          <p>
            Choose monthly, quarterly or yearly subscription plans.
          </p>
        </div>

        <div className="feature-card">
          <div className="feature-icon">🛡️</div>
          <h3>Safe & Trusted</h3>
          <p>
            Travel with verifies driversand well-maintained vehicles for a safe journey
           </p>
        </div>

      </section>

    </div>
  );
}

export default Home;