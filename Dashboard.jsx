import React from "react";
import { api } from "../main.jsx";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const [kpi, setKpi] = React.useState({});
  const token = localStorage.getItem("token");

  React.useEffect(() => {
    api.get("/dashboard", { headers: { Authorization: "Bearer " + token } })
      .then((r) => setKpi(r.data))
      .catch(() => setKpi({}));
  }, []);

  return (
    <div className="container">
      <h2>Dashboard</h2>
      <div className="kpi-row">
        <div className="card">
          <div className="card-title">Total Products</div>
          <div className="card-value">{kpi.totalProducts ?? 0}</div>
        </div>
        <div className="card">
          <div className="card-title">Total Stock</div>
          <div className="card-value">{kpi.totalStock ?? 0}</div>
        </div>
        <div className="card">
          <div className="card-title">Low Stock</div>
          <div className="card-value">{kpi.lowStock ?? 0}</div>
        </div>
      </div>

      <div style={{ marginTop: 20 }}>
        <Link to="/products">Manage Products</Link> | <Link to="/receipts">Receive Stock</Link>
      </div>
    </div>
  );
}
