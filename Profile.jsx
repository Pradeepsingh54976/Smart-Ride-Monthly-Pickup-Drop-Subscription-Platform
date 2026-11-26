import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import "../App.css";

function Profile() {
  const [formData, setFormData] = useState({
    pickup_location: "",
    drop_location: "",
    pickup_time: "",
    drop_time: "",
  });

  const [message, setMessage] = useState("");

  // Get existing profile
  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        return;
      }

      try {
        const response = await fetch(
          "http://localhost:5000/api/profile",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (response.ok && data.profile) {
          setFormData({
            pickup_location:
              data.profile.pickup_location || "",

            drop_location:
              data.profile.drop_location || "",

            pickup_time:
              data.profile.pickup_time || "",

            drop_time:
              data.profile.drop_time || "",
          });
        }
      } catch (error) {
        console.error("Profile fetch error:", error);
      }
    };

    fetchProfile();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Save profile + create subscription
  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      setMessage("Please login first.");
      return;
    }

    setMessage("Saving...");

    try {
      // ==================================
      // STEP 1: SAVE PROFILE
      // ==================================

      const profileResponse = await fetch(
        "http://localhost:5000/api/profile",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify(formData),
        }
      );

      const profileData = await profileResponse.json();

      if (!profileResponse.ok) {
        setMessage(
          profileData.message ||
            "Failed to save profile."
        );

        return;
      }

      // ==================================
      // STEP 2: GET SELECTED PLAN
      // ==================================

      const selectedPlan = JSON.parse(
        localStorage.getItem("selectedPlan")
      );

      if (!selectedPlan) {
        setMessage(
          "Profile saved, but no subscription plan selected."
        );

        return;
      }

      // ==================================
      // STEP 3: CREATE SUBSCRIPTION
      // ==================================

      const subscriptionResponse = await fetch(
        "http://localhost:5000/api/subscription",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            plan_name: selectedPlan.planName,
            amount: selectedPlan.amount,
            duration_months:
              selectedPlan.durationMonths,
          }),
        }
      );

      const subscriptionData =
        await subscriptionResponse.json();

      if (!subscriptionResponse.ok) {
        setMessage(
          subscriptionData.message ||
            "Profile saved, but subscription creation failed."
        );

        return;
      }

      // ==================================
      // SUCCESS
      // ==================================

      setMessage(
        "Profile and subscription saved successfully! ✅"
      );

      // Remove selected plan after successful save
      localStorage.removeItem("selectedPlan");

    } catch (error) {
      console.error(
        "Profile/Subscription error:",
        error
      );

      setMessage(
        "Cannot connect to server."
      );
    }
  };

  return (
    <div className="app">

      <Navbar />

      <main className="dashboard">

        <div className="dashboard-header">

          <div>

            <p className="tagline">
              MY PROFILE
            </p>

            <h1>
              Pickup & Drop Details 📍
            </h1>

            <p>
              Set your regular pickup and drop schedule.
            </p>

          </div>

        </div>


        <section className="login-section">

          <div className="login-card">

            <h2>
              Daily Travel Details
            </h2>

            <p className="login-subtitle">
              Enter your regular commuting information.
            </p>


            <form onSubmit={handleSubmit}>

              {/* Pickup */}
              <div className="form-group">

                <label>
                  Pickup Location
                </label>

                <input
                  type="text"
                  name="pickup_location"
                  value={formData.pickup_location}
                  onChange={handleChange}
                  placeholder="Example: Rajouri Garden"
                  required
                />

              </div>


              {/* Drop */}
              <div className="form-group">

                <label>
                  Drop Location
                </label>

                <input
                  type="text"
                  name="drop_location"
                  value={formData.drop_location}
                  onChange={handleChange}
                  placeholder="Example: Connaught Place"
                  required
                />

              </div>


              {/* Pickup Time */}
              <div className="form-group">

                <label>
                  Pickup Time
                </label>

                <input
                  type="time"
                  name="pickup_time"
                  value={formData.pickup_time}
                  onChange={handleChange}
                  required
                />

              </div>


              {/* Drop Time */}
              <div className="form-group">

                <label>
                  Drop Time
                </label>

                <input
                  type="time"
                  name="drop_time"
                  value={formData.drop_time}
                  onChange={handleChange}
                  required
                />

              </div>


              <button
                type="submit"
                className="login-submit"
              >
                Save Travel Details
              </button>

            </form>


            {message && (
              <p
                style={{
                  marginTop: "15px",
                  textAlign: "center",
                  fontWeight: "600",
                }}
              >
                {message}
              </p>
            )}

          </div>

        </section>

      </main>

    </div>
  );
}

export default Profile;