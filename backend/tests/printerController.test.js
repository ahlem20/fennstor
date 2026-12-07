const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const jwt = require("jsonwebtoken");

const app = require("../app");
const { getJwtSecret } = require("../config/jwtSecret");
const {
  isVirtualPrinter,
  parseWindowsPrinters,
  parseUnixPrinters,
} = require("../controllers/printerController");

test("isVirtualPrinter identifies virtual PDF/XPS/Fax printers vs physical printers", () => {
  assert.equal(isVirtualPrinter({ name: "Microsoft Print to PDF", portName: "PORTPROMPT:" }), true);
  assert.equal(isVirtualPrinter({ name: "Microsoft XPS Document Writer", portName: "PORTPROMPT:" }), true);
  assert.equal(isVirtualPrinter({ name: "Fax", portName: "SHRFAX:" }), true);
  assert.equal(isVirtualPrinter({ name: "EPSON TM-T88V Receipt", driverName: "EPSON APD", portName: "USB001" }), false);
  assert.equal(isVirtualPrinter({ name: "Xprinter XP-80C", portName: "USB002" }), false);
});

test("parseWindowsPrinters handles single object and array JSON", () => {
  const single = parseWindowsPrinters(
    JSON.stringify({ Name: "Xprinter XP-80C", Default: true, PrinterStatus: 0, DriverName: "XP-80", PortName: "USB001" })
  );
  assert.equal(single.length, 1);
  assert.equal(single[0].name, "Xprinter XP-80C");
  assert.equal(single[0].isDefault, true);
  assert.equal(single[0].isVirtual, false);

  const multi = parseWindowsPrinters(
    JSON.stringify([
      { Name: "Microsoft Print to PDF", Default: false, PrinterStatus: 0, DriverName: "Microsoft Print To PDF", PortName: "PORTPROMPT:" },
      { Name: "HP LaserJet Pro", Default: true, PrinterStatus: 0, DriverName: "HP", PortName: "192.168.1.50" },
    ])
  );
  assert.equal(multi.length, 2);
  assert.equal(multi[0].isVirtual, true);
  assert.equal(multi[1].isVirtual, false);
});

test("parseUnixPrinters parses lpstat output", () => {
  const printers = parseUnixPrinters(
    "printer Star_TSP100 is idle. enabled since Mon 01 Jan\nprinter Cups-PDF is idle.",
    "system default destination: Star_TSP100"
  );
  assert.equal(printers.length, 2);
  assert.equal(printers[0].name, "Star_TSP100");
  assert.equal(printers[0].isDefault, true);
  assert.equal(printers[0].isVirtual, false);
});

test("GET /printers requires auth and returns printer status structure", async () => {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const unauthRes = await fetch(`${baseUrl}/printers`);
    assert.equal(unauthRes.status, 401);

    const token = jwt.sign({ id: "user:test", role: "cashier", storeId: "store:1" }, getJwtSecret());
    const authRes = await fetch(`${baseUrl}/printers`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(authRes.status, 200);
    const body = await authRes.json();
    assert.equal(typeof body.hasPrinter, "boolean");
    assert.ok(Array.isArray(body.printers));
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
