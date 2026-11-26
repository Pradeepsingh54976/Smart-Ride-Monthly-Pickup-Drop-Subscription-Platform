
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("Logging in...");

    try {
      const response = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.email.trim(),
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Invalid email or password.");
      }

      if (!data.token || !data.user) {
        throw new Error("Login response is missing the token or user details.");
      }

      // Save the new login session.
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      setMessage("Login successful!");

      const role = String(data.user.role || "").toLowerCase();

      setTimeout(() => {
        if (role === "admin") {
          navigate("/admin/assignment");
        } else {
          navigate("/dashboard");
        }
      }, 500);
    } catch (error) {
      console.error("Login error:", error);
      setMessage(error.message || "Unable to log in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <nav className="navbar">
        <div className="logo">
          Ride<span>Ease</span>
        </div>

        <div className="nav-links">
          <a href="/">Home</a>
          <a href="/how-it-works">How It Works</a>
          <a href="/plans">Plans</a>
          <a href="/about">About</a>
          <a href="/profile">Profile</a>
          <a href="/dashboard">Dashboard</a>
        </div>
      </nav>

      <section className="login-section">
        <div className="login-card">
          <div className="login-icon">👤</div>

          <h1>Welcome Back</h1>

          <p className="login-subtitle">
            Login to continue with RideEase
          </p>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="login-email">Email Address</label>
              <input
                id="login-email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                autoComplete="email"
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                disabled={loading}
              />
            </div>

            <div className="login-options">
              <label className="remember">
                <input type="checkbox" />
                Remember me
              </label>

              <a href="#" onClick={(e) => e.preventDefault()}>
                Forgot Password?
              </a>
            </div>

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          {message && (
            <p
              role="status"
              style={{
                marginTop: "15px",
                textAlign: "center",
                fontWeight: "600",
              }}
            >
              {message}
            </p>
          )}

          <div className="register-link">
            <p>
              Don't have an account?
              <a href="/register"> Create Account</a>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Login;
