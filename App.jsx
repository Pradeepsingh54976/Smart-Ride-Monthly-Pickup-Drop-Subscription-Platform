import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./Pages/Home";
import HowItWorks from "./Pages/HowItWorks";
import Plans from "./Pages/Plans";
import About from "./Pages/About";
import Login from "./Pages/Login";
import Register from "./Pages/Register";
import Dashboard from "./Pages/Dashboard";
import ProtectedRoute from "./Pages/ProtectedRoute";
import Profile from "./Pages/Profile";
import AdminAssignment from "./Pages/AdminAssignment";

function App() {
  return (
    <BrowserRouter>

      <Routes>

        {/* ================================
            PUBLIC PAGES
        ================================= */}

        <Route path="/" element={<Home />} />

        <Route
          path="/how-it-works"
          element={<HowItWorks />}
        />

        <Route
          path="/plans"
          element={<Plans />}
        />

        <Route
          path="/about"
          element={<About />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />


        {/* ================================
            PROTECTED DASHBOARD
        ================================= */}

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />


        {/* ================================
            PROTECTED PROFILE
        ================================= */}

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />


        {/* ================================
            ADMIN ASSIGNMENT
        ================================= */}

        <Route
          path="/admin/assignment"
          element={
            <ProtectedRoute>
              <AdminAssignment />
            </ProtectedRoute>
          }
        />

      </Routes>

    </BrowserRouter>
  );
}

export default App;