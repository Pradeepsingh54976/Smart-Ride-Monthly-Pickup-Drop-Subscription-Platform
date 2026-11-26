
const Razorpay = require("razorpay");
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
require("dotenv").config();

const db = require("./db");
const app = express();
const PORT = process.env.PORT || 5000;

const PLANS = {
  Monthly: { amount: 2999, duration: 1 },
  Quarterly: { amount: 7999, duration: 3 },
  Yearly: { amount: 27999, duration: 12 },
};

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is missing from the backend environment.");
}

if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
  throw new Error("Razorpay credentials are missing from the backend environment.");
}

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

app.use(cors());
app.use(express.json({ limit: "20kb" }));

function query(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.query(sql, params, (err, results) => {
      if (err) return reject(err);
      resolve(results);
    });
  });
}

function textValue(value) {
  return typeof value === "string" ? value.trim() : "";
}

function validId(value) {
  return (
    (typeof value === "number" || typeof value === "string") &&
    String(value).trim() !== "" &&
    Number.isSafeInteger(Number(value)) &&
    Number(value) > 0
  );
}


function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Please log in first.",
    });
  }

  const token = authHeader.slice(7).trim();

  if (!token) {
    return res.status(401).json({
      message: "Login token is missing.",
    });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, payload) => {
    if (err) {
      console.error("Token verification failed:", err.name);

      return res.status(401).json({
        message: "Invalid or expired token. Please log in again.",
      });
    }

    const userId = Number(payload?.id);

    if (!Number.isSafeInteger(userId) || userId <= 0) {
      return res.status(401).json({
        message: "Invalid user in token. Please log in again.",
      });
    }

    req.user = { id: userId };
    next();
  });
}


// Always check the current role stored in the database.
// Never trust a role sent by the browser.
async function requireAdmin(req, res, next) {
  try {
    const users = await query(
      "SELECT role FROM users WHERE id = ? LIMIT 1",
      [req.user.id]
    );

    if (!users.length) {
      return res.status(401).json({
        message: "User account not found",
      });
    }

    if (String(users[0].role).toLowerCase() !== "admin") {
      return res.status(403).json({
        message: "Access denied. Administrators only.",
      });
    }

    req.user.role = "admin";
    next();
  } catch (err) {
    console.error("Admin authorization error:", err);
    res.status(500).json({
      message: "Could not verify administrator permissions",
    });
  }
}

app.get("/", (req, res) => {
  res.send("RideEase Backend is running!");
});

app.get("/api/test-db", async (req, res) => {
  try {
    await query("SELECT 1");
    res.json({ message: "Database connected successfully!" });
  } catch (err) {
    console.error("Database test error:", err);
    res.status(500).json({
      message: "Database connection failed",
    });
  }
});

// REGISTER
app.post("/api/register", async (req, res) => {
  const name = textValue(req.body?.name);
  const email = textValue(req.body?.email).toLowerCase();
  const phone = textValue(req.body?.phone);
  const password = req.body?.password;

  if (!name || !email || !phone || typeof password !== "string") {
    return res.status(400).json({
      message: "All fields are required",
    });
  }

  if (
    name.length > 100 ||
    email.length > 254 ||
    phone.length > 30 ||
    password.length < 8 ||
    Buffer.byteLength(password, "utf8") > 72 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return res.status(400).json({
      message: "Please provide valid details. Password must be 8–72 bytes.",
    });
  }

  try {
    const existing = await query(
      "SELECT id FROM users WHERE email = ? LIMIT 1",
      [email]
    );

    if (existing.length) {
      return res.status(409).json({
        message: "Email is already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    // Role is deliberately not accepted from the client.
    await query(
      `INSERT INTO users (name, email, phone, password, role)
       VALUES (?, ?, ?, ?, 'user')`,
      [name, email, phone, hashedPassword]
    );

    res.status(201).json({
      message: "Registration successful!",
    });
  } catch (err) {
    console.error("Registration error:", err);

    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "Email is already registered",
      });
    }

    res.status(500).json({
      message: "Registration failed",
    });
  }
});

// LOGIN
app.post("/api/login", async (req, res) => {
  const email = textValue(req.body?.email).toLowerCase();
  const password = req.body?.password;

  if (!email || typeof password !== "string" || !password) {
    return res.status(400).json({
      message: "Email and password are required",
    });
  }

  try {
    const results = await query(
      `SELECT id, name, email, phone, password, role
       FROM users
       WHERE email = ?
       LIMIT 1`,
      [email]
    );

    if (!results.length) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const user = results[0];
    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful!",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: String(user.role).toLowerCase(),
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({
      message: "Login failed",
    });
  }
});

// GET USER PROFILE
app.get("/api/profile", authenticateToken, async (req, res) => {
  try {
    const results = await query(
      `SELECT pickup_location, drop_location, pickup_time, drop_time
       FROM user_profiles
       WHERE user_id = ?
       LIMIT 1`,
      [req.user.id]
    );

    res.json({ profile: results[0] || null });
  } catch (err) {
    console.error("Profile fetch error:", err);
    res.status(500).json({
      message: "Failed to fetch profile",
    });
  }
});

// SAVE / UPDATE USER PROFILE
app.post("/api/profile", authenticateToken, async (req, res) => {
  const pickup = textValue(req.body?.pickup_location);
  const drop = textValue(req.body?.drop_location);
  const pickupTime = textValue(req.body?.pickup_time);
  const dropTime = textValue(req.body?.drop_time);

  if (
    !pickup || !drop || !pickupTime || !dropTime ||
    pickup.length > 255 || drop.length > 255 ||
    !/^\d{2}:\d{2}(:\d{2})?$/.test(pickupTime) ||
    !/^\d{2}:\d{2}(:\d{2})?$/.test(dropTime)
  ) {
    return res.status(400).json({
      message: "Enter valid pickup, drop, and time details",
    });
  }

  try {
    await query(
      `INSERT INTO user_profiles
       (user_id, pickup_location, drop_location, pickup_time, drop_time)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         pickup_location = VALUES(pickup_location),
         drop_location = VALUES(drop_location),
         pickup_time = VALUES(pickup_time),
         drop_time = VALUES(drop_time)`,
      [req.user.id, pickup, drop, pickupTime, dropTime]
    );

    res.json({ message: "Profile saved successfully!" });
  } catch (err) {
    console.error("Profile save error:", err);
    res.status(500).json({
      message: "Failed to save profile",
    });
  }
});

// CREATE SUBSCRIPTION
// A subscription remains Pending until payment is verified.
app.post("/api/subscription", authenticateToken, async (req, res) => {
  const planName = textValue(req.body?.plan_name);
  const plan = PLANS[planName];

  if (
    !plan ||
    Number(req.body?.amount) !== plan.amount ||
    Number(req.body?.duration_months) !== plan.duration
  ) {
    return res.status(400).json({
      message: "Invalid subscription plan or amount",
    });
  }

  try {
    const result = await query(
      `INSERT INTO subscriptions
       (user_id, plan_name, amount, duration_months, status,
        start_date, end_date)
       VALUES (?, ?, ?, ?, 'Pending', CURDATE(),
               DATE_ADD(CURDATE(), INTERVAL ? MONTH))`,
      [req.user.id, planName, plan.amount, plan.duration, plan.duration]
    );

    res.status(201).json({
      message: "Subscription created. Payment is pending.",
      subscriptionId: result.insertId,
    });
  } catch (err) {
    console.error("Subscription creation error:", err);
    res.status(500).json({
      message: "Failed to create subscription",
    });
  }
});

// GET LATEST SUBSCRIPTION
app.get("/api/subscription", authenticateToken, async (req, res) => {
  try {
    const results = await query(
      `SELECT id, user_id, plan_name, amount, duration_months,
              status, start_date, end_date, created_at
       FROM subscriptions
       WHERE user_id = ?
       ORDER BY id DESC
       LIMIT 1`,
      [req.user.id]
    );

    res.json({ subscription: results[0] || null });
  } catch (err) {
    console.error("Subscription fetch error:", err);
    res.status(500).json({
      message: "Failed to fetch subscription",
    });
  }
});

// GET LATEST PAYMENT
app.get("/api/payment/latest", authenticateToken, async (req, res) => {
  try {
    const results = await query(
      `SELECT id, subscription_id, amount, payment_status,
              razorpay_order_id, razorpay_payment_id, created_at
       FROM payments
       WHERE user_id = ?
       ORDER BY id DESC
       LIMIT 1`,
      [req.user.id]
    );

    res.json({ payment: results[0] || null });
  } catch (err) {
    console.error("Payment fetch error:", err);
    res.status(500).json({
      message: "Failed to fetch payment",
    });
  }
});

// CREATE RAZORPAY ORDER
app.post("/api/payment/create-order", authenticateToken, async (req, res) => {
  const subscriptionId = req.body?.subscriptionId;

  if (!validId(subscriptionId)) {
    return res.status(400).json({
      message: "A valid subscription ID is required",
    });
  }

  try {
    const rows = await query(
      `SELECT id, user_id, plan_name, amount, duration_months, status
       FROM subscriptions
       WHERE id = ? AND user_id = ?
       LIMIT 1`,
      [Number(subscriptionId), req.user.id]
    );

    if (!rows.length) {
      return res.status(404).json({
        message: "Subscription not found",
      });
    }

    const subscription = rows[0];
    const plan = PLANS[subscription.plan_name];

    if (
      subscription.status !== "Pending" ||
      !plan ||
      Number(subscription.amount) !== plan.amount ||
      Number(subscription.duration_months) !== plan.duration
    ) {
      return res.status(400).json({
        message: "This subscription is not eligible for payment",
      });
    }

    // Avoid creating another order when one is already pending.
    const existing = await query(
      `SELECT id FROM payments
       WHERE subscription_id = ? AND user_id = ?
         AND payment_status = 'Pending'
       LIMIT 1`,
      [subscription.id, req.user.id]
    );

    if (existing.length) {
      return res.status(409).json({
        message: "A payment is already pending for this subscription. Refresh and check payment status.",
      });
    }

    const order = await razorpay.orders.create({
      amount: plan.amount * 100,
      currency: "INR",
      receipt: `rideease_${subscription.id}_${Date.now()}`,
      notes: {
        subscriptionId: String(subscription.id),
        userId: String(req.user.id),
      },
    });

    await query(
      `INSERT INTO payments
       (user_id, subscription_id, amount, payment_status, razorpay_order_id)
       VALUES (?, ?, ?, 'Pending', ?)`,
      [req.user.id, subscription.id, plan.amount, order.id]
    );

    res.json({
      message: "Payment order created",
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error("Razorpay order error:", err);
    res.status(500).json({
      message: "Failed to create payment order",
    });
  }
});

// VERIFY RAZORPAY PAYMENT
app.post("/api/payment/verify", authenticateToken, async (req, res) => {
  const orderId = req.body?.razorpay_order_id;
  const paymentId = req.body?.razorpay_payment_id;
  const signature = req.body?.razorpay_signature;

  if (
    typeof orderId !== "string" ||
    typeof paymentId !== "string" ||
    typeof signature !== "string" ||
    !orderId || !paymentId || !signature ||
    !/^[a-f0-9]{64}$/i.test(signature)
  ) {
    return res.status(400).json({
      message: "Valid payment details are required",
    });
  }

  try {
    const payments = await query(
      `SELECT id, user_id, subscription_id, amount, payment_status
       FROM payments
       WHERE razorpay_order_id = ? AND user_id = ?
       LIMIT 1`,
      [orderId, req.user.id]
    );

    if (!payments.length) {
      return res.status(404).json({
        message: "Payment record not found",
      });
    }

    const payment = payments[0];

    // Idempotent response for a payment already processed.
    if (payment.payment_status === "Paid") {
      if (payment.razorpay_payment_id === paymentId) {
        return res.json({ message: "Payment already verified" });
      }

      return res.status(409).json({
        message: "This order has already been paid",
      });
    }

    if (payment.payment_status !== "Pending") {
      return res.status(409).json({
        message: "This payment is not pending",
      });
    }

    const expected = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${orderId}|${paymentId}`)
      .digest();

    const received = Buffer.from(signature, "hex");

    if (
      received.length !== expected.length ||
      !crypto.timingSafeEqual(received, expected)
    ) {
      return res.status(400).json({
        message: "Payment verification failed",
      });
    }

    const subscriptions = await query(
      `SELECT id, plan_name, amount, duration_months, status
       FROM subscriptions
       WHERE id = ? AND user_id = ?
       LIMIT 1`,
      [payment.subscription_id, req.user.id]
    );

    if (!subscriptions.length) {
      return res.status(404).json({
        message: "Related subscription not found",
      });
    }

    const subscription = subscriptions[0];
    const plan = PLANS[subscription.plan_name];

    if (
      subscription.status !== "Pending" ||
      !plan ||
      Number(subscription.amount) !== plan.amount ||
      Number(payment.amount) !== plan.amount ||
      Number(subscription.duration_months) !== plan.duration
    ) {
      return res.status(409).json({
        message: "Subscription/payment details do not match",
      });
    }

    // Confirm with Razorpay that the payment was captured
    // for this exact order and amount.
    const razorpayPayment = await razorpay.payments.fetch(paymentId);

    if (
      razorpayPayment.order_id !== orderId ||
      Number(razorpayPayment.amount) !== plan.amount * 100 ||
      razorpayPayment.currency !== "INR" ||
      razorpayPayment.status !== "captured"
    ) {
      return res.status(400).json({
        message: "Razorpay has not confirmed a captured payment for this order",
      });
    }

    // Conditional updates prevent normal repeat requests from
    // activating the same subscription more than once.
    const updated = await query(
      `UPDATE payments
       SET payment_status = 'Paid', razorpay_payment_id = ?
       WHERE id = ? AND user_id = ? AND payment_status = 'Pending'`,
      [paymentId, payment.id, req.user.id]
    );

    if (!updated.affectedRows) {
      return res.status(409).json({
        message: "Payment status changed. Refresh and check again.",
      });
    }

    const activation = await query(
      `UPDATE subscriptions
       SET status = 'Active',
           start_date = CURDATE(),
           end_date = DATE_ADD(CURDATE(), INTERVAL duration_months MONTH)
       WHERE id = ? AND user_id = ? AND status = 'Pending'`,
      [subscription.id, req.user.id]
    );

    if (!activation.affectedRows) {
      console.error(
        "Manual review required: paid payment but subscription was not activated.",
        { paymentId: payment.id, subscriptionId: subscription.id }
      );

      return res.status(500).json({
        message: "Payment was verified, but subscription activation needs review",
      });
    }

    await query(
      `UPDATE subscriptions
       SET status = 'Inactive'
       WHERE user_id = ? AND id <> ? AND status = 'Active'`,
      [req.user.id, subscription.id]
    );

    res.json({
      message: "Payment verified and subscription activated successfully!",
    });
  } catch (err) {
    console.error("Payment verification error:", err);
    res.status(500).json({
      message: "Could not complete payment verification. If money was deducted, check payment status before retrying.",
    });
  }
});

// CREATE RIDE ASSIGNMENT — ADMIN ONLY
app.post(
  "/api/ride-assignment",
  authenticateToken,
  requireAdmin,
  async (req, res) => {
    const driverId = req.body?.driver_id;
    const vehicleId = req.body?.vehicle_id;
    const pickup = textValue(req.body?.pickup_location);
    const drop = textValue(req.body?.drop_location);
    const pickupTime = textValue(req.body?.pickup_time);
    const dropTime = textValue(req.body?.drop_time);

    if (!validId(driverId) || !validId(vehicleId)) {
      return res.status(400).json({
        message: "Valid driver and vehicle IDs are required",
      });
    }

    try {
      const drivers = await query(
        "SELECT id FROM drivers WHERE id = ? LIMIT 1",
        [Number(driverId)]
      );
      const vehicles = await query(
        "SELECT id FROM vehicles WHERE id = ? LIMIT 1",
        [Number(vehicleId)]
      );

      if (!drivers.length || !vehicles.length) {
        return res.status(400).json({
          message: "Selected driver or vehicle does not exist",
        });
      }

      // Assignment management is privileged; the admin chooses the user.
      const userId = req.body?.user_id;

      if (!validId(userId)) {
        return res.status(400).json({
          message: "A valid user_id is required for the assignment",
        });
      }

      const users = await query(
        "SELECT id FROM users WHERE id = ? LIMIT 1",
        [Number(userId)]
      );

      if (!users.length) {
        return res.status(404).json({
          message: "User not found",
        });
      }

      await query(
        `UPDATE ride_assignments
         SET status = 'Inactive'
         WHERE user_id = ? AND status = 'Active'`,
        [Number(userId)]
      );

      const result = await query(
        `INSERT INTO ride_assignments
         (user_id, driver_id, vehicle_id, pickup_location, drop_location,
          pickup_time, drop_time, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'Active')`,
        [
          Number(userId),
          Number(driverId),
          Number(vehicleId),
          pickup || null,
          drop || null,
          pickupTime || null,
          dropTime || null,
        ]
      );

      res.status(201).json({
        message: "Driver and vehicle assigned successfully!",
        assignmentId: result.insertId,
      });
    } catch (err) {
      console.error("Assignment creation error:", err);
      res.status(500).json({
        message: "Failed to create ride assignment",
      });
    }
  }
);

// GET USER RIDE ASSIGNMENT
app.get("/api/ride-assignment", authenticateToken, async (req, res) => {
  try {
    const results = await query(
      `SELECT
         ra.id,
         ra.pickup_location,
         ra.drop_location,
         ra.pickup_time,
         ra.drop_time,
         ra.status,
         d.id AS driver_id,
         d.name AS driver_name,
         d.phone AS driver_phone,
         d.license_number,
         v.id AS vehicle_id,
         v.vehicle_number,
         v.vehicle_model,
         v.vehicle_type,
         v.capacity
       FROM ride_assignments ra
       JOIN drivers d ON ra.driver_id = d.id
       JOIN vehicles v ON ra.vehicle_id = v.id
       WHERE ra.user_id = ? AND ra.status = 'Active'
       ORDER BY ra.id DESC
       LIMIT 1`,
      [req.user.id]
    );

    res.json({ assignment: results[0] || null });
  } catch (err) {
    console.error("Assignment fetch error:", err);
    res.status(500).json({
      message: "Failed to fetch ride assignment",
    });
  }
});

// ADMIN: GET USERS
app.get(
  "/api/admin/users",
  authenticateToken,
  requireAdmin,
  async (req, res) => {
    try {
      const users = await query(
        "SELECT id, name, email, phone, role FROM users ORDER BY id DESC"
      );
      res.json({ users });
    } catch (err) {
      console.error("Admin users fetch error:", err);
      res.status(500).json({
        message: "Failed to fetch users",
      });
    }
  }
);

// ADMIN: GET DRIVERS
app.get(
  "/api/admin/drivers",
  authenticateToken,
  requireAdmin,
  async (req, res) => {
    try {
      const drivers = await query(
        `SELECT id, name, phone, license_number, status
         FROM drivers ORDER BY id DESC`
      );
      res.json({ drivers });
    } catch (err) {
      console.error("Admin drivers fetch error:", err);
      res.status(500).json({
        message: "Failed to fetch drivers",
      });
    }
  }
);

// ADMIN: GET VEHICLES
app.get(
  "/api/admin/vehicles",
  authenticateToken,
  requireAdmin,
  async (req, res) => {
    try {
      const vehicles = await query(
        `SELECT id, vehicle_number, vehicle_model, vehicle_type, capacity, status
         FROM vehicles ORDER BY id DESC`
      );
      res.json({ vehicles });
    } catch (err) {
      console.error("Admin vehicles fetch error:", err);
      res.status(500).json({
        message: "Failed to fetch vehicles",
      });
    }
  }
);

// START SERVER — keep at the bottom.
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
