import React from "react";
import { api } from "../main.jsx";
import { Link } from "react-router-dom";

export default function Receipts() {
  const token = localStorage.getItem("token");
  const [products, setProducts] = React.useState([]);
  const [productId, setProductId] = React.useState("");
  const [quantity, setQuantity] = React.useState("");
  const [msg, setMsg] = React.useState("");

  React.useEffect(() => {
    api.get("/products", { headers: { Authorization: "Bearer " + token } }).then((r) => setProducts(r.data));
  }, []);

  const submitReceipt = async () => {
    try {
      await api.post("/receipts", { productId, quantity: Number(quantity) }, { headers: { Authorization: "Bearer " + token } });
      setMsg("Stock received!");
      setQuantity("");
    } catch (e) {
      setMsg("Error saving receipt");
    }
  };

  return (
    <div className="container">
      <h2>Receipts (Incoming Stock)</h2>

      <div>
        <label>Product: </label>
        <select value={productId} onChange={(e) => setProductId(e.target.value)}>
          <option value="">-- select product --</option>
          {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>

      <div>
        <input placeholder="quantity" type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
      </div>

      <button onClick={submitReceipt}>Save Receipt</button>
      <p className="msg">{msg}</p>

      <div style={{ marginTop: 12 }}>
        <Link to="/">Back to Dashboard</Link>
      </div>
    </div>
  );
}
