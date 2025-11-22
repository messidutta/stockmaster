const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { Low } = require("lowdb");
const { JSONFile } = require("lowdb/node");
const { nanoid } = require("nanoid");
const path = require("path");

const app = express();
const PORT = 4000;
const JWT_SECRET = "secret123"; // you can change this

app.use(cors());
app.use(bodyParser.json());

// -----------------
// Database setup
// -----------------
const file = path.join(__dirname, "data", "db.json");
const adapter = new JSONFile(file);

// IMPORTANT: give Low default data here
const db = new Low(adapter, {
  users: [],
  products: [],
  warehouses: [
    { id: "wh_main", name: "Main Warehouse", location: "Default" }
  ],
  stocks: [],
  movements: []
});

// -----------------
// Auth middleware
// -----------------
function auth(req, res, next) {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    const data = jwt.verify(token, JWT_SECRET);
    req.user = data;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Unauthorized" });
  }
}

// -----------------
// SIGNUP
// -----------------
app.post("/api/signup", async (req, res) => {
  const { name, email, password } = req.body;

  await db.read();

  if (db.data.users.find((u) => u.email === email)) {
    return res.status(400).json({ error: "Email already exists" });
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = { id: nanoid(), name, email, password: hashed };

  db.data.users.push(user);
  await db.write();

  res.json({ message: "User created!" });
});

// -----------------
// LOGIN
// -----------------
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;

  await db.read();

  const user = db.data.users.find((u) => u.email === email);
  if (!user) return res.status(400).json({ error: "User not found" });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(400).json({ error: "Wrong password" });

  const token = jwt.sign({ id: user.id }, JWT_SECRET);
  res.json({ token });
});

// -----------------
// ADD PRODUCT
// -----------------
app.post("/api/products", auth, async (req, res) => {
  const { name, sku, initialStock } = req.body;

  await db.read();

  const product = { id: nanoid(), name, sku };
  db.data.products.push(product);

  // Initial stock goes to main warehouse
  if (initialStock && initialStock > 0) {
    db.data.stocks.push({
      id: nanoid(),
      productId: product.id,
      warehouseId: "wh_main",
      quantity: Number(initialStock)
    });
  }

  await db.write();
  res.json(product);
});

// -----------------
// GET PRODUCTS
// -----------------
app.get("/api/products", auth, async (req, res) => {
  await db.read();

  const list = db.data.products.map((p) => {
    const stock = db.data.stocks
      .filter((s) => s.productId === p.id)
      .map((s) => s.quantity)
      .reduce((a, b) => a + b, 0);

    return { ...p, totalStock: stock };
  });

  res.json(list);
});
// -----------------
// RECEIPTS (INCOMING STOCK)
// -----------------
app.post("/api/receipts", auth, async (req, res) => {
  const { productId, quantity, warehouseId } = req.body;

  await db.read();

  // use main warehouse by default
  const whId = warehouseId || "wh_main";
  const qty = Number(quantity) || 0;
  if (!productId || qty <= 0) {
    return res.status(400).json({ error: "productId and positive quantity are required" });
  }

  // make sure product exists
  const product = db.data.products.find((p) => p.id === productId);
  if (!product) {
    return res.status(404).json({ error: "Product not found" });
  }

  // update stock: increment existing row or create new one
  let stockRow = db.data.stocks.find(
    (s) => s.productId === productId && s.warehouseId === whId
  );

  if (stockRow) {
    stockRow.quantity += qty;
  } else {
    stockRow = {
      id: nanoid(),
      productId,
      warehouseId: whId,
      quantity: qty,
    };
    db.data.stocks.push(stockRow);
  }

  // record movement (for future history screen)
  db.data.movements.push({
    id: nanoid(),
    type: "RECEIPT",
    productId,
    warehouseId: whId,
    quantity: qty,
    createdAt: new Date().toISOString(),
  });

  await db.write();

  res.json({
    message: "Receipt recorded",
    stockRow,
  });
});
// DELIVERY (OUTGOING STOCK)
app.post("/api/deliveries", auth, async (req, res) => {
  const { productId, warehouseId, quantity } = req.body;

  await db.read();

  const stock = db.data.stocks.find(
    s => s.productId === productId && s.warehouseId === warehouseId
  );

  if (!stock || stock.quantity < quantity) {
    return res.status(400).json({ error: "Not enough stock" });
  }

  stock.quantity -= quantity;

  db.data.movements.push({
    id: nanoid(),
    type: "delivery",
    productId,
    warehouseId,
    quantity,
    date: new Date().toISOString()
  });

  await db.write();
  res.json({ message: "Delivery processed" });
});
// INTERNAL TRANSFER
app.post("/api/transfers", auth, async (req, res) => {
  const { productId, fromWarehouse, toWarehouse, quantity } = req.body;

  await db.read();

  const from = db.data.stocks.find(
    s => s.productId === productId && s.warehouseId === fromWarehouse
  );

  if (!from || from.quantity < quantity) {
    return res.status(400).json({ error: "Not enough stock in source" });
  }

  from.quantity -= quantity;

  let to = db.data.stocks.find(
    s => s.productId === productId && s.warehouseId === toWarehouse
  );

  if (!to) {
    to = {
      id: nanoid(),
      productId,
      warehouseId: toWarehouse,
      quantity: 0
    };
    db.data.stocks.push(to);
  }

  to.quantity += quantity;

  db.data.movements.push({
    id: nanoid(),
    type: "transfer",
    fromWarehouse,
    toWarehouse,
    productId,
    quantity,
    date: new Date().toISOString()
  });

  await db.write();
  res.json({ message: "Transfer completed" });
});
// STOCK ADJUSTMENT
app.post("/api/adjust", auth, async (req, res) => {
  const { productId, warehouseId, correctedQuantity, reason } = req.body;

  await db.read();

  let stock = db.data.stocks.find(
    s => s.productId === productId && s.warehouseId === warehouseId
  );

  if (!stock) {
    stock = {
      id: nanoid(),
      productId,
      warehouseId,
      quantity: 0
    };
    db.data.stocks.push(stock);
  }

  const oldQty = stock.quantity;
  stock.quantity = correctedQuantity;

  db.data.movements.push({
    id: nanoid(),
    type: "adjustment",
    productId,
    warehouseId,
    oldQty,
    newQty: correctedQuantity,
    reason,
    date: new Date().toISOString()
  });

  await db.write();

  res.json({ message: "Stock adjusted" });
});


// -----------------
// DASHBOARD
// -----------------
app.get("/api/dashboard", auth, async (req, res) => {
  await db.read();

  const totalProducts = db.data.products.length;
  const totalStock = db.data.stocks.reduce((a, s) => a + s.quantity, 0);
  const lowStock = db.data.products.filter((p) => {
    const qty = db.data.stocks
      .filter((s) => s.productId === p.id)
      .map((s) => s.quantity)
      .reduce((a, b) => a + b, 0);
    return qty <= 5;
  }).length;

  res.json({ totalProducts, totalStock, lowStock });
});

// -----------------
// START SERVER
// -----------------
app.listen(PORT, () => console.log("Backend running on port", PORT));
