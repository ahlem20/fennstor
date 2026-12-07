import React from "react";
import { HashRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { ToastProvider } from "./context/ToastContext";
import ErrorBoundary from "./components/common/ErrorBoundary";
import AppShell from "./components/common/AppShell";
import ProtectedRoute from "./components/common/ProtectedRoute";
import ThemeToggle from "./components/ThemeToggle";
import LandingPage from "./components/landing/LandingPage";
import ProductsPage from "./components/adds/ProductsPage";
import PurchaseHistoryPage from "./components/stock/PurchaseHistoryPage";
import StorePage from "./components/sells/SellsPage";
import LoginPage from "./components/auth/LoginPage";
import SignUpPage from "./components/auth/SignUpPage";
import CreateUser from "./components/users/createUser";
import Buy from "./components/buy/Buy";
import Statistics from "./components/statistics/Statistics";
import DebtsPage from "./components/debts/DebtsPage";
import LoyaltyManagement from "./components/loyalty/LoyaltyManagement";
import NotesPage from "./components/notes/NotesPage";
import InvoiceCustomizationPage from "./components/settings/InvoiceCustomizationPage";
import ExpensesPage from "./components/expenses/ExpensesPage";
import BackupSettingsPage from "./components/settings/BackupSettingsPage";

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <Router>
            <ThemeToggle />
            <AppShell>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignUpPage />} />

                <Route path="/selling-product" element={<ProtectedRoute><StorePage /></ProtectedRoute>} />
                <Route path="/adding-products" element={<ProtectedRoute><PurchaseHistoryPage /></ProtectedRoute>} />
                <Route path="/debts" element={<ProtectedRoute><DebtsPage /></ProtectedRoute>} />
                <Route path="/loyalty" element={<ProtectedRoute><LoyaltyManagement /></ProtectedRoute>} />
                <Route path="/notes" element={<ProtectedRoute><NotesPage /></ProtectedRoute>} />

                <Route path="/adding-product" element={<ProtectedRoute allowedRoles={["admin", "manager"]}><ProductsPage /></ProtectedRoute>} />
                <Route path="/buy" element={<ProtectedRoute allowedRoles={["admin", "manager"]}><Buy /></ProtectedRoute>} />
                <Route path="/statistics" element={<ProtectedRoute allowedRoles={["admin", "manager"]}><Statistics /></ProtectedRoute>} />
                <Route path="/expenses" element={<ProtectedRoute allowedRoles={["admin", "manager"]}><ExpensesPage /></ProtectedRoute>} />
                <Route path="/invoice-settings" element={<ProtectedRoute allowedRoles={["admin", "manager"]}><InvoiceCustomizationPage /></ProtectedRoute>} />
                <Route path="/backup-settings" element={<ProtectedRoute allowedRoles={["admin", "manager"]}><BackupSettingsPage /></ProtectedRoute>} />
                <Route path="/users" element={<ProtectedRoute allowedRoles={["admin"]}><CreateUser /></ProtectedRoute>} />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </AppShell>
          </Router>
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
