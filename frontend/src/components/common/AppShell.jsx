import React, { useState, useEffect } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  FiHome,
  FiShoppingCart,
  FiBox,
  FiPlusCircle,
  FiRefreshCw,
  FiPieChart,
  FiCreditCard,
  FiAward,
  FiDollarSign,
  FiMessageSquare,
  FiUsers,
  FiSettings,
  FiLogOut,
  FiChevronLeft,
  FiChevronRight,
  FiAlertTriangle,
  FiDatabase,
} from "react-icons/fi";
import api, { getStoredUser } from "../../utils/api";
import "./AppShell.css";

const SIDEBAR_TRANSLATIONS = {
  en: {
    operations: "Operations",
    inventoryGroup: "Inventory",
    financeCrm: "Finance & CRM",
    system: "System",
    dashboard: "Dashboard",
    posTerminal: "POS Terminal",
    teamNotes: "Team Notes",
    inventory: "Inventory",
    addProduct: "Add Product",
    restock: "Restock",
    analytics: "Analytics",
    debts: "Debts",
    loyalty: "Loyalty",
    expenses: "Expenses",
    team: "Team",
    invoice: "Invoice",
    backupAudit: "Backup & Audit",
    logout: "Logout",
    expand: "Expand sidebar",
    collapse: "Collapse sidebar",
    lowStockTitle: "Low stock products",
    lowStockSingular: "product at or below minimum stock threshold. Click to review inventory.",
    lowStockPlural: "products at or below minimum stock threshold. Click to review inventory.",
  },
  fr: {
    operations: "Opérations",
    inventoryGroup: "Inventaire",
    financeCrm: "Finance & CRM",
    system: "Système",
    dashboard: "Tableau de bord",
    posTerminal: "Point de vente",
    teamNotes: "Notes d'équipe",
    inventory: "Inventaire",
    addProduct: "Ajouter produit",
    restock: "Réapprovisionner",
    analytics: "Analytique",
    debts: "Dettes",
    loyalty: "Fidélité",
    expenses: "Dépenses",
    team: "Équipe",
    invoice: "Facture",
    backupAudit: "Sauvegarde & Audit",
    logout: "Déconnexion",
    expand: "Déplier le menu",
    collapse: "Réduire le menu",
    lowStockTitle: "Produits en stock faible",
    lowStockSingular: "produit au seuil de stock minimum. Cliquez pour vérifier.",
    lowStockPlural: "produits au seuil de stock minimum. Cliquez pour vérifier.",
  },
  ar: {
    operations: "العمليات",
    inventoryGroup: "المخزون",
    financeCrm: "المالية والعملاء",
    system: "النظام",
    dashboard: "لوحة التحكم",
    posTerminal: "نقطة البيع",
    teamNotes: "ملاحظات الفريق",
    inventory: "المخزون",
    addProduct: "إضافة منتج",
    restock: "تجديد المخزون",
    analytics: "التحليلات",
    debts: "الديون",
    loyalty: "الولاء",
    expenses: "النفقات",
    team: "الفريق",
    invoice: "الفاتورة",
    backupAudit: "النسخ الاحتياطي والسجل",
    logout: "تسجيل الخروج",
    expand: "توسيع القائمة",
    collapse: "طي القائمة",
    lowStockTitle: "منتجات منخفضة المخزون",
    lowStockSingular: "منتج عند الحد الأدنى للمخزون أو أقل. انقر للمراجعة.",
    lowStockPlural: "منتجات عند الحد الأدنى للمخزون أو أقل. انقر للمراجعة.",
  },
};

const NAV_GROUPS = [
  {
    titleKey: "operations",
    items: [
      { to: "/", labelKey: "dashboard", icon: FiHome, roles: null },
      { to: "/selling-product", labelKey: "posTerminal", icon: FiShoppingCart, roles: null },
      { to: "/notes", labelKey: "teamNotes", icon: FiMessageSquare, roles: null },
    ],
  },
  {
    titleKey: "inventoryGroup",
    items: [
      { to: "/adding-products", labelKey: "inventory", icon: FiBox, roles: null },
      { to: "/adding-product", labelKey: "addProduct", icon: FiPlusCircle, roles: ["admin", "manager"] },
      { to: "/buy", labelKey: "restock", icon: FiRefreshCw, roles: ["admin", "manager"] },
    ],
  },
  {
    titleKey: "financeCrm",
    items: [
      { to: "/statistics", labelKey: "analytics", icon: FiPieChart, roles: ["admin", "manager"] },
      { to: "/debts", labelKey: "debts", icon: FiCreditCard, roles: null },
      { to: "/loyalty", labelKey: "loyalty", icon: FiAward, roles: null },
      { to: "/expenses", labelKey: "expenses", icon: FiDollarSign, roles: ["admin", "manager"] },
    ],
  },
  {
    titleKey: "system",
    items: [
      { to: "/users", labelKey: "team", icon: FiUsers, roles: ["admin"] },
      { to: "/invoice-settings", labelKey: "invoice", icon: FiSettings, roles: ["admin", "manager"] },
      { to: "/backup-settings", labelKey: "backupAudit", icon: FiDatabase, roles: ["admin", "manager"] },
    ],
  },
];

export default function AppShell({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [lowStockCount, setLowStockCount] = useState(0);
  const [lang, setLang] = useState(() => localStorage.getItem("lang") || "en");

  const user = getStoredUser();
  const token = localStorage.getItem("token");
  const isAuthPage = location.pathname === "/login" || location.pathname === "/signup";
  const isRtl = lang === "ar";
  const t = SIDEBAR_TRANSLATIONS[lang] || SIDEBAR_TRANSLATIONS.en;

  useEffect(() => {
    const syncLang = () => {
      setLang(localStorage.getItem("lang") || "en");
    };
    syncLang();
    window.addEventListener("storage", syncLang);
    window.addEventListener("storex-lang-change", syncLang);
    return () => {
      window.removeEventListener("storage", syncLang);
      window.removeEventListener("storex-lang-change", syncLang);
    };
  }, [location.pathname]);

  useEffect(() => {
    let active = true;
    async function fetchLowStock() {
      if (!token || !user?.storeId || isAuthPage) return;
      try {
        const res = await api.get(`/products/products?storeId=${encodeURIComponent(user.storeId)}`);
        if (!active || !Array.isArray(res.data)) return;
        const count = res.data.filter((p) => {
          const threshold = Number(p.minStock ?? 5);
          return Number(p.stock) <= threshold;
        }).length;
        setLowStockCount(count);
      } catch {
        // Silent background check
      }
    }
    fetchLowStock();
    return () => {
      active = false;
    };
  }, [location.pathname, token, user?.storeId, isAuthPage]);

  if (!user || isAuthPage) {
    return <>{children}</>;
  }

  const userRole = String(user.role || "user").toLowerCase();
  const initials = String(user.username || "U")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div
      className={`sx-shell ${collapsed ? "sx-shell-collapsed" : ""} ${isRtl ? "sx-rtl" : ""}`}
      dir={isRtl ? "rtl" : "ltr"}
    >
      {collapsed && (
        <button
          type="button"
          className="sx-expand-floating-btn"
          onClick={() => setCollapsed(false)}
          title={t.expand}
          aria-label={t.expand}
        >
          {isRtl ? <FiChevronLeft /> : <FiChevronRight />}
        </button>
      )}
      <aside className="sx-sidebar" aria-hidden={collapsed}>
        <div className="sx-sidebar-header">
          <div className="sx-brand-wrap" onClick={() => navigate("/")} role="button" tabIndex={0}>
            <img
              src={`${process.env.PUBLIC_URL}/logo.png`}
              alt="fennStor"
              className="sx-brand-emblem"
            />
            {!collapsed && (
              <div className="sx-brand-text">
                <span className="sx-brand-name">fennStor</span>
              </div>
            )}
          </div>
          <button
            type="button"
            className="sx-collapse-btn"
            onClick={() => setCollapsed((c) => !c)}
            title={collapsed ? t.expand : t.collapse}
          >
            {isRtl
              ? (collapsed ? <FiChevronLeft /> : <FiChevronRight />)
              : (collapsed ? <FiChevronRight /> : <FiChevronLeft />)}
          </button>
        </div>

        <nav className="sx-nav">
          {NAV_GROUPS.map((group) => {
            const visibleItems = group.items.filter(
              (item) => !item.roles || item.roles.includes(userRole)
            );
            if (visibleItems.length === 0) return null;

            return (
              <div key={group.titleKey} className="sx-nav-group">
                {!collapsed && <div className="sx-nav-group-title">{t[group.titleKey]}</div>}
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const label = t[item.labelKey];
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === "/"}
                      className={({ isActive }) =>
                        `sx-nav-link ${isActive ? "sx-nav-link-active" : ""}`
                      }
                      title={collapsed ? label : undefined}
                    >
                      <span className="sx-nav-icon-wrap">
                        <Icon className="sx-nav-icon" />
                      </span>
                      {!collapsed && <span className="sx-nav-label">{label}</span>}
                      {!collapsed && item.to === "/adding-products" && lowStockCount > 0 && (
                        <span className="sx-badge-warn" title={t.lowStockTitle}>
                          {lowStockCount}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div className="sx-sidebar-footer">
          <div className="sx-user-card">
            <div className="sx-user-avatar">{initials}</div>
            {!collapsed && (
              <div className="sx-user-meta">
                <div className="sx-user-name">{user.username}</div>
                <div className="sx-user-role">
                  <span className="sx-status-dot" />
                  {user.role}
                </div>
              </div>
            )}
          </div>
          <button
            type="button"
            className="sx-logout-btn"
            onClick={handleLogout}
            title={t.logout}
          >
            <FiLogOut />
            {!collapsed && <span>{t.logout}</span>}
          </button>
        </div>
      </aside>

      <div className="sx-main-area">
        {lowStockCount > 0 && location.pathname === "/" && (
          <div
            className="sx-lowstock-banner"
            onClick={() => navigate("/adding-products")}
            role="button"
            tabIndex={0}
          >
            <FiAlertTriangle />
            <span>
              <strong>{lowStockCount}</strong>{" "}
              {lowStockCount === 1 ? t.lowStockSingular : t.lowStockPlural}
            </span>
          </div>
        )}
        <div className="sx-content">{children}</div>
      </div>
    </div>
  );
}
