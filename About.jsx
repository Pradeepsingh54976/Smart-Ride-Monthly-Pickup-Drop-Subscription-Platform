import "../App.css";
import Navbar from "../components/Navbar";
function About() {
  return (
    <div className="app">

      <Navbar />  


      {/* About Hero */}
      <section className="about-hero">

        <p className="tagline">
          ABOUT RIDE EASE
        </p>

        <h1>
          Making Your Daily
          <span> Commute Easier</span>
        </h1>

        <p>
          RideEase is a subscription-based pickup and drop service
          designed to make daily transportation reliable, comfortable
          and stress-free.
        </p>

      </section>


      {/* About Content */}
      <section className="about-content">

        <div className="about-text">

          <h2>
            Why <span>RideEase?</span>
          </h2>

          <p>
            Daily transportation can become stressful when you have to
            book a ride every day, deal with changing drivers and vehicles,
            or worry about unpredictable prices.
          </p>

          <p>
            RideEase solves this problem by providing fixed pickup and
            drop locations, fixed timings and subscription-based plans.
          </p>

          <p>
            Our goal is simple — give commuters a dependable ride they
            can count on every day.
          </p>

        </div>


        <div className="about-card">

          <div className="about-card-icon">
            🚕
          </div>

          <h3>
            Your Daily Ride,
            <br />
            Always Reliable.
          </h3>

          <p>
            Subscribe once and focus on your journey.
          </p>

        </div>

      </section>


      {/* Mission */}
      <section className="mission-section">

        <div className="mission-card">
          <div className="mission-icon">🎯</div>

          <h3>Our Mission</h3>

          <p>
            To provide reliable and affordable daily transportation
            through simple subscription-based services.
          </p>
        </div>


        <div className="mission-card">
          <div className="mission-icon">🛡️</div>

          <h3>Our Commitment</h3>

          <p>
            We focus on safety, consistency and customer satisfaction
            throughout every daily journey.
          </p>
        </div>


        <div className="mission-card">
          <div className="mission-icon">🚗</div>

          <h3>Our Service</h3>

          <p>
            Fixed routes, fixed timings and trusted drivers make
            daily commuting easier.
          </p>
        </div>

      </section>


      {/* CTA */}
      <section className="about-cta">

        <h2>
          Ready to Simplify Your Daily Travel?
        </h2>

        <p>
          Choose a plan and make your everyday commute easier.
        </p>

        <a href="/plans" className="primary-btn">
          View Plans
        </a>

      </section>

    </div>
  );
}

export default About;