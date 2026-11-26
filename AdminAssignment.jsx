
import { useEffect, useState } from "react";
import "../App.css";
import Navbar from "../components/Navbar";

function AdminAssignment() {
  const [users, setUsers] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [vehicles, setVehicles] = useState([]);

  const [selectedUser, setSelectedUser] = useState("");
  const [selectedDriver, setSelectedDriver] = useState("");
  const [selectedVehicle, setSelectedVehicle] = useState("");

  const [pickupLocation, setPickupLocation] = useState("");
  const [dropLocation, setDropLocation] = useState("");
  const [pickupTime, setPickupTime] = useState("");
  const [dropTime, setDropTime] = useState("");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Fetch users, drivers, and vehicles
  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setMessage("Please log in first.");
        setLoading(false);
        return;
      }

      try {
        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const endpoints = [
          {
            url: "http://localhost:5000/api/admin/users",
            key: "users",
            label: "Users",
          },
          {
            url: "http://localhost:5000/api/admin/drivers",
            key: "drivers",
            label: "Drivers",
          },
          {
            url: "http://localhost:5000/api/admin/vehicles",
            key: "vehicles",
            label: "Vehicles",
          },
        ];

        const results = {};

        for (const endpoint of endpoints) {
          const response = await fetch(endpoint.url, {
            headers,
          });

          const data = await response.json().catch(() => ({}));

          if (response.status === 401) {
            throw new Error(
              "Your session has expired. Please log in again."
            );
          }

          if (response.status === 403) {
            throw new Error(
              "Access denied. You may not have admin permission."
            );
          }

          if (!response.ok) {
            throw new Error(
              `${endpoint.label} API error (${response.status}): ${
                data.message || "Request failed"
              }`
            );
          }

          if (!Array.isArray(data[endpoint.key])) {
            throw new Error(
              `${endpoint.label} API returned unexpected data.`
            );
          }

          results[endpoint.key] = data[endpoint.key];
        }

        setUsers(results.users);
        setDrivers(results.drivers);
        setVehicles(results.vehicles);

        setMessage(
          `Loaded ${results.users.length} users, ` +
            `${results.drivers.length} drivers, and ` +
            `${results.vehicles.length} vehicles.`
        );
      } catch (error) {
        console.error("Assignment data error:", error);
        setMessage(
          error.message || "Failed to load assignment data."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Assign driver and vehicle to selected user
  const handleAssignRide = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      setMessage("Please log in before assigning a ride.");
      return;
    }

    if (!selectedUser || !selectedDriver || !selectedVehicle) {
      setMessage("Please select a user, driver, and vehicle.");
      return;
    }

    if (!pickupLocation.trim() || !dropLocation.trim()) {
      setMessage("Please enter both pickup and drop locations.");
      return;
    }

    if (!pickupTime || !dropTime) {
      setMessage("Please select pickup and drop times.");
      return;
    }

    setSubmitting(true);
    setMessage("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/ride-assignment",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            user_id: selectedUser,
            driver_id: selectedDriver,
            vehicle_id: selectedVehicle,
            pickup_location: pickupLocation.trim(),
            drop_location: dropLocation.trim(),
            pickup_time: pickupTime,
            drop_time: dropTime,
          }),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (response.status === 401) {
        throw new Error(
          "Your session has expired. Please log in again."
        );
      }

      if (response.status === 403) {
        throw new Error(
          "Access denied. Only an authorized admin can assign rides."
        );
      }

      if (!response.ok) {
        throw new Error(data.message || "Assignment failed.");
      }

      setMessage("Driver and vehicle assigned successfully! ✅");

      // Clear form after successful assignment
      setSelectedUser("");
      setSelectedDriver("");
      setSelectedVehicle("");
      setPickupLocation("");
      setDropLocation("");
      setPickupTime("");
      setDropTime("");
    } catch (error) {
      console.error("Assignment error:", error);
      setMessage(error.message || "Failed to assign ride.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="app">
      {/* Shared navbar used across the entire RideEase application */}
      <Navbar />

      <main className="dashboard">
        {/* Page heading */}
        <div className="dashboard-header">
          <div>
            <p className="tagline">ADMIN PANEL</p>

            <h1>Driver &amp; Vehicle Assignment</h1>

            <p>Assign a driver and vehicle to a registered user.</p>
          </div>
        </div>

        {/* Assignment form */}
        <section className="ride-details">
          <div className="section-title">
            <div>
              <h2>🚕 Assign Ride</h2>
              <p>Select user, driver and vehicle</p>
            </div>
          </div>

          {loading && <p>Loading users, drivers, and vehicles...</p>}

          <form onSubmit={handleAssignRide}>
            {/* User */}
            <div style={{ marginBottom: "20px" }}>
              <label htmlFor="assignment-user">User</label>

              <select
                id="assignment-user"
                value={selectedUser}
                onChange={(e) => setSelectedUser(e.target.value)}
                required
                disabled={loading || submitting}
                style={{
                  width: "100%",
                  padding: "12px",
                  marginTop: "8px",
                }}
              >
                <option value="">Select User</option>

                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name} - {user.email}
                  </option>
                ))}
              </select>
            </div>

            {/* Driver */}
            <div style={{ marginBottom: "20px" }}>
              <label htmlFor="assignment-driver">Driver</label>

              <select
                id="assignment-driver"
                value={selectedDriver}
                onChange={(e) => setSelectedDriver(e.target.value)}
                required
                disabled={loading || submitting}
                style={{
                  width: "100%",
                  padding: "12px",
                  marginTop: "8px",
                }}
              >
                <option value="">Select Driver</option>

                {drivers.map((driver) => (
                  <option key={driver.id} value={driver.id}>
                    {driver.name} - {driver.phone}
                  </option>
                ))}
              </select>
            </div>

            {/* Vehicle */}
            <div style={{ marginBottom: "20px" }}>
              <label htmlFor="assignment-vehicle">Vehicle</label>

              <select
                id="assignment-vehicle"
                value={selectedVehicle}
                onChange={(e) => setSelectedVehicle(e.target.value)}
                required
                disabled={loading || submitting}
                style={{
                  width: "100%",
                  padding: "12px",
                  marginTop: "8px",
                }}
              >
                <option value="">Select Vehicle</option>

                {vehicles.map((vehicle) => (
                  <option key={vehicle.id} value={vehicle.id}>
                    {vehicle.vehicle_model} - {vehicle.vehicle_number}
                  </option>
                ))}
              </select>
            </div>

            {/* Pickup location */}
            <div style={{ marginBottom: "20px" }}>
              <label htmlFor="pickup-location">Pickup Location</label>

              <input
                id="pickup-location"
                type="text"
                value={pickupLocation}
                onChange={(e) => setPickupLocation(e.target.value)}
                placeholder="Enter pickup location"
                required
                disabled={submitting}
                style={{
                  width: "100%",
                  padding: "12px",
                  marginTop: "8px",
                  boxSizing: "border-box",
                }}
              />
            </div>

            {/* Drop location */}
            <div style={{ marginBottom: "20px" }}>
              <label htmlFor="drop-location">Drop Location</label>

              <input
                id="drop-location"
                type="text"
                value={dropLocation}
                onChange={(e) => setDropLocation(e.target.value)}
                placeholder="Enter drop location"
                required
                disabled={submitting}
                style={{
                  width: "100%",
                  padding: "12px",
                  marginTop: "8px",
                  boxSizing: "border-box",
                }}
              />
            </div>

            {/* Pickup time */}
            <div style={{ marginBottom: "20px" }}>
              <label htmlFor="pickup-time">Pickup Time</label>

              <input
                id="pickup-time"
                type="time"
                value={pickupTime}
                onChange={(e) => setPickupTime(e.target.value)}
                required
                disabled={submitting}
                style={{
                  width: "100%",
                  padding: "12px",
                  marginTop: "8px",
                  boxSizing: "border-box",
                }}
              />
            </div>

            {/* Drop time */}
            <div style={{ marginBottom: "20px" }}>
              <label htmlFor="drop-time">Drop Time</label>

              <input
                id="drop-time"
                type="time"
                value={dropTime}
                onChange={(e) => setDropTime(e.target.value)}
                required
                disabled={submitting}
                style={{
                  width: "100%",
                  padding: "12px",
                  marginTop: "8px",
                  boxSizing: "border-box",
                }}
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="login-btn"
              disabled={loading || submitting}
              style={{
                border: "none",
                cursor: loading || submitting ? "not-allowed" : "pointer",
                padding: "12px 25px",
                opacity: loading || submitting ? 0.7 : 1,
              }}
            >
              {submitting ? "Assigning Ride..." : "Assign Ride"}
            </button>
          </form>

          {/* Status message */}
          {message && (
            <p
              role="status"
              aria-live="polite"
              style={{
                marginTop: "20px",
                fontWeight: "600",
              }}
            >
              {message}
            </p>
          )}
        </section>
      </main>
    </div>
  );
}

export default AdminAssignment;
