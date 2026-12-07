import React, { useState, useEffect, useCallback } from "react";
import {
  FiDatabase,
  FiDownload,
  FiUpload,
  FiRefreshCw,
  FiRotateCcw,
  FiShield,
  FiFileText,
} from "react-icons/fi";
import api, { getStoredUser, API_BASE_URL } from "../../utils/api";
import { exportToCsv } from "../../utils/csvExport";
import { useToast } from "../../context/ToastContext";

export default function BackupSettingsPage() {
  const user = getStoredUser();
  const toast = useToast();

  const [backups, setBackups] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [returnQtyMap, setReturnQtyMap] = useState({});
  const [returnReasonMap, setReturnReasonMap] = useState({});
  const [loading, setLoading] = useState(false);

  const loadData = useCallback(async () => {
    if (!user?.storeId) return;
    setLoading(true);
    try {
      const [bRes, aRes, tRes] = await Promise.allSettled([
        api.get("/backup/list"),
        api.get(`/audit?storeId=${encodeURIComponent(user.storeId)}&limit=50`),
        api.get(`/transactions?storeId=${encodeURIComponent(user.storeId)}`),
      ]);
      if (bRes.status === "fulfilled") setBackups(bRes.value.data || []);
      if (aRes.status === "fulfilled") setAuditLogs(aRes.value.data || []);
      if (tRes.status === "fulfilled") {
        setTransactions((tRes.value.data || []).slice(0, 40));
      }
    } finally {
      setLoading(false);
    }
  }, [user?.storeId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateBackup = async () => {
    try {
      await api.post("/backup/create");
      toast.success("Manual backup created");
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.error || "Backup failed");
    }
  };

  const handleNativeExport = async () => {
    if (window.electronAPI?.exportBackupDialog) {
      const res = await window.electronAPI.exportBackupDialog();
      if (res.ok) toast.success(`Exported backup to ${res.filePath}`);
      else if (!res.canceled) toast.error(res.error || "Export failed");
      return;
    }
    // Browser fallback
    const token = localStorage.getItem("token");
    const res = await fetch(`${API_BASE_URL}/backup/download`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      toast.error("Failed to download backup");
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fennstor-backup-${new Date().toISOString().slice(0, 10)}.db`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleNativeImport = async () => {
    if (!window.electronAPI?.importBackupDialog) {
      toast.info("Use the backup list below to restore a server backup.");
      return;
    }
    if (!window.confirm("Restoring a backup will replace current data (a safety copy will be kept). Continue?")) {
      return;
    }
    const res = await window.electronAPI.importBackupDialog();
    if (res.ok) {
      toast.success("Database restored! Restart fennStor to reload all records.");
    } else if (!res.canceled) {
      toast.error(res.error || "Restore failed");
    }
  };

  const handleRestoreNamed = async (filename) => {
    if (!window.confirm(`Restore backup "${filename}"? A pre-restore safety copy will be saved.`)) {
      return;
    }
    try {
      const res = await api.post("/backup/restore", { filename });
      toast.success(res.data?.message || "Backup restored");
    } catch (err) {
      toast.error(err.response?.data?.error || "Restore failed");
    }
  };

  const handleReturnSale = async (tx) => {
    const qty = Number(returnQtyMap[tx._id] || 1);
    const reason = returnReasonMap[tx._id] || "";
    try {
      await api.post(`/transactions/${encodeURIComponent(tx._id)}/return`, {
        quantity: qty,
        reason,
      });
      toast.success(`Processed return of ${qty} × ${tx.barcode}`);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.error || "Return failed");
    }
  };

  const handleExportInventoryCsv = async () => {
    try {
      const res = await api.get(`/products/products?storeId=${encodeURIComponent(user.storeId)}`);
      const ok = exportToCsv(
        `fennstor-inventory-${new Date().toISOString().slice(0, 10)}.csv`,
        res.data || [],
        [
          { key: "name", label: "Name" },
          { key: "category", label: "Category" },
          { key: "barcode", label: "Barcode" },
          { key: "price", label: "Selling Price" },
          { key: "costPrice", label: "Cost Price" },
          { key: "stock", label: "Stock" },
          { key: "minStock", label: "Min Stock" },
        ]
      );
      if (ok) toast.success("Inventory exported to CSV");
      else toast.warning("No products to export");
    } catch {
      toast.error("Failed to export inventory");
    }
  };

  const handleExportSalesCsv = () => {
    const ok = exportToCsv(
      `fennstor-transactions-${new Date().toISOString().slice(0, 10)}.csv`,
      transactions,
      [
        { key: "createdAt", label: "Date" },
        { key: "transactionType", label: "Type" },
        { key: "barcode", label: "Barcode" },
        { key: "quantity", label: "Quantity" },
        { key: "price", label: "Unit Price" },
        { key: "total", label: "Total" },
        { key: "profit", label: "Profit" },
      ]
    );
    if (ok) toast.success("Transactions exported to CSV");
    else toast.warning("No transactions to export");
  };

  const cardStyle = {
    background: "var(--bg-card)",
    border: "1px solid var(--border-color)",
    borderRadius: 14,
    padding: 20,
    marginBottom: 20,
    boxShadow: "var(--shadow-md)",
    color: "var(--text-primary)",
  };

  const inputStyle = {
    padding: "5px 8px",
    borderRadius: 6,
    border: "1px solid var(--border-color)",
    background: "var(--input-bg)",
    color: "var(--text-primary)",
  };

  const btnStyle = (bg = "var(--accent-blue)", textColor = "#ffffff") => ({
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    padding: "9px 14px",
    borderRadius: 8,
    border: "none",
    background: bg,
    color: textColor,
    fontWeight: 600,
    cursor: "pointer",
    fontSize: "0.88rem",
  });

  return (
    <div style={{ padding: "24px 28px", maxWidth: 1120, margin: "0 auto", color: "var(--text-primary)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "1.6rem", color: "var(--text-primary)" }}>
            Pro Operations: Backup, Returns & Audit
          </h1>
          <p style={{ margin: "4px 0 0", color: "var(--text-secondary)", fontSize: "0.92rem" }}>
            Protect your local database, export CSV reports, process sale returns, and review staff audit logs.
          </p>
        </div>
        <button
          type="button"
          style={{
            ...btnStyle("var(--bg-card)", "var(--text-primary)"),
            border: "1px solid var(--border-color)",
          }}
          onClick={loadData}
          disabled={loading}
        >
          <FiRefreshCw /> {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* 1. Database Backup & CSV Export */}
      <div style={cardStyle}>
        <h2 style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 0, fontSize: "1.15rem" }}>
          <FiDatabase style={{ color: "var(--accent-blue)" }} /> Database Backups & CSV Reports
        </h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 16 }}>
          <button type="button" style={btnStyle("var(--accent-blue)")} onClick={handleCreateBackup}>
            <FiDatabase /> Create Backup Now
          </button>
          <button type="button" style={btnStyle("var(--accent-indigo)")} onClick={handleNativeExport}>
            <FiDownload /> Export .db File
          </button>
          {window.electronAPI?.isElectron && (
            <button type="button" style={btnStyle("var(--accent-yellow)", "#002f46")} onClick={handleNativeImport}>
              <FiUpload /> Restore from File
            </button>
          )}
          <button type="button" style={btnStyle("var(--accent-green)")} onClick={handleExportInventoryCsv}>
            <FiFileText /> Export Inventory CSV
          </button>
          <button type="button" style={btnStyle("var(--accent-teal)")} onClick={handleExportSalesCsv}>
            <FiFileText /> Export Transactions CSV
          </button>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.88rem" }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid var(--border-color)", color: "var(--text-secondary)" }}>
                <th style={{ padding: "8px 6px" }}>Backup File</th>
                <th style={{ padding: "8px 6px" }}>Size</th>
                <th style={{ padding: "8px 6px" }}>Created</th>
                <th style={{ padding: "8px 6px" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {backups.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ padding: 12, color: "var(--text-secondary)" }}>No backups recorded yet.</td>
                </tr>
              )}
              {backups.map((b) => (
                <tr key={b.name} style={{ borderBottom: "1px solid var(--border-color)" }}>
                  <td style={{ padding: "8px 6px", fontFamily: "monospace" }}>{b.name}</td>
                  <td style={{ padding: "8px 6px" }}>{(b.sizeBytes / 1024).toFixed(1)} KB</td>
                  <td style={{ padding: "8px 6px" }}>{new Date(b.createdAt).toLocaleString()}</td>
                  <td style={{ padding: "8px 6px" }}>
                    {String(user?.role || "").toLowerCase() === "admin" && (
                      <button
                        type="button"
                        onClick={() => handleRestoreNamed(b.name)}
                        style={{ ...btnStyle("var(--accent-red)"), padding: "5px 10px", fontSize: "0.78rem" }}
                      >
                        Restore
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Returns & Refunds */}
      <div style={cardStyle}>
        <h2 style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 0, fontSize: "1.15rem" }}>
          <FiRotateCcw style={{ color: "var(--accent-yellow)" }} /> Recent Sales & Returns
        </h2>
        <div style={{ overflowX: "auto", maxHeight: 320 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.86rem" }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid var(--border-color)", color: "var(--text-secondary)" }}>
                <th style={{ padding: "8px 6px" }}>Date</th>
                <th style={{ padding: "8px 6px" }}>Type</th>
                <th style={{ padding: "8px 6px" }}>Barcode</th>
                <th style={{ padding: "8px 6px" }}>Qty (Returned)</th>
                <th style={{ padding: "8px 6px" }}>Total</th>
                <th style={{ padding: "8px 6px" }}>Return Action</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => {
                const returned = Number(tx.returnedQty) || 0;
                const remaining = Number(tx.quantity) - returned;
                const canReturn = tx.transactionType === "sale" && remaining > 0;
                return (
                  <tr key={tx._id} style={{ borderBottom: "1px solid var(--border-color)" }}>
                    <td style={{ padding: "8px 6px" }}>{new Date(tx.createdAt).toLocaleString()}</td>
                    <td style={{ padding: "8px 6px" }}>
                      <span
                        style={{
                          padding: "2px 8px",
                          borderRadius: 999,
                          fontSize: "0.75rem",
                          fontWeight: 700,
                          background: tx.transactionType === "return" ? "rgba(239,68,68,0.18)" : "rgba(16,185,129,0.18)",
                          color: tx.transactionType === "return" ? "var(--accent-red)" : "var(--accent-green)",
                        }}
                      >
                        {tx.transactionType}
                      </span>
                    </td>
                    <td style={{ padding: "8px 6px", fontFamily: "monospace" }}>{tx.barcode}</td>
                    <td style={{ padding: "8px 6px" }}>
                      {tx.quantity} {returned > 0 ? `(${returned} ret)` : ""}
                    </td>
                    <td style={{ padding: "8px 6px" }}>${Number(tx.total || 0).toFixed(2)}</td>
                    <td style={{ padding: "8px 6px" }}>
                      {canReturn ? (
                        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                          <input
                            type="number"
                            min={1}
                            max={remaining}
                            value={returnQtyMap[tx._id] ?? 1}
                            onChange={(e) => setReturnQtyMap({ ...returnQtyMap, [tx._id]: e.target.value })}
                            style={{ ...inputStyle, width: 54 }}
                          />
                          <input
                            type="text"
                            placeholder="Reason"
                            value={returnReasonMap[tx._id] ?? ""}
                            onChange={(e) => setReturnReasonMap({ ...returnReasonMap, [tx._id]: e.target.value })}
                            style={{ ...inputStyle, width: 120 }}
                          />
                          <button
                            type="button"
                            onClick={() => handleReturnSale(tx)}
                            style={{ ...btnStyle("var(--accent-yellow)", "#002f46"), padding: "5px 10px", fontSize: "0.78rem" }}
                          >
                            Refund
                          </button>
                        </div>
                      ) : (
                        <span style={{ color: "var(--text-secondary)" }}>—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Audit Log */}
      <div style={cardStyle}>
        <h2 style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 0, fontSize: "1.15rem" }}>
          <FiShield style={{ color: "var(--accent-green)" }} /> Security & Activity Audit Log
        </h2>
        <div style={{ overflowX: "auto", maxHeight: 280 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid var(--border-color)", color: "var(--text-secondary)" }}>
                <th style={{ padding: "8px 6px" }}>Time</th>
                <th style={{ padding: "8px 6px" }}>User</th>
                <th style={{ padding: "8px 6px" }}>Action</th>
                <th style={{ padding: "8px 6px" }}>Details</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ padding: 12, color: "var(--text-secondary)" }}>No audit events recorded yet.</td>
                </tr>
              )}
              {auditLogs.map((log) => (
                <tr key={log._id} style={{ borderBottom: "1px solid var(--border-color)" }}>
                  <td style={{ padding: "8px 6px" }}>{new Date(log.createdAt).toLocaleString()}</td>
                  <td style={{ padding: "8px 6px" }}>{log.username} ({log.role})</td>
                  <td style={{ padding: "8px 6px", fontWeight: 600 }}>{log.action}</td>
                  <td style={{ padding: "8px 6px", fontFamily: "monospace", fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                    {JSON.stringify(log.details || {})}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
