import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";
import Navbar from "../components/Navbar";

function Plans() {
  const navigate = useNavigate();

  const [message, setMessage] = useState("");

  // Load Razorpay Checkout
  useEffect(() => {
    const script = document.createElement("script");

    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;

    document.body.appendChild(script);

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  // Choose Plan + Payment
  const handleChoosePlan = async (plan) => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    setMessage("Creating subscription...");

    try {
      // ================================
      // STEP 1: CREATE SUBSCRIPTION
      // ================================

      const subscriptionResponse = await fetch(
        "http://localhost:5000/api/subscription",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            plan_name: plan.name,
            amount: plan.amount,
            duration_months: plan.duration,
          }),
        }
      );

      const subscriptionData =
        await subscriptionResponse.json();

      if (!subscriptionResponse.ok) {
        setMessage(
          subscriptionData.message ||
            "Failed to create subscription."
        );
        return;
      }

      const subscriptionId =
        subscriptionData.subscriptionId;

      // ================================
      // STEP 2: CREATE RAZORPAY ORDER
      // ================================

      setMessage("Creating payment order...");

      const orderResponse = await fetch(
        "http://localhost:5000/api/payment/create-order",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            amount: plan.amount,
            subscriptionId: subscriptionId,
          }),
        }
      );

      const orderData = await orderResponse.json();

      if (!orderResponse.ok) {
        setMessage(
          orderData.message ||
            "Failed to create payment order."
        );
        return;
      }

      // ================================
      // STEP 3: CHECK RAZORPAY
      // ================================

      if (!window.Razorpay) {
        setMessage(
          "Razorpay is still loading. Please try again."
        );
        return;
      }

      // ================================
      // STEP 4: RAZORPAY CHECKOUT
      // ================================

      const options = {
        key: orderData.key,

        amount: orderData.amount,

        currency: orderData.currency,

        name: "RideEase",

        description: `${plan.name} Subscription`,

        order_id: orderData.orderId,

       handler: async function (response) {
  try {
    console.log("Payment successful:", response);

    const verifyResponse = await fetch(
      "http://localhost:5000/api/payment/verify",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          razorpay_order_id: response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature,
        }),
      }
    );

    const verifyData = await verifyResponse.json();

    if (!verifyResponse.ok) {
      throw new Error(
        verifyData.message || "Payment verification failed"
      );
    }

    console.log("Payment verified:", verifyData);

    setMessage("Payment successful and verified! ✅");

    setTimeout(() => {
      navigate("/dashboard");
    }, 1000);
  } catch (error) {
    console.error("Payment verification error:", error);
    setMessage(error.message || "Payment verification failed");
  }
},

        prefill: {
          name:
            JSON.parse(
              localStorage.getItem("user")
            )?.name || "",

          email:
            JSON.parse(
              localStorage.getItem("user")
            )?.email || "",

          contact:
            JSON.parse(
              localStorage.getItem("user")
            )?.phone || "",
        },

        theme: {
          color: "#2563eb",
        },
      };

      const razorpay =
        new window.Razorpay(options);

      razorpay.open();

    } catch (error) {
      console.error(
        "Payment error:",
        error
      );

      setMessage(
        "Something went wrong. Please try again."
      );
    }
  };

  return (
    <div className="app">

      <Navbar />

      {/* Plans Header */}

      <section className="plans-hero">

        <p className="tagline">
          SIMPLE & FLEXIBLE SUBSCRIPTIONS
        </p>

        <h1>
          Choose Your <span>Ride Plan</span>
        </h1>

        <p>
          Select a subscription that fits your
          daily travel needs. Pay once and enjoy
          reliable pickup and drop service.
        </p>

      </section>


      {/* Plans */}

      <section className="plans-section">

        {/* MONTHLY */}

        <div className="plan-card">

          <div className="plan-icon">
            📅
          </div>

          <h2>Monthly</h2>

          <p className="plan-description">
            Perfect for regular daily commuters.
          </p>

          <div className="price">
            ₹2,999
            <span>/month</span>
          </div>

          <ul>
            <li>✓ Fixed pickup & drop</li>
            <li>✓ Fixed daily timings</li>
            <li>✓ Assigned driver & vehicle</li>
            <li>✓ Daily ride reminders</li>
            <li>✓ Customer support</li>
          </ul>

          <button
            className="plan-btn"
            onClick={() =>
              handleChoosePlan({
                name: "Monthly",
                amount: 2999,
                duration: 1,
              })
            }
          >
            Choose Plan
          </button>

        </div>


        {/* QUARTERLY */}

        <div className="plan-card popular">

          <div className="popular-badge">
            MOST POPULAR
          </div>

          <div className="plan-icon">
            ⭐
          </div>

          <h2>Quarterly</h2>

          <p className="plan-description">
            Save more with a 3-month subscription.
          </p>

          <div className="price">
            ₹7,999
            <span>/3 months</span>
          </div>

          <ul>
            <li>✓ Fixed pickup & drop</li>
            <li>✓ Fixed daily timings</li>
            <li>✓ Same driver & vehicle</li>
            <li>✓ Priority customer support</li>
            <li>✓ Daily ride reminders</li>
          </ul>

          <button
            className="plan-btn"
            onClick={() =>
              handleChoosePlan({
                name: "Quarterly",
                amount: 7999,
                duration: 3,
              })
            }
          >
            Choose Plan
          </button>

        </div>


        {/* YEARLY */}

        <div className="plan-card">

          <div className="plan-icon">
            🏆
          </div>

          <h2>Yearly</h2>

          <p className="plan-description">
            Best value for long-term commuters.
          </p>

          <div className="price">
            ₹27,999
            <span>/year</span>
          </div>

          <ul>
            <li>✓ Fixed pickup & drop</li>
            <li>✓ Fixed daily timings</li>
            <li>✓ Same driver & vehicle</li>
            <li>✓ Priority support</li>
            <li>✓ Best subscription value</li>
          </ul>

          <button
            className="plan-btn"
            onClick={() =>
              handleChoosePlan({
                name: "Yearly",
                amount: 27999,
                duration: 12,
              })
            }
          >
            Choose Plan
          </button>

        </div>

      </section>


      {/* Message */}

      {message && (
        <p
          style={{
            textAlign: "center",
            marginTop: "20px",
            fontWeight: "600",
          }}
        >
          {message}
        </p>
      )}


      {/* Bottom CTA */}

      <section className="plans-cta">

        <h2>
          Your Daily Ride Starts Here
        </h2>

        <p>
          Choose a plan and enjoy comfortable,
          reliable transportation every day.
        </p>

        <button
          className="primary-btn"
          onClick={() =>
            handleChoosePlan({
              name: "Monthly",
              amount: 2999,
              duration: 1,
            })
          }
        >
          Get Started
        </button>

      </section>

    </div>
  );
}

export default Plans;