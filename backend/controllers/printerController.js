const { execFile } = require("child_process");

const VIRTUAL_PRINTER_NAME_RE =
  /microsoft print to pdf|microsoft xps|onenote|send to onenote|fax|adobe pdf|foxit|cutepdf|pdfcreator|nitro pdf|bullzip|dopdf|primopdf|save as pdf/i;
const VIRTUAL_PORT_RE = /^(PORTPROMPT|SHRFAX|FILE|NUL):?$/i;

/**
 * Determine whether a detected printer is a virtual/PDF/fax device rather than a physical printer.
 */
function isVirtualPrinter(printer) {
  const name = String(printer.name || "");
  const driver = String(printer.driverName || "");
  const port = String(printer.portName || "");
  return (
    VIRTUAL_PRINTER_NAME_RE.test(name) ||
    VIRTUAL_PRINTER_NAME_RE.test(driver) ||
    VIRTUAL_PORT_RE.test(port)
  );
}

/**
 * Parse JSON output from PowerShell Get-Printer on Windows.
 */
function parseWindowsPrinters(stdout) {
  const trimmed = String(stdout || "").trim();
  if (!trimmed) return [];
  const parsed = JSON.parse(trimmed);
  const list = Array.isArray(parsed) ? parsed : [parsed];
  return list
    .filter((p) => p && p.Name)
    .map((p) => {
      const item = {
        name: String(p.Name),
        isDefault: Boolean(p.Default),
        status: p.PrinterStatus ?? null,
        driverName: p.DriverName ? String(p.DriverName) : "",
        portName: p.PortName ? String(p.PortName) : "",
      };
      return { ...item, isVirtual: isVirtualPrinter(item) };
    });
}

/**
 * Parse output from lpstat -p / lpstat -d on macOS and Linux.
 */
function parseUnixPrinters(lpstatP, lpstatD = "") {
  const defaultMatch = String(lpstatD).match(/default destination:\s*(\S+)/i);
  const defaultName = defaultMatch ? defaultMatch[1] : null;
  const printers = [];

  for (const line of String(lpstatP || "").split(/\r?\n/)) {
    const match = line.match(/^printer\s+(\S+)\s+(.+)$/i);
    if (!match) continue;
    const name = match[1];
    const status = match[2].trim();
    const item = {
      name,
      isDefault: defaultName === name,
      status,
      driverName: "",
      portName: "",
    };
    printers.push({ ...item, isVirtual: isVirtualPrinter(item) });
  }
  return printers;
}

function runCommand(cmd, args, timeout = 4000) {
  return new Promise((resolve, reject) => {
    execFile(cmd, args, { timeout, windowsHide: true }, (err, stdout) => {
      if (err) return reject(err);
      resolve(stdout);
    });
  });
}

/**
 * Detect installed printers on the host OS and report whether a physical printer is available.
 */
async function detectPrinters() {
  try {
    let printers = [];

    if (process.platform === "win32") {
      const psScript =
        "@(Get-Printer | Select-Object Name, Default, PrinterStatus, DriverName, PortName) | ConvertTo-Json -Compress";
      const stdout = await runCommand("powershell", [
        "-NoProfile",
        "-NonInteractive",
        "-Command",
        psScript,
      ]);
      printers = parseWindowsPrinters(stdout);
    } else {
      const [lpstatP, lpstatD] = await Promise.all([
        runCommand("lpstat", ["-p"]).catch(() => ""),
        runCommand("lpstat", ["-d"]).catch(() => ""),
      ]);
      printers = parseUnixPrinters(lpstatP, lpstatD);
    }

    const physicalPrinters = printers.filter((p) => !p.isVirtual);
    const defaultPrinter =
      physicalPrinters.find((p) => p.isDefault)?.name ||
      physicalPrinters[0]?.name ||
      null;

    return {
      hasPrinter: physicalPrinters.length > 0,
      defaultPrinter,
      printers,
    };
  } catch (err) {
    return {
      hasPrinter: false,
      defaultPrinter: null,
      printers: [],
      error: err.message,
    };
  }
}

exports.getPrinters = async (req, res) => {
  const result = await detectPrinters();
  res.json(result);
};

exports.detectPrinters = detectPrinters;
exports.isVirtualPrinter = isVirtualPrinter;
exports.parseWindowsPrinters = parseWindowsPrinters;
exports.parseUnixPrinters = parseUnixPrinters;
