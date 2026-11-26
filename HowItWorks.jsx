import "../App.css";
import Navbar from "../components/Navbar";
function HowItWorks() {
  return (
    <div className="app">
      <Navbar />

      {/* Page Header */}
      <section className="how-hero">
        <p className="tagline">SIMPLE. RELIABLE. CONVENIENT.</p>

        <h1>
          How <span>RideEase</span> Works
        </h1>

        <p>
          Getting your daily pickup and drop service is simple.
          Follow these easy steps and enjoy stress-free transportation.
        </p>
      </section>

      {/* Steps */}
      <section className="steps-section">

        <div className="step-card">
          <div className="step-number">01</div>
          <div className="step-icon">👤</div>
          <h2>Create an Account</h2>
          <p>
            Register on RideEase using your basic personal details
            and create your account.
          </p>
        </div>

        <div className="step-card">
          <div className="step-number">02</div>
          <div className="step-icon">📍</div>
          <h2>Select Pickup & Drop</h2>
          <p>
            Choose your preferred pickup and drop locations
            according to your daily travel route.
          </p>
        </div>

        <div className="step-card">
          <div className="step-number">03</div>
          <div className="step-icon">📅</div>
          <h2>Choose a Plan</h2>
          <p>
            Select a monthly, quarterly or yearly subscription
            plan that suits your needs.
          </p>
        </div>

        <div className="step-card">
          <div className="step-number">04</div>
          <div className="step-icon">💳</div>
          <h2>Make Payment</h2>
          <p>
            Complete your subscription payment securely and
            receive your payment confirmation.
          </p>
        </div>

        <div className="step-card">
          <div className="step-number">05</div>
          <div className="step-icon">🚕</div>
          <h2>Get Your Daily Ride</h2>
          <p>
            Receive your fixed vehicle, driver, pickup time and
            drop schedule for your daily journey.
          </p>
        </div>

        <div className="step-card">
          <div className="step-number">06</div>
          <div className="step-icon">🔔</div>
          <h2>Enjoy & Get Reminders</h2>
          <p>
            Get daily reminders and important notifications about
            your scheduled pickup and drop.
          </p>
        </div>

      </section>

      {/* Bottom CTA */}
      <section className="how-cta">
        <h2>Ready for a Better Daily Commute?</h2>

        <p>
          Subscribe once and enjoy reliable transportation every day.
        </p>

        <a href="/login" className="primary-btn">
          Get Started
        </a>
      </section>

    </div>
  );
}

export default HowItWorks;