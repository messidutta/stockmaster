import React from "react";
import { api } from "../main.jsx";
import { Link } from "react-router-dom";

export default function Transfers() {
  const token = localStorage.getItem("token");
  const [products, setProducts] = React.useState([]);
  const [productId, setProductId] = React.useState("");
  const [fromWh, setFromWh] = React.useState("wh_main");
  const [toWh, setToWh] = React.useState("");
  const [quantity, setQuantity] = React.useState("");
  const [msg, setMsg] = React.useState("");

  React.useEffect(() => {
    api.get("/products", { headers: { Authorization: "Bearer " + token } }).then((r) => setProducts(r.data));
  }, []);

  const submitTransfer = async () => {
    try {
      await api.post("/transfers", { productId, fromWarehouse: fromWh, toWarehouse: toWh, quantity: Number(quantity) }, { headers: { Authorization: "Bearer " + token } });
      setMsg("Transfer done");
      setQuantity(""); setToWh(""); setProductId("");
    } catch (e) {
      setMsg(e?.response?.data?.error || "Error");
    }
  };

  return (
    <div className="container">
      <h2>Internal Transfer</h2>

      <div>
        <select value={productId} onChange={(e) => setProductId(e.target.value)}>
          <option value="">Select product</option>
          {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>

      <div>
        <input placeholder="from warehouse id" value={fromWh} onChange={(e) => setFromWh(e.target.value)} />
      </div>

      <div>
        <input placeholder="to warehouse id" value={toWh} onChange={(e) => setToWh(e.target.value)} />
      </div>

      <div>
        <input placeholder="quantity" type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
      </div>

      <button onClick={submitTransfer}>Submit Transfer</button>
      <p className="msg">{msg}</p>

      <div style={{ marginTop: 12 }}>
        <Link to="/">Back</Link>
      </div>
    </div>
  );
}
