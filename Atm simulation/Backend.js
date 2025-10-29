// ===============================
// ATM Backend Server (Node + MySQL)
// ===============================

const express = require("express");
const mysql = require("mysql2");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();

// Middleware
app.use(cors({ origin: "*" }));
app.use(bodyParser.json());

// ===============================
// MySQL Database Connection
// ===============================
const db = mysql.createConnection({
  host: "localhost",
  user: "root", // your MySQL username
  password: "__Bhargavraju73", // your MySQL password
  database: "atmdb" // your database name
});

db.connect(err => {
  if (err) {
    console.error("❌ DB Connection Failed!", err);
  } else {
    console.log("✅ Connected to MySQL Database!");
  }
});

// ===============================
// API Routes
// ===============================

// 1️⃣ Login API
app.post("/api/login", (req, res) => {
  const { account_no, pin } = req.body;
  if (!account_no || !pin) {
    return res.status(400).send({ success: false, message: "Missing account number or PIN" });
  }

  db.query(
    "SELECT * FROM accounts WHERE account_no = ? AND pin = ?",
    [account_no, pin],
    (err, result) => {
      if (err) return res.status(500).send({ success: false, error: err });
      if (result.length > 0) {
        res.send({ success: true, message: "Login success" });
      } else {
        res.send({ success: false, message: "Invalid PIN or Account" });
      }
    }
  );
});

// 2️⃣ Balance Check
app.get("/api/balance/:account_no", (req, res) => {
  const { account_no } = req.params;
  db.query("SELECT balance FROM accounts WHERE account_no = ?", [account_no], (err, result) => {
    if (err) return res.status(500).send({ success: false, error: err });
    if (result.length > 0) {
      res.send({ success: true, balance: result[0].balance });
    } else {
      res.send({ success: false, message: "Account not found" });
    }
  });
});

// 3️⃣ Deposit Money
app.post("/api/deposit", (req, res) => {
  const { account_no, amount } = req.body;
  if (!account_no || !amount) {
    return res.status(400).send({ success: false, message: "Missing account number or amount" });
  }

  db.query(
    "UPDATE accounts SET balance = balance + ? WHERE account_no = ?",
    [amount, account_no],
    (err, result) => {
      if (err) return res.status(500).send({ success: false, error: err });
      if (result.affectedRows > 0) {
        res.send({ success: true, message: `Deposited ₹${amount} successfully` });
      } else {
        res.send({ success: false, message: "Account not found" });
      }
    }
  );
});

// 4️⃣ Withdraw Money
app.post("/api/withdraw", (req, res) => {
  const { account_no, amount } = req.body;
  if (!account_no || !amount) {
    return res.status(400).send({ success: false, message: "Missing account number or amount" });
  }

  db.query("SELECT balance FROM accounts WHERE account_no = ?", [account_no], (err, result) => {
    if (err) return res.status(500).send({ success: false, error: err });
    if (result.length > 0 && result[0].balance >= amount) {
      db.query("UPDATE accounts SET balance = balance - ? WHERE account_no = ?", [amount, account_no]);
      res.send({ success: true, message: `Withdrew ₹${amount} successfully` });
    } else {
      res.send({ success: false, message: "Insufficient balance or account not found" });
    }
  });
});

// 5️⃣ Reset PIN
app.post("/api/resetpin", (req, res) => {
  const { account_no, newpin } = req.body;
  if (!account_no || !newpin) {
    return res.status(400).send({ success: false, message: "Missing account number or new PIN" });
  }

  db.query("UPDATE accounts SET pin = ? WHERE account_no = ?", [newpin, account_no], (err, result) => {
    if (err) return res.status(500).send({ success: false, error: err });
    if (result.affectedRows > 0) {
      res.send({ success: true, message: "PIN updated successfully" });
    } else {
      res.send({ success: false, message: "Account not found" });
    }
  });
});

// ===============================
// Start the Server
// ===============================
const PORT = 8080;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
