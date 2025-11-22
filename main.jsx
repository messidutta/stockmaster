import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate, Link } from "react-router-dom";
import "./index.css";
import axios from "axios";

import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Products from "./pages/Products.jsx";
import Receipts from "./pages/Receipts.jsx";
import Deliveries from "./pages/Deliveries.jsx";
import Transfers from "./pages/Transfers.jsx";
import Adjust from "./pages/Adjust.jsx";

export const api = axios.create({
  baseURL: "http://localhost:4000/api",
});

function useAuth() {
  return localStorage.getItem("token");
}

function Nav() {
  const token = useAuth();
  return token ? (
    <nav className="nav">
      <Link to="/">Dashboard</Link>
      <Link to="/products">Products</Link>
      <Link to="/receipts">Receipts</Link>
      <Link to="/deliveries">Deliveries</Link>
      <Link to="/transfers">Transfers</Link>
      <Link to="/adjust">Adjust</Link>
      <button
        onClick={() => {
          localStorage.removeItem("token");
          window.location.href = "/login";
        }}
        className="btn-logout"
      >
        Logout
      </button>
    </nav>
  ) : null;
}

function AppRoutes() {
  const token = useAuth();
  return (
    <BrowserRouter>
      <Nav />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={token ? <Dashboard /> : <Navigate to="/login" />} />
        <Route path="/products" element={token ? <Products /> : <Navigate to="/login" />} />
        <Route path="/receipts" element={token ? <Receipts /> : <Navigate to="/login" />} />
        <Route path="/deliveries" element={token ? <Deliveries /> : <Navigate to="/login" />} />
        <Route path="/transfers" element={token ? <Transfers /> : <Navigate to="/login" />} />
        <Route path="/adjust" element={token ? <Adjust /> : <Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  );
}

createRoot(document.getElementById("root")).render(<AppRoutes />);
