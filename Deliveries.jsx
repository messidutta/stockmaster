import React from "react";
import { api } from "../main.jsx";
import { Link } from "react-router-dom";

export default function Deliveries() {
  const token = localStorage.getItem("token");
  const [products, setProducts] = React.useState([]);
  const [productId, setProductId] = React.useState("");
  const [quantity, setQuantity] = React.useState("");
  const [warehouseId, setWarehouseId] = React.useState("wh_main");
  const [msg, setMsg] = React.useState("");

  React.useEffect(() => {
    api.get("/products", { headers: { Authorization: "Bearer " + token } }).then((r) => setProducts(r.data));
  }, []);

  const submitDelivery = async () => {
    try {
      await api.post("/deliveries", { productId, warehouseId, quantity: Number(quantity) }, { headers: { Authorization: "Bearer " + token } });
      setMsg("Delivery recorded");
      setQuantity("");
    } catch (e) {
      setMsg(e?.response?.data?.error || "Error");
    }
  };

  return (
    <div className="container">
      <h2>Delivery (Outgoing)</h2>

      <div>
        <select value={productId} onChange={(e) => setProductId(e.target.value)}>
          <option value="">Select product</option>
          {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>

      <div>
        <input placeholder="warehouse id" value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)} />
      </div>

      <div>
        <input placeholder="quantity" type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
      </div>

      <button onClick={submitDelivery}>Submit Delivery</button>
      <p className="msg">{msg}</p>

      <div style={{ marginTop: 12 }}>
        <Link to="/">Back</Link>
      </div>
    </div>
  );
}
