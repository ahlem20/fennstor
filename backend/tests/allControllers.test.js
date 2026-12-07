const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const http = require("node:http");
const jwt = require("jsonwebtoken");

// Isolate backup directory for tests
const tmpBackupDir = fs.mkdtempSync(path.join(os.tmpdir(), "fennstor-backup-test-"));
process.env.BACKUP_DIR = tmpBackupDir;

const app = require("../app");
const { connectDB, disconnectDB } = require("../config/db");
const { getJwtSecret } = require("../config/jwtSecret");

const User = require("../models/User");
const Store = require("../models/Store");
const Product = require("../models/Product");
const Transaction = require("../models/Transaction");
const Debt = require("../models/Debt");
const Expense = require("../models/Expense");
const Client = require("../models/Client");
const LoyaltySettings = require("../models/LoyaltySettings");
const Note = require("../models/Note");
const Purchase = require("../models/Purchase");
const AuditLog = require("../models/AuditLog");

let server;
let baseUrl;
const testPrefix = `test_${Date.now()}`;

// Track created IDs/storeId for cleanup
let adminUserId = null;
let storeId = null;
let adminToken = null;

function request(method, urlPath, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(urlPath, baseUrl);
    const headers = {};
    if (body !== null) headers["Content-Type"] = "application/json";
    if (token) headers.Authorization = `Bearer ${token}`;

    const req = http.request(url, { method, headers }, (res) => {
      let raw = "";
      res.on("data", (chunk) => (raw += chunk));
      res.on("end", () => {
        let parsed = raw;
        try {
          parsed = JSON.parse(raw);
        } catch (_) {}
        resolve({ status: res.statusCode, body: parsed, raw });
      });
    });
    req.on("error", reject);
    if (body !== null) req.write(JSON.stringify(body));
    req.end();
  });
}

test.before(async () => {
  await connectDB();
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

test.after(async () => {
  // Clean up all test documents from MongoDB
  if (storeId) {
    await Promise.all([
      User.deleteMany({ storeId }),
      Store.deleteMany({ _id: storeId }),
      Product.deleteMany({ storeId }),
      Transaction.deleteMany({ storeId }),
      Debt.deleteMany({ storeId }),
      Expense.deleteMany({ storeId }),
      Client.deleteMany({ storeId }),
      LoyaltySettings.deleteMany({ storeId }),
      Note.deleteMany({ storeId }),
      Purchase.deleteMany({ storeId }),
      AuditLog.deleteMany({ storeId }),
    ]);
  }
  if (adminUserId) {
    await User.deleteMany({ _id: adminUserId });
  }
  await disconnectDB();

  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  fs.rmSync(tmpBackupDir, { recursive: true, force: true });
});

test("1. Health & Single-Webserver Frontend Serving", async () => {
  const health = await request("GET", "/health");
  assert.equal(health.status, 200);
  assert.equal(health.body.message, "OK");
  assert.equal(health.body.dbConnected, true);

  const indexPath = path.join(__dirname, "..", "..", "frontend", "build", "index.html");
  if (fs.existsSync(indexPath)) {
    const home = await request("GET", "/");
    assert.equal(home.status, 200);
    assert.ok(home.raw.includes("<!doctype html>") || home.raw.includes("<html"));
  }
});

test("2. User & Store Controllers (signup, create store, login, get/update store, get users, logout)", async () => {
  const username = `${testPrefix}_admin`;
  const password = "Password123!";

  // Create admin user
  const createRes = await request("POST", "/users/create", {
    username,
    password,
    role: "admin",
  });
  assert.equal(createRes.status, 201);
  assert.equal(createRes.body.user.username, username);
  assert.equal(createRes.body.user.password, undefined);
  adminUserId = createRes.body.user._id;

  // Create store for owner
  const storeRes = await request("POST", "/stores", {
    name: `${testPrefix} Store`,
    description: "Test store",
    ownerId: adminUserId,
  });
  assert.equal(storeRes.status, 201);
  storeId = storeRes.body.store._id;
  assert.ok(storeId);

  // Login
  const loginRes = await request("POST", "/users/login", { username, password });
  assert.equal(loginRes.status, 200);
  assert.ok(loginRes.body.token);
  assert.equal(loginRes.body.user.storeId, storeId);
  adminToken = loginRes.body.token;

  // Get users by store
  const usersRes = await request("GET", `/users/store?storeId=${storeId}`, null, adminToken);
  assert.equal(usersRes.status, 200);
  assert.ok(Array.isArray(usersRes.body));
  assert.equal(usersRes.body.length, 1);

  // Get stores by owner & by ID & update store
  const storesList = await request("GET", "/stores", null, adminToken);
  assert.equal(storesList.status, 200);
  assert.ok(storesList.body.some((s) => String(s._id) === storeId));

  const storeGet = await request("GET", `/stores/${storeId}`, null, adminToken);
  assert.equal(storeGet.status, 200);
  assert.equal(storeGet.body.name, `${testPrefix} Store`);

  const storePatch = await request(
    "PATCH",
    `/stores/${storeId}`,
    { invoiceSettings: { headerText: "Welcome!" } },
    adminToken
  );
  assert.equal(storePatch.status, 200);
  assert.equal(storePatch.body.invoiceSettings.headerText, "Welcome!");

  // Logout
  const logoutRes = await request("POST", "/users/logout", {}, adminToken);
  assert.equal(logoutRes.status, 200);
});

test("3. Product Controller (add, list, search, getById, getByBarcode, update, delete)", async () => {
  const addRes = await request(
    "POST",
    "/products",
    {
      storeId,
      name: "Espresso Beans",
      category: "Coffee",
      barcode: `${testPrefix}_001`,
      price: 15,
      costPrice: 8,
      stock: 30,
      minStock: 5,
    },
    adminToken
  );
  assert.equal(addRes.status, 201);
  const prodId = addRes.body._id;

  const listRes = await request("GET", `/products/products?storeId=${storeId}`, null, adminToken);
  assert.equal(listRes.status, 200);
  assert.equal(listRes.body.length, 1);

  const searchRes = await request("GET", `/products/products/search?storeId=${storeId}&q=Espresso`, null, adminToken);
  assert.equal(searchRes.status, 200);
  assert.equal(searchRes.body.length, 1);

  const byIdRes = await request("GET", `/products/products/${prodId}`, null, adminToken);
  assert.equal(byIdRes.status, 200);
  assert.equal(byIdRes.body.name, "Espresso Beans");

  const byBarcodeRes = await request("GET", `/products/${testPrefix}_001`, null, adminToken);
  assert.equal(byBarcodeRes.status, 200);
  assert.equal(byBarcodeRes.body._id, prodId);

  const updRes = await request("PUT", `/products/${prodId}`, { price: 18 }, adminToken);
  assert.equal(updRes.status, 200);
  assert.equal(updRes.body.price, 18);

  // Create a second product and delete it
  const tempProd = await request(
    "POST",
    "/products",
    { storeId, name: "Temp Item", barcode: `${testPrefix}_DEL`, price: 5, stock: 1 },
    adminToken
  );
  assert.equal(tempProd.status, 201);
  const delRes = await request("DELETE", `/products/${tempProd.body._id}`, null, adminToken);
  assert.equal(delRes.status, 200);
});

test("4. Transaction Controller (sale deducts stock, return restores stock, prevents over-return)", async () => {
  const saleRes = await request(
    "POST",
    "/transactions",
    { storeId, barcode: `${testPrefix}_001`, quantity: 5, transactionType: "sale" },
    adminToken
  );
  assert.equal(saleRes.status, 201);
  const txId = saleRes.body.transaction._id;
  assert.equal(saleRes.body.transaction.total, 90); // 5 * 18

  let prod = await Product.findOne({ storeId, barcode: `${testPrefix}_001` });
  assert.equal(prod.stock, 25);

  const txList = await request("GET", `/transactions?storeId=${storeId}`, null, adminToken);
  assert.equal(txList.status, 200);
  assert.equal(txList.body.length, 1);

  const retRes = await request(
    "POST",
    `/transactions/${txId}/return`,
    { quantity: 2, reason: "Damaged" },
    adminToken
  );
  assert.equal(retRes.status, 201);
  assert.equal(retRes.body.returnTransaction.total, -36);

  prod = await Product.findOne({ storeId, barcode: `${testPrefix}_001` });
  assert.equal(prod.stock, 27);

  const overRet = await request(
    "POST",
    `/transactions/${txId}/return`,
    { quantity: 4, reason: "Too many" },
    adminToken
  );
  assert.equal(overRet.status, 400);
});

test("5. Debt, Expense, Client, Loyalty, Note, Purchase Controllers", async () => {
  // Debt
  const debtCreate = await request(
    "POST",
    "/debts",
    { storeId, partyName: "Alice", partyType: "client", amount: 100, paidAmount: 20 },
    adminToken
  );
  assert.equal(debtCreate.status, 201);
  const debtId = debtCreate.body._id;

  const debtList = await request("GET", `/debts?storeId=${storeId}`, null, adminToken);
  assert.equal(debtList.status, 200);
  assert.equal(debtList.body.length, 1);

  const debtUpd = await request("PUT", `/debts/${debtId}`, { paidAmount: 50 }, adminToken);
  assert.equal(debtUpd.status, 200);
  assert.equal(debtUpd.body.paidAmount, 50);

  const debtDel = await request("DELETE", `/debts/${debtId}`, null, adminToken);
  assert.equal(debtDel.status, 200);

  // Expense
  const expCreate = await request(
    "POST",
    "/expenses",
    { storeId, title: "Electricity", amount: 75, category: "Utilities" },
    adminToken
  );
  assert.equal(expCreate.status, 201);
  const expList = await request("GET", `/expenses?storeId=${storeId}`, null, adminToken);
  assert.equal(expList.status, 200);
  assert.equal(expList.body.length, 1);
  const expDel = await request("DELETE", `/expenses/${expCreate.body._id}`, null, adminToken);
  assert.equal(expDel.status, 200);

  // Client & Loyalty
  const clientCreate = await request(
    "POST",
    "/clients",
    { storeId, name: "Bob", phone: "0555123456" },
    adminToken
  );
  assert.equal(clientCreate.status, 201);
  const clientList = await request("GET", `/clients?storeId=${storeId}`, null, adminToken);
  assert.equal(clientList.status, 200);
  assert.equal(clientList.body.length, 1);

  const ptsRes = await request(
    "PATCH",
    "/clients/points",
    { clientId: clientCreate.body._id, pointsToAdd: 25, totalSpent: 250 },
    adminToken
  );
  assert.equal(ptsRes.status, 200);
  assert.equal(ptsRes.body.points, 25);

  const loyGet = await request("GET", `/loyalty?storeId=${storeId}`, null, adminToken);
  assert.equal(loyGet.status, 200);
  const loyPut = await request(
    "PUT",
    "/loyalty",
    { storeId, enabled: true, pointsPerCurrency: 2, currencyPerPoint: 1 },
    adminToken
  );
  assert.equal(loyPut.status, 200);
  assert.equal(loyPut.body.enabled, true);

  // Note
  const noteCreate = await request(
    "POST",
    "/notes",
    { storeId, content: "Restock coffee", authorName: "admin", authorRole: "admin" },
    adminToken
  );
  assert.equal(noteCreate.status, 201);
  const noteList = await request("GET", `/notes?storeId=${storeId}`, null, adminToken);
  assert.equal(noteList.status, 200);
  assert.equal(noteList.body.length, 1);
  const noteDel = await request("DELETE", `/notes/${noteCreate.body._id}`, null, adminToken);
  assert.equal(noteDel.status, 200);

  // Purchase & Sell
  const purchCreate = await request(
    "POST",
    "/purchases",
    { storeId, barcode: `${testPrefix}_001`, quantity: 10, costPrice: 8 },
    adminToken
  );
  assert.equal(purchCreate.status, 201);
  const purchList = await request("GET", `/purchases?storeId=${storeId}`, null, adminToken);
  assert.equal(purchList.status, 200);
  assert.equal(purchList.body.length, 1);

  const purchUpd = await request("PUT", `/purchases/${purchCreate.body._id}`, { supplierName: "Roaster Co" }, adminToken);
  assert.equal(purchUpd.status, 200);
  assert.equal(purchUpd.body.supplierName, "Roaster Co");

  const sellRes = await request(
    "POST",
    "/purchases/sell",
    { storeId, barcode: `${testPrefix}_001`, quantity: 2 },
    adminToken
  );
  assert.equal(sellRes.status, 201);
  const salesList = await request("GET", `/purchases/sell?storeId=${storeId}`, null, adminToken);
  assert.equal(salesList.status, 200);
  assert.equal(salesList.body.length, 1);

  const purchDel = await request("DELETE", `/purchases/${purchCreate.body._id}`, null, adminToken);
  assert.equal(purchDel.status, 200);
});

test("6. Audit & Backup Routes (RBAC + backup create/list/download/restore)", async () => {
  const unauth = await request("GET", "/backup/list");
  assert.equal(unauth.status, 401);

  const cashierToken = jwt.sign(
    { id: "user:c1", username: "cashier1", role: "cashier", storeId },
    getJwtSecret()
  );
  const forbiddenBackup = await request("GET", "/backup/list", null, cashierToken);
  assert.equal(forbiddenBackup.status, 403);

  const forbiddenAudit = await request("GET", `/audit?storeId=${storeId}`, null, cashierToken);
  assert.equal(forbiddenAudit.status, 403);

  const auditRes = await request("GET", `/audit?storeId=${storeId}&limit=50`, null, adminToken);
  assert.equal(auditRes.status, 200);
  assert.ok(Array.isArray(auditRes.body));
  assert.ok(auditRes.body.length >= 1);

  const createBk = await request("POST", "/backup/create", {}, adminToken);
  assert.equal(createBk.status, 201);
  const filename = createBk.body.backup.name;
  assert.ok(filename.startsWith("manual-"));

  const listBk = await request("GET", "/backup/list", null, adminToken);
  assert.equal(listBk.status, 200);
  assert.ok(listBk.body.some((b) => b.name === filename));

  const dlBk = await request("GET", "/backup/download", null, adminToken);
  assert.equal(dlBk.status, 200);
  assert.ok(dlBk.body.collections);

  const restoreBk = await request("POST", "/backup/restore", { filename }, adminToken);
  assert.equal(restoreBk.status, 200);
});
