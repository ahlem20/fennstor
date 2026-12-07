import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiBox, FiShoppingCart, FiRefreshCw, FiList, FiPieChart,
  FiDollarSign, FiUsers, FiCreditCard, FiLogOut, FiGlobe, FiCommand, FiMessageSquare, FiSettings, FiDatabase
} from "react-icons/fi";
import "./LandingPage.css";

const translations = {
  en: {
    title: "fennStor Dashboard",
    welcome: "Welcome back,",
    subtitle: "Manage your business efficiently",
    addingProducts: "Add Product",
    addingProductsDesc: "Register new items to inventory",
    sellingProduct: "POS Terminal",
    sellingProductDesc: "Process sales and transactions",
    stock: "Inventory",
    stockDesc: "View and manage stock levels",
    updateStock: "Restock",
    updateStockDesc: "Add quantity to existing items",
    users: "Team",
    usersDesc: "Manage staff and permissions",
    statistics: "Analytics",
    statisticsDesc: "Revenue and performance reports",
    debts: "Debts",
    debtsDesc: "Track client and supplier credits",
    loyalty: "Loyalty",
    loyaltyDesc: "Rewards and customer tiers",
    notes: "Notes",
    notesDesc: "Messages between team",
    invoiceSettings: "Invoice Settings",
    invoiceSettingsDesc: "Customize invoice template",
    backup: "Backup & Audit",
    backupDesc: "Export, restore, and view logs",
    login: "Login to Dashboard",
    heroTitle: "Retail Management, Simplified.",
    heroDesc: "The all-in-one solution for inventory, sales, and customer relationships. Built for speed and reliability.",
    getStarted: "Get Started",
    kbOn: "Virtual KB On",
    kbOff: "Virtual KB Off",
    logout: "Logout",
    expenses: "Expenses",
    expensesDesc: "Track operating costs",
  },
  ar: {
    title: "لوحة تحكم fennStor",
    welcome: "أهلاً بك،",
    subtitle: "أدر عملك بكفاءة",
    addingProducts: "إضافة منتج",
    addingProductsDesc: "تسجيل أصناف جديدة للمخزون",
    sellingProduct: "نقطة البيع",
    sellingProductDesc: "إجراء عمليات البيع والمعاملات",
    stock: "المخزون",
    stockDesc: "عرض وإدارة مستويات المخزون",
    updateStock: "تجديد المخزون",
    updateStockDesc: "إضافة كميات للمنتجات الحالية",
    users: "الفريق",
    usersDesc: "إدارة الموظفين والصلاحيات",
    statistics: "التحليلات",
    statisticsDesc: "تقارير الإيرادات والأداء",
    debts: "الديون",
    debtsDesc: "متابعة ديون العملاء والموردين",
    loyalty: "برنامج الولاء",
    loyaltyDesc: "المكافآت وتصنيف العملاء",
    notes: "الملاحظات",
    notesDesc: "رسائل بين الفريق",
    invoiceSettings: "إعدادات الفاتورة",
    invoiceSettingsDesc: "تخصيص نموذج الفاتورة",
    backup: "النسخ الاحتياطي والسجل",
    backupDesc: "تصدير واستعادة قاعدة البيانات والسجلات",
    login: "تسجيل الدخول",
    heroTitle: "إدارة التجزئة، ببساطة.",
    heroDesc: "الحل الشامل للمخزون، المبيعات، وعلاقات العملاء. صُمم للسرعة والموثوقية.",
    getStarted: "ابدأ الآن",
    kbOn: "الكيبورد مفعل",
    kbOff: "الكيبورد معطل",
    logout: "خروج",
    expenses: "النفقات",
    expensesDesc: "متابعة تكاليف التشغيل",
  },
  fr: {
    title: "Tableau de Bord fennStor",
    welcome: "Bon retour,",
    subtitle: "Gérez votre activité efficacement",
    addingProducts: "Ajouter Produit",
    addingProductsDesc: "Enregistrer de nouveaux articles",
    sellingProduct: "Point de Vente",
    sellingProductDesc: "Traiter les ventes et transactions",
    stock: "Inventaire",
    stockDesc: "Voir et gérer les stocks",
    updateStock: "Réapprovisionner",
    updateStockDesc: "Ajouter quantité aux articles",
    users: "Équipe",
    usersDesc: "Gérer personnel et accès",
    statistics: "Analytique",
    statisticsDesc: "Rapports de revenus et perfo",
    debts: "Dettes",
    debtsDesc: "Suivi crédits clients/fournisseurs",
    loyalty: "Fidélité",
    loyaltyDesc: "Récompenses et niveaux clients",
    notes: "Notes",
    notesDesc: "Messages de l'équipe",
    invoiceSettings: "Paramètres Facture",
    invoiceSettingsDesc: "Personnaliser le modèle",
    backup: "Sauvegarde & Audit",
    backupDesc: "Exporter, restaurer et journaux",
    login: "Connexion",
    heroTitle: "La Gestion Retail, Simplifiée.",
    heroDesc: "La solution tout-en-un pour l'inventaire, les ventes et la relation client. Conçu pour la vitesse.",
    getStarted: "Commencer",
    kbOn: "Clavier Virtuel On",
    kbOff: "Clavier Virtuel Off",
    logout: "Déconnexion",
    expenses: "Dépenses",
    expensesDesc: "Suivre les coûts d'exploitation",
  },
};

export default function LandingPage() {
  const [lang, setLang] = useState("en");
  const [user, setUser] = useState(null);
  const [kbEnabled, setKbEnabled] = useState(true);
  const navigate = useNavigate();
  const t = translations[lang];

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else {
      navigate("/login");
    }

    const savedLang = localStorage.getItem("lang");
    if (savedLang) setLang(savedLang);

    const savedKb = localStorage.getItem("kbEnabled");
    if (savedKb !== null) setKbEnabled(savedKb === "true");
  }, [navigate]);

  const handleLangChange = (newLang) => {
    setLang(newLang);
    localStorage.setItem("lang", newLang);
    window.dispatchEvent(new Event("storex-lang-change"));
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    navigate("/login");
  };

  const toggleKb = () => {
    const newValue = !kbEnabled;
    setKbEnabled(newValue);
    localStorage.setItem("kbEnabled", newValue.toString());
  };

  const menuItems = [
    {
      title: t.sellingProduct,
      desc: t.sellingProductDesc,
      icon: <FiShoppingCart className="icon-lg" />,
      path: "/selling-product",
      role: "all",
      color: "blue"
    },
    {
      title: t.addingProducts,
      desc: t.addingProductsDesc,
      icon: <FiBox className="icon-lg" />,
      path: "/adding-product",
      role: "all",
      color: "purple"
    },
    {
      title: t.updateStock,
      desc: t.updateStockDesc,
      icon: <FiRefreshCw className="icon-lg" />,
      path: "/buy",
      role: "all",
      color: "green"
    },
    {
      title: t.stock,
      desc: t.stockDesc,
      icon: <FiList className="icon-lg" />,
      path: "/adding-products",
      role: "admin",
      color: "orange"
    },
    {
      title: t.statistics,
      desc: t.statisticsDesc,
      icon: <FiPieChart className="icon-lg" />,
      path: "/statistics",
      role: "admin",
      color: "pink"
    },
    {
      title: t.debts,
      desc: t.debtsDesc,
      icon: <FiDollarSign className="icon-lg" />,
      path: "/debts",
      role: "admin",
      color: "red"
    },
    {
      title: t.expenses,
      desc: t.expensesDesc,
      icon: <FiDollarSign className="icon-lg" />,
      path: "/expenses",
      role: "admin",
      color: "red"
    },
    {
      title: t.loyalty,
      desc: t.loyaltyDesc,
      icon: <FiCreditCard className="icon-lg" />,
      path: "/loyalty",
      role: "admin",
      color: "indigo"
    },
    {
      title: t.users,
      desc: t.usersDesc,
      icon: <FiUsers className="icon-lg" />,
      path: "/users",
      role: "admin",
      color: "teal"
    },
    {
      title: t.notes,
      desc: t.notesDesc,
      icon: <FiMessageSquare className="icon-lg" />,
      path: "/notes",
      role: "all",
      color: "yellow"
    },
    {
      title: t.invoiceSettings,
      desc: t.invoiceSettingsDesc,
      icon: <FiSettings className="icon-lg" />,
      path: "/invoice-settings",
      role: "admin",
      color: "cyan"
    },
    {
      title: t.backup,
      desc: t.backupDesc,
      icon: <FiDatabase className="icon-lg" />,
      path: "/backup-settings",
      role: "admin",
      color: "teal"
    },
  ];

  const canAccess = (role) => {
    if (role === "all") return true;
    if (user?.role === "admin") return true;
    return false;
  };

  return (
    <div className={`landing-container ${lang === "ar" ? "rtl" : ""}`}>
      {/* Top Navigation Bar */}
      <nav className="navbar">
        <div className="nav-brand">
          <img
            src={`${process.env.PUBLIC_URL}/logo.png`}
            alt="fennStor"
            className="logo-placeholder"
          />
          <h1>fennStor</h1>
        </div>

        <div className="nav-tools">
          {user && (
            <button
              className={`nav-btn kb-btn ${kbEnabled ? 'active' : ''}`}
              onClick={toggleKb}
              title={kbEnabled ? t.kbOn : t.kbOff}
            >
              <FiCommand />
              <span className="kb-text">{kbEnabled ? "ON" : "OFF"}</span>
            </button>
          )}

          <div className="lang-wrapper">
            <FiGlobe className="lang-icon" />
            <select value={lang} onChange={(e) => handleLangChange(e.target.value)} className="lang-select-nav">
              <option value="en">EN</option>
              <option value="fr">FR</option>
              <option value="ar">AR</option>
            </select>
          </div>

          {user && (
            <button className="nav-btn logout-btn" onClick={handleLogout} title={t.logout}>
              <FiLogOut />
            </button>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <main className="main-content">
        {!user ? (
          <div className="hero-section">
            <div className="hero-content">
              <h1>{t.heroTitle}</h1>
              <p>{t.heroDesc}</p>
              <button className="primary-cta" onClick={() => navigate("/login")}>
                {t.getStarted}
              </button>
            </div>
            <div className="hero-visual">
              {/* Abstract decorative circles */}
              <div className="circle c1"></div>
              <div className="circle c2"></div>
              <div className="glass-mockup">
                <div className="mockup-header"></div>
                <div className="mockup-body"></div>
              </div>
            </div>
          </div>
        ) : (
          <div className="dashboard-view">
            <header className="dashboard-header">
              <h2>{t.welcome} <span className="username">{user.username}</span></h2>
              <p>{t.subtitle}</p>
            </header>

            <div className="grid-container">
              {menuItems.filter(item => canAccess(item.role)).map((item, index) => (
                <div
                  key={index}
                  className={`dashboard-card ${item.color}-accent`}
                  onClick={() => navigate(item.path)}
                >
                  <div className="card-icon-wrapper">
                    {item.icon}
                  </div>
                  <div className="card-info-dashboard">
                    <h3>{item.title}</h3>
                    <p>{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
