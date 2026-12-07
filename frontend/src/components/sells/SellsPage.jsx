import { API_BASE_URL } from "../../utils/api";
import React, { useState, useEffect, useRef } from "react";
import Scanner from "../common/Scanner";
import { FiArrowLeft, FiDelete, FiEdit, FiPlus, FiPause, FiPlay, FiPrinter } from "react-icons/fi";
import { useToast } from "../../context/ToastContext";
import { useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import "./SellsPage.css";
import NumericKeypad from "./NumericKeypad";
import VirtualKeyboard from "./VirtualKeyboard";
const translations = {
  en: {
    title: "📦 Sell Products",
    back: "Back",

    // Scanner & Form
    scannedBarcode: "Scanned Barcode:",
    barcode: "Product Barcode",
    quantity: "Quantity",
    customPrice: "Custom Selling Price",
    customPricePlaceholder: "Optional price",
    addToCart: "Add to Cart",
    submit: "Sell All Products",

    // Search
    scanPlaceholder: "Scan or enter barcode",
    searchPlaceholder: "Search by name or barcode...",
    searchTitle: "Search Product",

    // Cart
    cart: "Cart",
    items: "items",
    noProducts: "No products added yet.",
    total: "Total",
    remove: "Remove",
    edit: "Edit",

    // Alerts / Messages
    cartEmpty: "Cart is empty!",
    barcodeQtyRequired: "Barcode and quantity required!",
    productNotFound: "Product not found in store",
    soldSuccess: "✅ All products sold!",
    sellFailed: "❌ Failed to sell products",

    // Invoice
    invoice: "INVOICE",
    date: "Date",
    from: "From",
    item: "Item",
    price: "Price",
    amount: "Amount",
    paymentMethod: "Payment method",
    cash: "Cash",
    debt: "Debt",
    clientName: "Client Name",
    clientNamePlaceholder: "Enter client name...",
    note: "Note",
    thankYou: "Thank you for choosing us!",
    client: "Client / Loyalty",
    selectClient: "Select Client",
    addClient: "Add New Client",
    points: "Points",
    loyaltyDiscount: "Loyalty Discount",
    availableOffers: "Available Offers",
    tierDiscount: "Tier Discount",
    loyaltyProgram: "Loyalty Program"
  },

  ar: {
    title: "📦 بيع المنتجات",
    back: "رجوع",

    scannedBarcode: "الباركود الممسوح:",
    barcode: "باركود المنتج",
    quantity: "الكمية",
    customPrice: "سعر البيع المخصص",
    customPricePlaceholder: "سعر اختياري",
    addToCart: "أضف إلى السلة",
    submit: "بيع جميع المنتجات",

    scanPlaceholder: "امسح أو أدخل الباركود",
    searchPlaceholder: "ابحث بالاسم أو الباركود...",
    searchTitle: "البحث عن منتج",

    cart: "السلة",
    items: "عناصر",
    noProducts: "لم يتم إضافة أي منتجات بعد",
    total: "المجموع",
    remove: "حذف",
    edit: "تعديل",

    cartEmpty: "السلة فارغة!",
    barcodeQtyRequired: "الباركود والكمية مطلوبان!",
    productNotFound: "المنتج غير موجود في المتجر",
    soldSuccess: "✅ تم بيع جميع المنتجات!",
    sellFailed: "❌ فشل في بيع المنتجات",

    invoice: "فاتورة",
    date: "التاريخ",
    from: "من",
    item: "المنتج",
    price: "السعر",
    amount: "الإجمالي",
    paymentMethod: "طريقة الدفع",
    cash: "نقداً",
    debt: "دين",
    clientName: "اسم العميل",
    clientNamePlaceholder: "أدخل اسم العميل...",
    note: "ملاحظة",
    thankYou: "شكراً لاختياركم لنا!",
    client: "العميل / الولاء",
    selectClient: "اختر العميل",
    addClient: "إضافة عميل جديد",
    points: "النقاط",
    loyaltyDiscount: "خصم الولاء",
    availableOffers: "العروض المتاحة",
    tierDiscount: "خصم المستوى",
    loyaltyProgram: "برنامج الولاء"
  },

  fr: {
    title: "📦 Vendre des produits",
    back: "Retour",

    scannedBarcode: "Code-barres scanné :",
    barcode: "Code-barres du produit",
    quantity: "Quantité",
    customPrice: "Prix de vente personnalisé",
    customPricePlaceholder: "Prix optionnel",
    addToCart: "Ajouter au panier",
    submit: "Vendre tous les produits",

    scanPlaceholder: "Scanner ou entrer le code-barres",
    searchPlaceholder: "Rechercher par nom ou code-barres...",
    searchTitle: "Rechercher un produit",

    cart: "Panier",
    items: "articles",
    noProducts: "Aucun produit ajouté pour le moment",
    total: "Total",
    remove: "Supprimer",
    edit: "Modifier",

    cartEmpty: "Le panier est vide !",
    barcodeQtyRequired: "Code-barres et quantité requis !",
    productNotFound: "Produit introuvable dans le magasin",
    soldSuccess: "✅ Tous les produits ont été vendus !",
    sellFailed: "❌ Échec de la vente des produits",

    invoice: "FACTURE",
    date: "Date",
    from: "De",
    item: "Article",
    price: "Prix",
    amount: "Montant",
    paymentMethod: "Mode de paiement",
    cash: "Espèces",
    debt: "Dette",
    clientName: "Nom du Client",
    clientNamePlaceholder: "Entrez le nom du client...",
    note: "Note",
    thankYou: "Merci pour votre confiance !",
    client: "Client / Fidélité",
    selectClient: "Sélectionner Client",
    addClient: "Nouveau Client",
    points: "Points",
    loyaltyDiscount: "Remise Fidélité",
    availableOffers: "Offres Disponibles",
    tierDiscount: "Remise Niveau",
    loyaltyProgram: "Programme de Fidélité"
  },
};


export default function SellProduct() {
  const [formData, setFormData] = useState({
    barcode: "",
    quantity: 1,
    customPrice: "",
  });
  const [paymentMethod, setPaymentMethod] = useState("cash"); // "cash" or "debt"
  const [clientName, setClientName] = useState("");

  const [scannedCode, setScannedCode] = useState("");
  const [lang, setLang] = useState("en");
  const [cart, setCart] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]); // empty initially
  const [storeProducts, setStoreProducts] = useState([]);
  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [loyaltySettings, setLoyaltySettings] = useState(null);
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [storeInfo, setStoreInfo] = useState(null); // Store 'name' and 'invoiceSettings'
  const [clientSearchResults, setClientSearchResults] = useState([]);
  const [clientSearchQuery, setClientSearchQuery] = useState("");
  const [activeKeyboardInput, setActiveKeyboardInput] = useState("productSearch"); // 'productSearch', 'clientSearch'
  const [focusedInput, setFocusedInput] = useState("barcode"); // Track which input is focused
  const [showKeyboard, setShowKeyboard] = useState(false); // Virtual keyboard visibility
  const [parkedCarts, setParkedCarts] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("storex_parked_carts") || "[]");
    } catch {
      return [];
    }
  });
  const [lastReceipt, setLastReceipt] = useState(null);
  const [printerInfo, setPrinterInfo] = useState({
    hasPrinter: false,
    defaultPrinter: null,
    checked: false,
  });
  const barcodeInputRef = useRef(null);
  const searchInputRef = useRef(null);
  const toast = useToast();
  const isKbEnabled = localStorage.getItem("kbEnabled") !== "false";
  const navigate = useNavigate();
  const langData = translations[lang];

  useEffect(() => {
    const savedLang = localStorage.getItem("lang");
    if (savedLang) setLang(savedLang);
  }, []);

  useEffect(() => {
    localStorage.setItem("storex_parked_carts", JSON.stringify(parkedCarts));
  }, [parkedCarts]);

  const handleHoldCart = () => {
    if (cart.length === 0) {
      toast.warning("Cart is empty — nothing to hold.");
      return;
    }
    const label = selectedClient?.name || clientName.trim() || `Cart #${parkedCarts.length + 1}`;
    const entry = {
      id: Date.now(),
      label,
      cart,
      paymentMethod,
      clientName,
      selectedClient,
      appliedDiscount,
      heldAt: new Date().toLocaleTimeString(),
    };
    setParkedCarts((prev) => [entry, ...prev]);
    setCart([]);
    setSelectedClient(null);
    setClientName("");
    setAppliedDiscount(0);
    toast.info(`Parked "${label}"`);
    barcodeInputRef.current?.focus();
  };

  const handleResumeCart = (entry) => {
    if (cart.length > 0) {
      toast.warning("Clear or hold the current cart before resuming a parked cart.");
      return;
    }
    setCart(entry.cart || []);
    setPaymentMethod(entry.paymentMethod || "cash");
    setClientName(entry.clientName || "");
    setSelectedClient(entry.selectedClient || null);
    setAppliedDiscount(entry.appliedDiscount || 0);
    setParkedCarts((prev) => prev.filter((c) => c.id !== entry.id));
    toast.success(`Resumed "${entry.label}"`);
  };

  const checkPrinters = async () => {
    try {
      if (window.electronAPI?.getPrinters) {
        const list = await window.electronAPI.getPrinters();
        const virtualRe = /microsoft print to pdf|microsoft xps|onenote|fax|adobe pdf|foxit|cutepdf|pdfcreator/i;
        const physical = (Array.isArray(list) ? list : []).filter(
          (p) => p?.name && !virtualRe.test(p.name)
        );
        const next = {
          hasPrinter: physical.length > 0,
          defaultPrinter: physical.find((p) => p.isDefault)?.name || physical[0]?.name || null,
          checked: true,
        };
        setPrinterInfo(next);
        return next;
      }

      const res = await fetch(`${API_BASE_URL}/printers`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      if (res.ok) {
        const data = await res.json();
        const next = {
          hasPrinter: Boolean(data.hasPrinter),
          defaultPrinter: data.defaultPrinter || null,
          checked: true,
        };
        setPrinterInfo(next);
        return next;
      }
    } catch (err) {
      console.error("Printer detection failed:", err);
    }
    const fallback = { hasPrinter: false, defaultPrinter: null, checked: true };
    setPrinterInfo(fallback);
    return fallback;
  };

  const printThermalReceipt = async (receiptData) => {
    const settings = storeInfo?.invoiceSettings || {};
    const data = receiptData || {
      items: cart,
      total: typeof finalTotal === "number" ? finalTotal : 0,
      discount: (appliedDiscount || 0) + (tierDiscount || 0),
      paymentMethod,
      clientName: selectedClient?.name || clientName || "",
      date: new Date().toLocaleString(),
      storeName: settings.headerText || storeInfo?.name || "fennStor POS",
      contactInfo: settings.contactInfo || "",
      footerText: settings.footerText || "Thank you for your business!",
    };
    setLastReceipt(data);
    setTimeout(async () => {
      if (window.electronAPI?.printSilent) {
        const res = await window.electronAPI.printSilent({ silent: true });
        if (!res?.ok) {
          window.print();
        }
      } else {
        window.print();
      }
    }, 80);
  };

  // Global POS keyboard shortcuts: F1=Barcode, F2=Search, F4=Hold Cart, F12=Checkout
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "F1") {
        e.preventDefault();
        barcodeInputRef.current?.focus();
      } else if (e.key === "F2") {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === "F4") {
        e.preventDefault();
        handleHoldCart();
      } else if (e.key === "F12") {
        e.preventDefault();
        handleSellAll();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  useEffect(() => {
    if (scannedCode) {
      const code = String(scannedCode).trim();
      setFormData((prev) => ({ ...prev, barcode: code }));

      // Auto-add to cart if product exists
      const productData = storeProducts.find((p) =>
        p.barcode === code || String(p.barcode).trim() === code
      );

      if (productData) {
        setCart((prev) => [
          ...prev,
          {
            barcode: code,
            name: productData.name,
            quantity: 1,
            price: Number(productData.price) || 0,
          },
        ]);
        // Clear scanned code state to allow immediate re-scan of the same item
        setScannedCode("");
        // Clear form data barcode too if it was successfully added
        setFormData((prev) => ({ ...prev, barcode: "" }));
      } else {
        // If not found, keep it in formData for manual fix but clear scannedCode state
        console.warn("Product not found for barcode:", code);
        setScannedCode("");
      }
    }
  }, [scannedCode, storeProducts]);

  // Fetch all products of the store on mount
  useEffect(() => {
    const fetchStoreProducts = async () => {
      try {
        const user = JSON.parse(localStorage.getItem("user"));
        const storeId = user?.storeId;
        if (!storeId) throw new Error("No store assigned to user");

        const res = await fetch(`${API_BASE_URL}/products/products?storeId=${storeId}`, {
          headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
        });
        if (!res.ok) throw new Error("Failed to fetch store products");

        const data = await res.json();
        setStoreProducts(data);
      } catch (err) {
        alert("❌ " + err.message);
      }
    };

    fetchStoreProducts();

    const fetchClients = async () => {
      try {
        const user = JSON.parse(localStorage.getItem("user"));
        const res = await fetch(`${API_BASE_URL}/clients?storeId=${user.storeId}`, {
          headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
        });
        if (res.ok) setClients(await res.json());
      } catch (err) { console.error(err); }
    };
    fetchClients();

    const fetchLoyalty = async () => {
      try {
        const user = JSON.parse(localStorage.getItem("user"));
        const res = await fetch(`${API_BASE_URL}/loyalty?storeId=${user.storeId}`, {
          headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
        });
        if (res.ok) setLoyaltySettings(await res.json());
      } catch (err) { console.error(err); }
    };
    fetchLoyalty();

    const fetchStoreInfo = async () => {
      try {
        const user = JSON.parse(localStorage.getItem("user"));
        const res = await fetch(`${API_BASE_URL}/stores/${user.storeId}`, {
          headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
        });
        if (res.ok) setStoreInfo(await res.json());
      } catch (err) { console.error(err); }
    };
    fetchStoreInfo();
    checkPrinters();
  }, []);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleInputFocus = (field) => {
    setFocusedInput(field);
  };

  const handleKeypadPress = (key) => {
    setFormData((prev) => {
      let currentValue = String(prev[focusedInput]);

      if (key === "C") {
        return { ...prev, [focusedInput]: "" };
      }

      if (key === "⌫") {
        return { ...prev, [focusedInput]: currentValue.slice(0, -1) };
      }

      return { ...prev, [focusedInput]: currentValue + key };
    });
  };

  // Calculate Total Price
  const cartTotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  // Calculate Tier Discount
  const currentTier = selectedClient && loyaltySettings?.tiers
    ? loyaltySettings.tiers.slice().sort((a, b) => b.minSpend - a.minSpend).find(t => (selectedClient.totalSpent || 0) >= t.minSpend)
    : null;

  const tierDiscount = currentTier ? (cartTotal * (currentTier.discount || 0) / 100) : 0;
  const finalTotal = Math.max(0, cartTotal - appliedDiscount - tierDiscount);

  // 🔍 Search products by name, barcode, category, or description
  const handleSearch = () => {
    if (searchQuery.trim() === "") {
      setSearchResults([]);
      return;
    }

    const q = searchQuery.toLowerCase();

    const filtered = storeProducts.filter((p) => (
      (p.name && p.name.toLowerCase().includes(q)) ||
      (p.barcode && String(p.barcode).includes(q)) ||
      (p.category && p.category.toLowerCase().includes(q)) ||
      (p.description && p.description.toLowerCase().includes(q))
    ));

    setSearchResults(filtered);
  };


  // Virtual Keyboard Handlers
  const handleKeyboardPress = (key) => {
    const updateState = (prevState) => {
      const k = String(key).toUpperCase();
      if (k === 'BACKSPACE') return prevState.length > 0 ? prevState.slice(0, -1) : '';
      if (k === 'CLEAR') return '';
      if (k === 'ENTER') return prevState; // Handled by onClose usually or separate logic
      if (k === 'SPACE') return prevState + ' ';
      return prevState + key;
    };

    if (activeKeyboardInput === 'productSearch') {
      setSearchQuery(prev => {
        const newVal = updateState(prev);
        return newVal;
      });
      setTimeout(() => handleSearch(), 100);
    } else if (activeKeyboardInput === 'clientSearch') {
      setClientSearchQuery(prev => updateState(prev));
    }
  };

  // Effect to handle client search when query changes
  useEffect(() => {
    const q = clientSearchQuery.toLowerCase();
    if (!q.trim()) {
      setClientSearchResults([]);
      return;
    }
    const filtered = clients.filter(c =>
      (c.name && c.name.toLowerCase().includes(q)) ||
      (c.phone && c.phone.includes(q)) ||
      (c.cardNo && c.cardNo.toLowerCase().includes(q))
    );
    setClientSearchResults(filtered);
  }, [clientSearchQuery, clients]);

  const addToCart = async () => {
    if (!formData.barcode || !formData.quantity)
      return alert(langData.barcodeQtyRequired);


    try {
      const productData = storeProducts.find((p) => p.barcode === formData.barcode);
      if (!productData) throw new Error(langData.productNotFound);

      const unitPrice = formData.customPrice
        ? Number(formData.customPrice)
        : Number(productData.price) || 0;

      setCart((prev) => [
        ...prev,
        {
          barcode: formData.barcode,
          name: productData.name, // Save name
          quantity: Number(formData.quantity),
          price: unitPrice,
        },
      ]);

      setFormData({ barcode: "", quantity: 1, customPrice: "" });
      setScannedCode("");
    } catch (err) {
      alert("❌ " + err.message);
    }
  };
  // Updated invoice generation code styled like provided image
  const generateInvoice = (cartItems, sellerId) => {
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const pageWidth = doc.internal.pageSize.getWidth();
    const settings = storeInfo?.invoiceSettings || {};

    // Header (Custom or Default)
    doc.setFontSize(10);
    const shopName = settings.headerText || storeInfo?.name || "FennStore";
    doc.text(shopName, 40, 40);
    doc.text("NO. " + String(Date.now()).slice(-6), pageWidth - 120, 40);

    doc.setFontSize(32);
    doc.setFont("helvetica", "bold");
    doc.text("INVOICE", 40, 100);

    // Date
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Date:", 40, 140);
    doc.setFont("helvetica", "normal");
    doc.text(new Date().toLocaleDateString(), 100, 140);

    // From (Contact Info)
    doc.setFont("helvetica", "bold");
    doc.text("From:", 40, 180);
    doc.setFont("helvetica", "normal");

    const contactLines = settings.contactInfo
      ? settings.contactInfo.split("\n")
      : ["fennStor Algeria", "Rue du Magasin 45, Alger", "contact@fennstor.dz"];

    doc.text(contactLines, 40, 200);

    // Table Header
    let y = 300;

    doc.setFillColor(240, 240, 240);
    doc.rect(40, y, pageWidth - 80, 30, "F");

    doc.setFont("helvetica", "bold");
    doc.text("Item", 60, y + 20);
    doc.text("Quantity", 260, y + 20); // shift slightly
    doc.text("Price", 350, y + 20);
    doc.text("Amount", 480, y + 20); // shift slightly

    y += 50;
    let grandTotal = 0;

    doc.setFont("helvetica", "normal");

    cartItems.forEach((item) => {
      const total = item.quantity * item.price;
      grandTotal += total;

      // Determine what to show in "Item" column
      let itemText = "";
      // Default to true if undefined
      const showName = settings.showName !== false;
      const showBarcode = settings.showBarcode !== false; // Default to true if not set

      if (showName && item.name) {
        itemText += item.name;
      }
      if (showBarcode) {
        if (itemText) itemText += "\n";
        itemText += `(${item.barcode})`;
      }
      if (!itemText) itemText = item.barcode; // Fallback

      doc.text(itemText, 60, y);

      // If we have multiline item text (name + barcode), we might need more spacing
      // Simplified spacing logic:
      const lineCount = itemText.split('\n').length;

      doc.text(String(item.quantity), 280, y);
      doc.text(`$${item.price.toFixed(2)}`, 360, y);
      doc.text(`$${total.toFixed(2)}`, 490, y);

      y += (20 * lineCount) + 15; // Dynamic spacing
    });

    // Total
    doc.setFont("helvetica", "bold");

    // Tax & Discount Logic (Simplified for print)
    // Assuming 'grandTotal' is subtotal. 
    // This part matches the Preview but in real app Tax/Discount calculation 
    // should probably happen before print. For now printing subtotal/total.

    let currentY = y + 40;

    doc.text(`Total`, 400, currentY);
    doc.text(`$${grandTotal.toFixed(2)}`, 490, currentY);

    // Payment + Note
    currentY += 60;
    doc.setFont("helvetica", "bold");
    doc.text("Payment method:", 40, currentY);
    doc.setFont("helvetica", "normal");
    doc.text(paymentMethod === 'cash' ? "Cash" : "Debt", 160, currentY);

    currentY += 30;
    doc.setFont("helvetica", "bold");
    doc.text("Note:", 40, currentY);
    doc.setFont("helvetica", "normal");

    const footerLines = (settings.footerText || "Thank you for your business!").split('\n');
    doc.text(footerLines, 100, currentY);

    doc.save(`invoice_${Date.now()}.pdf`);
  };



  const handleSellAll = async () => {
    if (cart.length === 0) return alert(langData.cartEmpty);
    if (paymentMethod === "debt" && !clientName.trim()) {
      return alert(lang === "ar" ? "يرجى إدخال اسم العميل للدين" : "Please enter Client Name for debt");
    }

    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const sellerId = user.id;
      const storeId = user.storeId;

      for (let item of cart) {
        const response = await fetch(`${API_BASE_URL}/transactions`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${localStorage.getItem("token")}`
          },
          body: JSON.stringify({
            barcode: item.barcode,
            quantity: item.quantity,
            transactionType: "sale",
            price: item.price,
            sellerId,
            clientId: selectedClient?._id,
          }),
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Failed");
      }

      // If it's a debt, create a debt record
      if (paymentMethod === "debt") {
        await fetch(`${API_BASE_URL}/debts`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${localStorage.getItem("token")}`
          },
          body: JSON.stringify({
            storeId,
            partyName: selectedClient ? selectedClient.name : clientName,
            partyType: "client",
            amount: finalTotal,
            paidAmount: 0,
            description: `Sale of ${cart.length} items`
          })
        });
      }

      // Update Client Points
      if (selectedClient && loyaltySettings?.enabled) {
        const finalTotal = cartTotal - appliedDiscount - (tierDiscount || 0);
        const pointsToAdd = Math.floor(finalTotal * (loyaltySettings.pointsPerCurrency || 1));

        await fetch(`${API_BASE_URL}/clients/points`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${localStorage.getItem("token")}`
          },
          body: JSON.stringify({
            clientId: selectedClient._id,
            pointsToAdd: pointsToAdd - (appliedDiscount / (loyaltySettings.currencyPerPoint || 1)), // Subtract points used for discount
            totalSpent: finalTotal
          })
        });
      }

      const soldItems = [...cart];
      const settings = storeInfo?.invoiceSettings || {};
      const receiptData = {
        items: soldItems,
        total: finalTotal,
        discount: (appliedDiscount || 0) + (tierDiscount || 0),
        paymentMethod,
        clientName: selectedClient?.name || clientName || "",
        date: new Date().toLocaleString(),
        storeName: settings.headerText || storeInfo?.name || "fennStor POS",
        contactInfo: settings.contactInfo || "",
        footerText: settings.footerText || "Thank you for your business!",
      };

      alert(langData.soldSuccess);

      const currentPrinter = printerInfo.checked ? printerInfo : await checkPrinters();
      if (currentPrinter.hasPrinter) {
        await printThermalReceipt(receiptData);
        toast.success(
          currentPrinter.defaultPrinter
            ? `Printing invoice on ${currentPrinter.defaultPrinter}`
            : "Printing invoice automatically"
        );
      } else {
        generateInvoice(soldItems, sellerId);
      }

      setCart([]);
      setClientName("");
      setPaymentMethod("cash");
      setSelectedClient(null);
      setAppliedDiscount(0);
    } catch (error) {
      alert("❌ " + error.message);
    }
  };

  const handleEditCartItem = (index) => {
    const itemToEdit = cart[index];
    setFormData({
      barcode: itemToEdit.barcode,
      quantity: itemToEdit.quantity,
      customPrice: itemToEdit.price, // Set custom price to current item price to preserve it
    });
    // Remove from cart so it can be re-added
    setCart(cart.filter((_, i) => i !== index));
    // Focus barcode input
    setFocusedInput("barcode");
  };

  return (
    <div className={`sell-container ${lang === "ar" ? "rtl" : ""}`}>
      {/* HEADER */}
      <div className="header-row">
        <div onClick={() => navigate("/")} className="back-btn-wrapper">
          <FiArrowLeft className="back-icon" />
        </div>
        <h2 className="title">{langData.title}</h2>
      </div>

      <div className="sell-content">
        {/* LEFT PANEL: INTERACTION */}
        <div className="left-panel">

          {/* 1. CLIENT SELECTION */}
          <div className="client-selection-box">
            <h3>{langData.client}</h3>
            <div className="client-search-row">
              <input
                type="text"
                placeholder="Search Client by Phone, Name, or Card Number..."
                className="client-search-input"
                value={clientSearchQuery}
                onChange={(e) => setClientSearchQuery(e.target.value)}
                readOnly={isKbEnabled}
                onFocus={() => {
                  setActiveKeyboardInput("clientSearch");
                  if (isKbEnabled) setShowKeyboard(true);
                }}
              />
              <button className="add-client-btn" onClick={async () => {
                const name = prompt("Client Name:");
                const phone = prompt("Phone Number:");
                if (name && phone) {
                  const user = JSON.parse(localStorage.getItem("user"));
                  const res = await fetch(`${API_BASE_URL}/clients`, {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                      "Authorization": `Bearer ${localStorage.getItem("token")}`
                    },
                    body: JSON.stringify({ name, phone, storeId: user.storeId })
                  });
                  if (res.ok) {
                    const newC = await res.json();
                    setClients([...clients, newC]);
                    setSelectedClient(newC);
                  }
                }
              }}><FiPlus /> New</button>
            </div>

            {clientSearchResults.length > 0 && (
              <div className="client-search-results">
                {clientSearchResults.map(c => (
                  <div key={c._id} className="client-search-item" onClick={() => {
                    setSelectedClient(c);
                    setClientSearchResults([]);
                    setClientSearchQuery("");
                  }}>
                    <span>{c.name}</span>
                    <span className="client-phone">{c.phone}</span>
                  </div>
                ))}
              </div>
            )}

            {selectedClient && (
              <div className="selected-client-card">
                <div className="client-info-main">
                  <strong>{selectedClient.name}</strong>
                  <span>{selectedClient.phone}</span>
                </div>
                <div className="loyalty-stats">
                  <div className="loyalty-title" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '5px' }}>
                    {langData.loyaltyProgram}
                  </div>
                  <div className="points-badge">
                    {langData.points}: {selectedClient.points || 0}
                  </div>
                  {(() => {
                    const currentTier = loyaltySettings?.tiers?.slice().sort((a, b) => b.minSpend - a.minSpend).find(t => (selectedClient.totalSpent || 0) >= t.minSpend);
                    if (currentTier) {
                      return <div className="tier-badge" style={{ background: '#f59e0b', color: 'white', padding: '2px 8px', borderRadius: '12px', fontSize: '0.8rem' }}>
                        {currentTier.name} ({currentTier.discount}% OFF)
                      </div>
                    }
                  })()}
                  {loyaltySettings?.enabled && loyaltySettings.offers.length > 0 && (
                    <select
                      className="offer-select"
                      onChange={(e) => {
                        const offer = loyaltySettings.offers.find(o => o._id === e.target.value);
                        if (offer) {
                          if ((selectedClient.points || 0) >= offer.pointsRequired) {
                            setAppliedDiscount(Number(offer.discountValue));
                          } else {
                            alert("Not enough points!");
                          }
                        } else {
                          setAppliedDiscount(0);
                        }
                      }}
                    >
                      <option value="">Redeem Offer</option>
                      {loyaltySettings.offers.map(o => (
                        <option key={o._id} value={o._id} disabled={(selectedClient.points || 0) < o.pointsRequired}>
                          {o.title} (-{o.discountValue})
                        </option>
                      ))}
                    </select>
                  )}
                  <button className="clear-client" onClick={() => {
                    setSelectedClient(null);
                    setAppliedDiscount(0);
                  }}>×</button>
                </div>
              </div>
            )}
          </div>

          {/* 2. SEARCH */}
          <div className="search-box">
            <h3>{langData.searchTitle}</h3>
            <div className="search-bar-wrapper">
              <input
                ref={searchInputRef}
                type="text"
                className="search-input"
                placeholder={`${langData.searchPlaceholder} (F2)`}
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  handleSearch();
                }}
                readOnly={isKbEnabled}
                onFocus={() => {
                  handleInputFocus("barcode");
                  setActiveKeyboardInput("productSearch");
                  if (isKbEnabled) setShowKeyboard(true);
                }}
              />
              <button className="search-btn" onClick={handleSearch}>
                🔍
              </button>
            </div>

            {searchResults.length > 0 && (
              <div className="search-results">
                {searchResults.map((p) => (
                  <div key={p._id} className="search-item" onClick={() => {
                    setFormData(prev => ({ ...prev, barcode: p.barcode }));
                    setSearchResults([]);
                  }}>
                    <div style={{ fontWeight: 'bold' }}>{p.name}</div>
                    <div style={{ fontSize: '0.85rem', color: '#666' }}>
                      {p.barcode} - ${p.price} - Stock: {p.stock}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 2. SCANNER & FORM */}
          <div className="input-section">
            <div className="scanner-container">
              <div className="scanner-box">
                <Scanner
                  onDecode={(result) => {
                    console.log("Scanner result:", result);
                    if (result) setScannedCode(result);
                  }}
                  onError={(err) => console.error("Scanner error:", err)}
                />
              </div>
              {scannedCode && (
                <div style={{ marginTop: 10, fontWeight: 'bold', color: '#3b82f6' }}>
                  {langData.scannedBarcode} {String(scannedCode)}
                </div>
              )}
            </div>

            <div className="manual-form">
              <div className="form-row">
                <div className="form-group">
                  <label>{langData.barcode} (F1)</label>
                  <input
                    ref={barcodeInputRef}
                    type="text"
                    name="barcode"
                    value={formData.barcode}
                    placeholder="12345..."
                    onChange={handleChange}
                    onFocus={() => {
                      handleInputFocus("barcode");
                      if (isKbEnabled) setShowKeyboard(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addToCart();
                      }
                    }}
                    readOnly={isKbEnabled}
                    autoComplete="off"
                  />
                </div>
                <div className="form-group" style={{ maxWidth: '80px' }}>
                  <label>{langData.quantity}</label>
                  <input
                    type="number"
                    name="quantity"
                    min="1"
                    value={formData.quantity}
                    onChange={handleChange}
                    onFocus={() => handleInputFocus("quantity")}
                    readOnly={isKbEnabled}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>{langData.customPrice}</label>
                <input
                  type="number"
                  name="customPrice"
                  value={formData.customPrice}
                  placeholder={langData.customPricePlaceholder}
                  onChange={handleChange}
                  onFocus={() => handleInputFocus("customPrice")}
                  readOnly={isKbEnabled}
                />
              </div>

              <button className="add-to-cart-btn" onClick={addToCart}>
                {langData.addToCart}
              </button>

              <div className="keypad-container">
                <NumericKeypad onKeyPress={handleKeypadPress} />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: CART */}
        <div className="cart">
          <div className="cart-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <h3>
              {langData.cart} ({cart.length} {langData.items})
            </h3>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                onClick={handleHoldCart}
                title="Hold Cart (F4)"
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4,
                  padding: '5px 10px', borderRadius: 6, border: '1px solid #f59e0b',
                  background: 'rgba(245,158,11,0.12)', color: '#f59e0b', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600
                }}
              >
                <FiPause /> Hold (F4)
              </button>
              <button
                type="button"
                onClick={() => printThermalReceipt()}
                title="Print Thermal Receipt"
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4,
                  padding: '5px 10px', borderRadius: 6, border: '1px solid #38bdf8',
                  background: 'rgba(56,189,248,0.12)', color: '#38bdf8', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600
                }}
              >
                <FiPrinter /> Receipt
              </button>
              <button
                type="button"
                onClick={checkPrinters}
                title={
                  printerInfo.hasPrinter
                    ? `Auto-print enabled (${printerInfo.defaultPrinter || "Printer ready"}). Click to refresh.`
                    : "No physical printer detected (will save PDF). Click to re-check."
                }
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4,
                  padding: '5px 9px', borderRadius: 6,
                  border: `1px solid ${printerInfo.hasPrinter ? '#22c55e' : '#64748b'}`,
                  background: printerInfo.hasPrinter ? 'rgba(34,197,94,0.12)' : 'rgba(100,116,139,0.12)',
                  color: printerInfo.hasPrinter ? '#22c55e' : '#94a3b8',
                  cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600
                }}
              >
                {printerInfo.hasPrinter ? `Auto-Print: ${printerInfo.defaultPrinter || "On"}` : "No Printer (PDF)"}
              </button>
            </div>
          </div>

          {parkedCarts.length > 0 && (
            <div className="sx-parked-bar" style={{ padding: '8px 10px', background: 'rgba(245,158,11,0.08)', borderRadius: 8, marginBottom: 10 }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#f59e0b', marginBottom: 6 }}>
                Parked Carts ({parkedCarts.length})
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {parkedCarts.map((pc) => (
                  <div key={pc.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(15,23,42,0.6)', padding: '4px 8px', borderRadius: 6, fontSize: '0.78rem' }}>
                    <span>{pc.label} ({pc.cart.length})</span>
                    <button
                      type="button"
                      onClick={() => handleResumeCart(pc)}
                      title="Resume cart"
                      style={{ background: '#10b981', color: '#fff', border: 'none', borderRadius: 4, padding: '2px 6px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 3 }}
                    >
                      <FiPlay size={11} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setParkedCarts((prev) => prev.filter((x) => x.id !== pc.id))}
                      title="Discard"
                      style={{ background: 'transparent', color: '#ef4444', border: 'none', cursor: 'pointer', fontWeight: 700 }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="cart-items">
            {cart.length === 0 && (
              <p style={{ textAlign: 'center', color: '#94a3b8', marginTop: 20 }}>
                {langData.noProducts}
              </p>
            )}

            {cart.map((item, index) => (
              <div key={index} className="cart-item">
                <div className="item-info">
                  <span className="item-name">{item.barcode}</span>
                  <span className="item-details">
                    Qty: {item.quantity} × ${item.price}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontWeight: 'bold' }}>${(item.quantity * item.price).toFixed(2)}</span>
                  <button
                    className="edit-btn"
                    onClick={() => handleEditCartItem(index)}
                    title={langData.edit}
                    style={{
                      background: '#e0f2fe',
                      color: '#0ea5e9',
                      border: 'none',
                      width: '28px',
                      height: '28px',
                      borderRadius: '0.4rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                  >
                    <FiEdit />
                  </button>
                  <button
                    className="remove-btn"
                    onClick={() => setCart(cart.filter((_, i) => i !== index))}
                    title={langData.remove}
                  >
                    <FiDelete />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-footer">
            <div className="payment-method-section">
              <label className="payment-label">
                {langData.paymentMethod}
              </label>
              <div className="payment-toggle">
                <button
                  className={`toggle-btn ${paymentMethod === 'cash' ? 'active cash' : ''}`}
                  onClick={() => setPaymentMethod('cash')}
                >
                  💵 {langData.cash}
                </button>
                <button
                  className={`toggle-btn ${paymentMethod === 'debt' ? 'active debt' : ''}`}
                  onClick={() => setPaymentMethod('debt')}
                >
                  📝 {langData.debt}
                </button>
              </div>

              {paymentMethod === 'debt' && (
                <div className="client-name-field">
                  <input
                    type="text"
                    className="client-input"
                    placeholder={langData.clientNamePlaceholder}
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                  />
                </div>
              )}
            </div>

            {tierDiscount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5, color: '#f59e0b', fontWeight: 'bold' }}>
                <span>{langData.tierDiscount} ({currentTier?.name})</span>
                <span>-${tierDiscount.toFixed(2)}</span>
              </div>
            )}
            {appliedDiscount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5, color: '#ef4444', fontWeight: 'bold' }}>
                <span>{langData.loyaltyDiscount}</span>
                <span>-${appliedDiscount.toFixed(2)}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 15, fontSize: '1.2rem', fontWeight: 'bold' }}>
              <span>{langData.total}</span>
              <span>${finalTotal.toFixed(2)}</span>
            </div>
            <button className="submit-btn" onClick={handleSellAll}>
              {langData.submit} (F12)
            </button>
          </div>
        </div>
      </div>

      {/* Print-only 80mm Thermal Receipt */}
      <div id="sx-thermal-receipt" className="sx-thermal-only">
        <div className="sx-tr-center sx-tr-bold">
          {lastReceipt?.storeName || storeInfo?.invoiceSettings?.headerText || storeInfo?.name || "fennStor POS"}
        </div>
        {(lastReceipt?.contactInfo || storeInfo?.invoiceSettings?.contactInfo) && (
          <div className="sx-tr-center sx-tr-small" style={{ whiteSpace: "pre-line" }}>
            {lastReceipt?.contactInfo || storeInfo?.invoiceSettings?.contactInfo}
          </div>
        )}
        <div className="sx-tr-center sx-tr-small">{lastReceipt?.date || new Date().toLocaleString()}</div>
        {(lastReceipt?.clientName || selectedClient?.name || clientName) && (
          <div className="sx-tr-center sx-tr-small">
            Client: {lastReceipt?.clientName || selectedClient?.name || clientName}
          </div>
        )}
        <div className="sx-tr-divider" />
        {(lastReceipt?.items || cart).map((it, i) => (
          <div key={i} className="sx-tr-row">
            <span>{it.name || it.barcode} ×{it.quantity}</span>
            <span>${(Number(it.price) * Number(it.quantity)).toFixed(2)}</span>
          </div>
        ))}
        <div className="sx-tr-divider" />
        {Number(lastReceipt?.discount || 0) > 0 && (
          <div className="sx-tr-row sx-tr-small">
            <span>DISCOUNT</span>
            <span>-${Number(lastReceipt.discount).toFixed(2)}</span>
          </div>
        )}
        <div className="sx-tr-row sx-tr-bold">
          <span>TOTAL</span>
          <span>${Number(lastReceipt?.total ?? finalTotal).toFixed(2)}</span>
        </div>
        <div className="sx-tr-small">Payment: {String(lastReceipt?.paymentMethod || paymentMethod).toUpperCase()}</div>
        <div className="sx-tr-center sx-tr-small" style={{ marginTop: 8, whiteSpace: "pre-line" }}>
          {lastReceipt?.footerText || storeInfo?.invoiceSettings?.footerText || "Thank you for your business!"}
        </div>
      </div>

      {/* Virtual Keyboard */}
      {showKeyboard && (
        <VirtualKeyboard
          onKeyPress={handleKeyboardPress}
          onClose={() => setShowKeyboard(false)}
        />
      )}
    </div>
  );
}
