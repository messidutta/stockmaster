import React from "react";
import { api } from "../main.jsx";

export default function Products() {
  const token = localStorage.getItem("token");
  const [list, setList] = React.useState([]);
  const [name, setName] = React.useState("");
  const [sku, setSku] = React.useState("");
  const [initialStock, setInitial] = React.useState(0);

  const load = () =>
    api.get("/products", { headers: { Authorization: "Bearer " + token } }).then((r) => setList(r.data));

  React.useEffect(() => {
    load();
  }, []);

  const addProduct = async () => {
    await api.post("/products", { name, sku, initialStock: Number(initialStock) }, { headers: { Authorization: "Bearer " + token } });
    setName(""); setSku(""); setInitial(0); load();
  };

  return (
    <div className="container">
      <h2>Products</h2>
      <input placeholder="name" value={name} onChange={(e) => setName(e.target.value)} />
      <input placeholder="sku" value={sku} onChange={(e) => setSku(e.target.value)} />
      <input placeholder="initial stock" type="number" value={initialStock} onChange={(e) => setInitial(e.target.value)} />
      <button onClick={addProduct}>Add</button>

      <h3>List</h3>
      {list.map((p) => (
        <div key={p.id} className="list-row">
          <div>{p.name}</div>
          <div>Stock: {p.totalStock}</div>
        </div>
      ))}
    </div>
  );
}
