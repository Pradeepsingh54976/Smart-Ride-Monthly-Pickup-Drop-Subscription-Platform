import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../App.css";

const API_URL = "http://localhost:5000";

function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  });

  const [profile, setProfile] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [payment, setPayment] = useState(null);
  const [assignment, setAssignment] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    const fetchDashboardData = async () => {
      setLoading(true);
      setError("");

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      try {
        const endpoints = [
          { key: "profile", url: `${API_URL}/api/profile` },
          {
            key: "subscription",
            url: `${API_URL}/api/subscription`,
          },
          {
            key: "payment",
            url: `${API_URL}/api/payment/latest`,
          },
          {
            key: "assignment",
            url: `${API_URL}/api/ride-assignment`,
          },
        ];

        const responses = await Promise.all(
          endpoints.map(async ({ key, url }) => {
            const response = await fetch(url, { headers });

            const data = await response.json();

            if (response.status === 401 || response.status === 403) {
              throw new Error("SESSION_EXPIRED");
            }

            if (!response.ok) {
              throw new Error(
                data.message || `Failed to load ${key}`
              );
            }

            return { key, data };
          })
        );

        responses.forEach(({ key, data }) => {
          switch (key) {
            case "profile":
              setProfile(data.profile || null);
              break;

            case "subscription":
              setSubscription(data.subscription || null);
              break;

            case "payment":
              setPayment(data.payment || null);
              break;

            case "assignment":
              setAssignment(data.assignment || null);
              break;

            default:
              break;
          }
        });
      } catch (err) {
        console.error("Dashboard fetch error:", err);

        if (err.message === "SESSION_EXPIRED") {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login");
          return;
        }

        setError(
          "Unable to load dashboard information. Please check that your backend is running and try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const formatTime = (time) => {
    if (!time) return "--:--";

    const match = String(time).match(/^(\d{1,2}):(\d{2})/);

    if (!match) return time;

    const hours = Number(match[1]);
    const minutes = Number(match[2]);

    const date = new Date();
    date.setHours(hours, minutes, 0, 0);

    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (dateValue) => {
    if (!dateValue) return "Not available";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return String(dateValue);
    }

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatAmount = (amount) => {
    if (amount === null || amount === undefined || amount === "") {
      return "Not available";
    }

    return `₹${Number(amount).toLocaleString("en-IN")}`;
  };

  const subscriptionStatus = subscription?.status || "Not available";
  const paymentStatus =
    payment?.payment_status || payment?.status || "No Payment";

  return (
    <div className="app">
      <Navbar />

      <main className="dashboard">
        {/* WELCOME */}
        <div className="dashboard-header">
          <div>
            <p className="tagline">USER DASHBOARD</p>

            <h1>
              Welcome back <span>{user?.name || "User"}</span> 👋
            </h1>

            <p>
              Manage your daily rides and subscription from one place.
            </p>

            <div style={{ marginTop: "15px" }}>
              {user?.email && (
                <p>
                  📧 <strong>Email:</strong> {user.email}
                </p>
              )}

              {user?.phone && (
                <p>
                  📱 <strong>Phone:</strong> {user.phone}
                </p>
              )}
            </div>
          </div>

          <div className="notification">🔔</div>
        </div>

        {loading && (
          <p role="status" style={{ padding: "20px 0" }}>
            Loading your dashboard...
          </p>
        )}

        {!loading && error && (
          <div role="alert" style={{ padding: "20px 0" }}>
            <p>{error}</p>
            <button
              type="button"
              className="quick-btn"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            {/* SUMMARY CARDS */}
            <section className="dashboard-cards">
              {/* SUBSCRIPTION */}
              <div className="dashboard-card">
                <div className="card-icon">📅</div>

                <div>
                  <small>Subscription</small>

                  <h3>
                    {subscription
                      ? subscription.plan_name || "Subscription Plan"
                      : "No Subscription"}
                  </h3>

                  {subscription ? (
                    <>
                      <span className="active-status">
                        ● {subscriptionStatus}
                      </span>

                      <p>
                        {formatAmount(subscription.amount)}
                        {subscription.duration_months
                          ? ` / ${subscription.duration_months} month(s)`
                          : ""}
                      </p>
                    </>
                  ) : (
                    <Link to="/plans" className="quick-btn">
                      Choose a Plan
                    </Link>
                  )}
                </div>
              </div>

              {/* NEXT RIDE */}
              <div className="dashboard-card">
                <div className="card-icon">🚕</div>

                <div>
                  <small>Next Ride</small>

                  <h3>
                    {assignment ? "Ride Assigned" : "Not Assigned"}
                  </h3>

                  <span>
                    Pickup: {formatTime(
                      assignment?.pickup_time || profile?.pickup_time
                    )}
                  </span>
                </div>
              </div>

              {/* PAYMENT */}
              <div className="dashboard-card">
                <div className="card-icon">💳</div>

                <div>
                  <small>Latest Payment</small>

                  <h3>
                    {payment
                      ? formatAmount(payment.amount)
                      : "No Payment"}
                  </h3>

                  <span className="active-status">
                    {paymentStatus}
                  </span>

                  {payment?.created_at && (
                    <p>{formatDate(payment.created_at)}</p>
                  )}
                </div>
              </div>
            </section>

            {/* RIDE DETAILS */}
            <section className="ride-details">
              <div className="section-title">
                <div>
                  <h2>🚕 Your Daily Ride</h2>
                  <p>Your assigned vehicle and driver details</p>
                </div>

                <span className="ride-status">
                  {assignment?.status || "Not Assigned"}
                </span>
              </div>

              <div className="ride-grid">
                {/* DRIVER */}
                <div className="ride-info-box">
                  <span>👨‍✈️</span>

                  <div>
                    <small>Driver</small>

                    <h3>
                      {assignment?.driver_name || "Not Assigned"}
                    </h3>

                    <p>
                      {assignment?.driver_phone
                        ? `📞 ${assignment.driver_phone}`
                        : "Driver details will appear after assignment"}
                    </p>
                  </div>
                </div>

                {/* VEHICLE */}
                <div className="ride-info-box">
                  <span>🚗</span>

                  <div>
                    <small>Vehicle</small>

                    <h3>
                      {assignment?.vehicle_model ||
                        "Vehicle Not Assigned"}
                    </h3>

                    <p>
                      {assignment?.vehicle_number ||
                        "Registration not available"}
                    </p>
                  </div>
                </div>

                {/* PICKUP */}
                <div className="ride-info-box">
                  <span>📍</span>

                  <div>
                    <small>Pickup Location</small>

                    <h3>
                      {assignment?.pickup_location ||
                        profile?.pickup_location ||
                        "Not set"}
                    </h3>

                    <p>
                      {formatTime(
                        assignment?.pickup_time || profile?.pickup_time
                      )}
                    </p>
                  </div>
                </div>

                {/* DROP */}
                <div className="ride-info-box">
                  <span>📍</span>

                  <div>
                    <small>Drop Location</small>

                    <h3>
                      {assignment?.drop_location ||
                        profile?.drop_location ||
                        "Not set"}
                    </h3>

                    <p>
                      {formatTime(
                        assignment?.drop_time || profile?.drop_time
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* QUICK ACTIONS */}
            <section className="quick-section">
              <h2>Quick Actions</h2>

              <div className="quick-actions">
                <Link to="/plans" className="quick-btn">
                  📅 <span>View Subscription</span>
                </Link>

                <Link to="/profile" className="quick-btn">
                  📍 <span>Change Route</span>
                </Link>

                <button
                  type="button"
                  className="quick-btn"
                  onClick={handleLogout}
                >
                  🚪 <span>Logout</span>
                </button>
              </div>
            </section>

            {/* RIDE REMINDER */}
            <section className="reminder">
              <div className="reminder-icon">🔔</div>

              <div>
                <h3>Ride Reminder</h3>

                <p>
                  Your pickup time is{" "}
                  <strong>
                    {formatTime(
                      assignment?.pickup_time || profile?.pickup_time
                    )}
                  </strong>
                  . Please be ready 5 minutes before pickup.
                </p>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default Dashboard;