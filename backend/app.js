const path = require("path");
const fs = require("fs");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const userRoutes = require("./routes/userRoutes");
const storeRoutes = require("./routes/storeRoutes");
const productRoutes = require("./routes/productRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const debtRoutes = require("./routes/debtRoutes");
const expenseRoutes = require("./routes/expenseRoutes");
const clientRoutes = require("./routes/clientRoutes");
const loyaltyRoutes = require("./routes/loyaltyRoutes");
const noteRoutes = require("./routes/noteRoutes");
const purchaseRoutes = require("./routes/purchaseRoutes");
const auditRoutes = require("./routes/auditRoutes");
const printerRoutes = require("./routes/printerRoutes");
const { router: backupRouter } = require("./routes/backupRoutes");

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.get("/health", (req, res) => {
  res.json({
    message: "OK",
    dbConnected: mongoose.connection.readyState === 1,
  });
});

// API Routes
app.use("/users", userRoutes);
app.use("/stores", storeRoutes);
app.use("/products", productRoutes);
app.use("/transactions", transactionRoutes);
app.use("/debts", debtRoutes);
app.use("/expenses", expenseRoutes);
app.use("/clients", clientRoutes);
app.use("/loyalty", loyaltyRoutes);
app.use("/notes", noteRoutes);
app.use("/purchases", purchaseRoutes);
app.use("/audit", auditRoutes);
app.use("/printers", printerRoutes);
app.use("/backup", backupRouter);

// Serve React frontend build from the same webserver
const frontendBuildPath = path.join(__dirname, "..", "frontend", "build");
if (fs.existsSync(frontendBuildPath)) {
  app.use(express.static(frontendBuildPath));

  app.get("*", (req, res, next) => {
    if (req.method !== "GET") return next();
    const indexPath = path.join(frontendBuildPath, "index.html");
    if (fs.existsSync(indexPath)) {
      return res.sendFile(indexPath);
    }
    next();
  });
}

module.exports = app;
