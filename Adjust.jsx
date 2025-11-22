import React from "react";
import { api } from "../main.jsx";
import { Link } from "react-router-dom";

export default function Adjust() {
  const token = localStorage.getItem("token");
  const [products, setProducts] = React.useState([]);
  const [productId, setProductId] = React.useState("");
  const [warehouseId, setWarehouseId] = React.useState("wh_main");
  const [newQty, setNewQty] = React.useState("");
  const [note, setNote] = React.useState("");
  const [msg, setMsg] = React.useState("");

  React.useEffect(() => {
    api.get("/products", { headers: { Authorization: "Bearer " + token } }).then((r) => setProducts(r.data));
  }, []);

  const submitAdjust = async () => {
    try {
      await api.post("/adjust", { productId, warehouseId, correctedQuantity: Number(newQty), reason: note }, { headers: { Authorization: "Bearer " + token } });
      setMsg("Adjusted");
      setNewQty(""); setNote("");
    } catch (e) {
      setMsg("Error");
    }
  };

  return (
    <div className="container">
      <h2>Inventory Adjustment</h2>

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
        <input placeholder="new quantity" type="number" value={newQty} onChange={(e) => setNewQty(e.target.value)} />
      </div>

      <div>
        <input placeholder="note (reason)" value={note} onChange={(e) => setNote(e.target.value)} />
      </div>

      <button onClick={submitAdjust}>Submit Adjustment</button>
      <p className="msg">{msg}</p>

      <div style={{ marginTop: 12 }}>
        <Link to="/">Back</Link>
      </div>
    </div>
  );
}
