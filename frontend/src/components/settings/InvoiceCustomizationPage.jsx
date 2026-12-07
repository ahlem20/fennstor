import { API_BASE_URL } from "../../utils/api";
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiSave, FiPrinter, FiPlus, FiTrash2, FiSearch, FiCamera, FiX } from 'react-icons/fi';
import Scanner from '../common/Scanner';
import VirtualKeyboard from '../sells/VirtualKeyboard';
import jsPDF from 'jspdf';
import './InvoiceCustomizationPage.css';

const translations = {
    en: {
        title: "Invoice Customization",
        headerLabel: "Header / Shop Name",
        headerPlaceholder: "My Awesome Store",
        contactLabel: "Contact Info (Address, Phone, Email)",
        contactPlaceholder: "Enter address and contact details...",
        footerLabel: "Footer Note",
        footerPlaceholder: "Thank you message...",
        showTax: "Show Tax",
        showDiscount: "Show Discount",
        sampleDiscount: "Sample Discount Amount ($)",
        sampleProducts: "Sample Products (Search and Add)",
        searchPlaceholder: "Search products...",
        productDisplay: "Product Display",
        showName: "Show Item Name",
        showBarcode: "Show Barcode",
        save: "Save Settings",
        printSample: "Print Sample",
        invoice: "INVOICE",
        date: "Date",
        from: "From:",
        item: "Item",
        qty: "Qty",
        price: "Price",
        amount: "Total",
        subtotal: "Subtotal:",
        tax: "Tax (10%):",
        discountLabel: "Discount:",
        totalLabel: "Total:",
        noProducts: "No products added for preview"
    },
    ar: {
        title: "تخصيص الفاتورة",
        headerLabel: "رأس الصفحة / اسم المتجر",
        headerPlaceholder: "متجري الرائع",
        contactLabel: "معلومات الاتصال (العنوان، الهاتف، البريد الإلكتروني)",
        contactPlaceholder: "أدخل تفاصيل العنوان والاتصال...",
        footerLabel: "ملاحظة التذييل",
        footerPlaceholder: "رسالة شكر...",
        showTax: "إظهار الضريبة",
        showDiscount: "إظهار الخصم",
        sampleDiscount: "مبلغ الخصم التجريبي ($)",
        sampleProducts: "منتجات تجريبية (بحث وإضافة)",
        searchPlaceholder: "البحث عن المنتجات...",
        productDisplay: "عرض المنتج",
        showName: "إظهار اسم المنتج",
        showBarcode: "إظهار الباركود",
        save: "حفظ الإعدادات",
        printSample: "طباعة عينة",
        invoice: "فاتورة",
        date: "التاريخ",
        from: "من:",
        item: "المنتج",
        qty: "الكمية",
        price: "السعر",
        amount: "الإجمالي",
        subtotal: "الجموع الفرعي:",
        tax: "الضريبة (10%):",
        discountLabel: "الخصم:",
        totalLabel: "الإجمالي الكلي:",
        noProducts: "لا يوجد منتجات للعرض المسبق"
    },
    fr: {
        title: "Personnalisation de la facture",
        headerLabel: "En-tête / Nom du magasin",
        headerPlaceholder: "Mon super magasin",
        contactLabel: "Infos de contact (Adresse, Tél, Email)",
        contactPlaceholder: "Entrez l'adresse et les coordonnées...",
        footerLabel: "Note de bas de page",
        footerPlaceholder: "Message de remerciement...",
        showTax: "Afficher la taxe",
        showDiscount: "Afficher la remise",
        sampleDiscount: "Montant de la remise échantillon ($)",
        sampleProducts: "Produits échantillons (Recherche et Ajout)",
        searchPlaceholder: "Rechercher des produits...",
        productDisplay: "Affichage du produit",
        showName: "Afficher le nom de l'article",
        showBarcode: "Afficher le code-barres",
        save: "Enregistrer les paramètres",
        printSample: "Imprimer un échantillon",
        invoice: "FACTURE",
        date: "Date",
        from: "De:",
        item: "Article",
        qty: "Qté",
        price: "Prix",
        amount: "Montant",
        subtotal: "Sous-total:",
        tax: "Taxe (10%):",
        discountLabel: "Remise:",
        totalLabel: "Total:",
        noProducts: "Aucun produit ajouté pour l'aperçu"
    }
};

const InvoiceCustomizationPage = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [store, setStore] = useState(null);
    const [settings, setSettings] = useState({
        headerText: "",
        contactInfo: "",
        footerText: "Thank you for your business!",
        showTax: true,
        showDiscount: true,
        sampleDiscount: 5.00,
        showBarcode: true,
        showName: true,
        itemIdentity: "both" // 'name', 'barcode', 'both'
    });
    const [lang, setLang] = useState(localStorage.getItem('lang') || 'en');
    const [storeProducts, setStoreProducts] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [previewCart, setPreviewCart] = useState([
        { name: "Sample Product A", barcode: "123456789", quantity: 2, price: 10.00 },
        { name: "Sample Product B", barcode: "987654321", quantity: 1, price: 50.00 }
    ]);
    const [showScanner, setShowScanner] = useState(false);

    // Keyboard States
    const [isKbEnabled, setIsKbEnabled] = useState(false);
    const [showKeyboard, setShowKeyboard] = useState(false);
    const [activeInput, setActiveInput] = useState(null); // { id: string, name: string, type: 'settings' | 'price', index?: number }

    const t = translations[lang] || translations.en;

    useEffect(() => {
        const handleLangChange = () => {
            setLang(localStorage.getItem('lang') || 'en');
        };
        const checkKeyboard = () => {
            const kb = localStorage.getItem("kbEnabled") !== "false";
            setIsKbEnabled(kb);
        };

        window.addEventListener('storage', handleLangChange);
        window.addEventListener('keyboardToggle', checkKeyboard);
        checkKeyboard();

        return () => {
            window.removeEventListener('storage', handleLangChange);
            window.removeEventListener('keyboardToggle', checkKeyboard);
        };
    }, []);

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            const u = JSON.parse(storedUser);
            setUser(u);
            if (u.role !== 'admin') {
                alert("Only admins can access this page");
                navigate("/");
            }
            fetchStore(u.storeId);
        } else {
            navigate("/login");
        }
    }, [navigate]);

    const fetchStore = async (storeId) => {
        try {
            const res = await fetch(`${API_BASE_URL}/stores/${storeId}`, {
                headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
            });
            if (res.ok) {
                const data = await res.json();
                setStore(data);
                if (data.invoiceSettings) {
                    setSettings({ ...settings, ...data.invoiceSettings });
                } else {
                    // Default fallback
                    setSettings(prev => ({
                        ...prev,
                        headerText: data.name,
                        contactInfo: "Address: 123 Main St\nPhone: (555) 123-4567",
                    }));
                }
            }
        } catch (err) {
            console.error(err);
        }
    };

    const fetchProducts = async (storeId) => {
        try {
            const res = await fetch(`${API_BASE_URL}/products/products?storeId=${storeId}`, {
                headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
            });
            if (res.ok) {
                const data = await res.json();
                setStoreProducts(Array.isArray(data) ? data : []);
            }
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        if (user?.storeId) {
            fetchProducts(user.storeId);
        }
    }, [user]);

    const handleSearch = (q) => {
        setSearchQuery(q);
        if (!q.trim()) {
            setSearchResults([]);
            return;
        }
        const filtered = storeProducts.filter(p =>
            p.name?.toLowerCase().includes(q.toLowerCase()) ||
            p.barcode?.includes(q)
        );
        setSearchResults(filtered);
    };

    const addToPreviewCart = (product) => {
        const item = {
            name: product.name,
            barcode: product.barcode,
            quantity: 1,
            price: Number(product.price)
        };
        setPreviewCart(prev => [...prev, item]);
        setSearchQuery("");
        setSearchResults([]);
        // We no longer setShowScanner(false) here to allow "product after product" scanning
    };

    const handleScanDecode = useCallback((barcode) => {
        if (!barcode) return;
        const code = String(barcode).trim();
        console.log("Invoice Preview Scan Start:", code);

        if (storeProducts.length === 0) {
            console.warn("No products loaded yet to match against.");
            return;
        }

        const product = storeProducts.find(p =>
            String(p.barcode).trim() === code
        );

        if (product) {
            addToPreviewCart(product);
            console.log("Match found:", product.name);
        } else {
            console.error("No product found for barcode:", code);
        }
    }, [storeProducts]); // eslint-disable-line react-hooks/exhaustive-deps

    const removeFromPreviewCart = (index) => {
        setPreviewCart(previewCart.filter((_, i) => i !== index));
    };

    const updatePreviewPrice = (index, newPrice) => {
        setPreviewCart(prev => prev.map((item, i) =>
            i === index ? { ...item, price: Number(newPrice) } : item
        ));
    };

    const handleKeyboardFocus = (inputId, type = 'settings', index = null) => {
        setActiveInput({ id: inputId, type, index });
        if (isKbEnabled) setShowKeyboard(true);
    };

    const handleKeyboardPress = (key) => {
        if (!activeInput) return;
        const k = String(key).toUpperCase();

        if (activeInput.type === 'settings') {
            const currentVal = String(settings[activeInput.id] || "");
            let newVal = currentVal;

            if (k === "BACKSPACE") {
                newVal = currentVal.length > 0 ? currentVal.slice(0, -1) : "";
            } else if (k === "SPACE") {
                newVal = currentVal + " ";
            } else if (k === "CLEAR") {
                newVal = "";
            } else if (key.length === 1) {
                newVal = currentVal + key;
            }

            setSettings(prev => ({ ...prev, [activeInput.id]: newVal }));
        }
        else if (activeInput.type === 'price') {
            const item = previewCart[activeInput.index];
            const currentVal = String(item.price || "");
            let newVal = currentVal;

            if (k === "BACKSPACE") {
                newVal = currentVal.length > 0 ? currentVal.slice(0, -1) : "0";
                if (newVal === "") newVal = "0";
            } else if (k === "CLEAR") {
                newVal = "0";
            } else if (key.length === 1 && /[0-9.]/.test(key)) {
                if (key === "." && currentVal.includes(".")) return;
                newVal = currentVal === "0" ? key : currentVal + key;
            }
            updatePreviewPrice(activeInput.index, newVal);
        }
        else if (activeInput.id === 'search') {
            const currentVal = searchQuery;
            let newVal = currentVal;
            if (k === "BACKSPACE") {
                newVal = currentVal.length > 0 ? currentVal.slice(0, -1) : "";
            } else if (k === "SPACE") {
                newVal = currentVal + " ";
            } else if (k === "CLEAR") {
                newVal = "";
            } else if (key.length === 1) {
                newVal = currentVal + key;
            }
            handleSearch(newVal);
        }
    };

    const cartTotal = previewCart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const handlePrint = () => {
        const doc = new jsPDF({ unit: "pt", format: "a4" });
        const pageWidth = doc.internal.pageSize.getWidth();
        const s = settings;

        // Header
        doc.setFontSize(10);
        const shopName = s.headerText || store?.name || "fennStor";
        doc.text(shopName, 40, 40);
        doc.text("NO. SAMPLE", pageWidth - 100, 40);

        doc.setFontSize(32);
        doc.setFont("helvetica", "bold");
        doc.text(t.invoice, 40, 100);

        // Date
        doc.setFontSize(12);
        doc.text(`${t.date}: ` + new Date().toLocaleDateString(), 40, 140);

        // From
        doc.setFontSize(14);
        doc.text(t.from, 40, 180);
        doc.setFontSize(11);
        doc.setFont("helvetica", "normal");
        const contactLines = s.contactInfo ? s.contactInfo.split("\n") : [];
        doc.text(contactLines, 40, 200);

        // Table Header
        let y = 300;
        doc.setFillColor(240, 240, 240);
        doc.rect(40, y, pageWidth - 80, 30, "F");
        doc.setFont("helvetica", "bold");
        doc.text(t.item, 60, y + 20);
        doc.text(t.qty, 280, y + 20);
        doc.text(t.price, 380, y + 20);
        doc.text(t.amount, 480, y + 20);

        y += 50;
        doc.setFont("helvetica", "normal");
        previewCart.forEach(item => {
            let itemText = "";
            if (s.showName) itemText += item.name;
            if (s.showBarcode) {
                if (itemText) itemText += "\n";
                itemText += "(" + item.barcode + ")";
            }
            if (!itemText) itemText = item.barcode;

            doc.text(itemText, 60, y);
            doc.text(String(item.quantity), 280, y);
            doc.text("$" + item.price.toFixed(2), 380, y);
            doc.text("$" + (item.price * item.quantity).toFixed(2), 480, y);

            const lineCount = itemText.split("\n").length;
            y += (20 * lineCount) + 5;
        });

        // Totals
        y += 30;
        doc.setFont("helvetica", "bold");

        let subtotal = cartTotal;
        let tax = s.showTax ? subtotal * 0.1 : 0;
        let discount = s.showDiscount ? s.sampleDiscount : 0;
        let total = subtotal + tax - discount;

        doc.text(t.subtotal.replace(':', ''), 380, y);
        doc.text("$" + subtotal.toFixed(2), 480, y);
        y += 20;

        if (s.showTax) {
            doc.text(t.tax.replace(':', ''), 380, y);
            doc.text("$" + tax.toFixed(2), 480, y);
            y += 20;
        }

        if (s.showDiscount) {
            doc.setFont("helvetica", "bold");
            doc.setTextColor(239, 68, 68); // Red color for discount
            doc.text(t.discountLabel.replace(':', ''), 380, y);
            doc.text("-$" + discount.toFixed(2), 480, y);
            doc.setTextColor(0, 0, 0); // Reset to black
            y += 20;
        }

        doc.setFontSize(16);
        doc.text(t.totalLabel.replace(':', ''), 380, y + 10);
        doc.text("$" + total.toFixed(2), 480, y + 10);

        // Footer
        y += 80;
        const footerLines = s.footerText ? s.footerText.split("\n") : [];
        doc.text(footerLines, 40, y + 60);

        doc.save("sample_invoice.pdf");
    };

    const handleSave = async () => {
        if (!store) return;
        try {
            const res = await fetch(`${API_BASE_URL}/stores/${store._id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${localStorage.getItem("token")}`
                },
                body: JSON.stringify({
                    invoiceSettings: settings
                })
            });

            if (res.ok) {
                alert(lang === 'ar' ? "تم حفظ إعدادات الفاتورة!" : "Invoice settings saved!");
            } else {
                alert(lang === 'ar' ? "فشل حفظ الإعدادات" : "Failed to save settings");
            }
        } catch (err) {
            console.error(err);
            alert("Error saving settings");
        }
    };

    return (
        <div className={`invoice-settings-container ${lang === 'ar' ? 'rtl' : ''}`}>
            <div className="settings-header">
                <div onClick={() => navigate("/")} className="back-btn-wrapper">
                    <FiArrowLeft size={24} />
                </div>
                <h1 className="settings-title">{t.title}</h1>
            </div>

            <div className="settings-content">
                {/* Form Section */}
                <div className="settings-form">
                    <div className="form-group">
                        <label>{t.headerLabel}</label>
                        <input
                            type="text"
                            value={settings.headerText}
                            onChange={(e) => setSettings({ ...settings, headerText: e.target.value })}
                            onFocus={() => handleKeyboardFocus('headerText')}
                            readOnly={isKbEnabled}
                            placeholder={t.headerPlaceholder}
                        />
                    </div>

                    <div className="form-group">
                        <label>{t.contactLabel}</label>
                        <textarea
                            rows="4"
                            value={settings.contactInfo}
                            onChange={(e) => setSettings({ ...settings, contactInfo: e.target.value })}
                            onFocus={() => handleKeyboardFocus('contactInfo')}
                            readOnly={isKbEnabled}
                            placeholder={t.contactPlaceholder}
                        />
                    </div>

                    <div className="form-group">
                        <label>{t.footerLabel}</label>
                        <textarea
                            rows="2"
                            value={settings.footerText}
                            onChange={(e) => setSettings({ ...settings, footerText: e.target.value })}
                            onFocus={() => handleKeyboardFocus('footerText')}
                            readOnly={isKbEnabled}
                            placeholder={t.footerPlaceholder}
                        />
                    </div>

                    <div className="toggle-group">
                        <span className="toggle-label">{t.showTax}</span>
                        <label className="toggle-switch">
                            <input
                                type="checkbox"
                                checked={settings.showTax}
                                onChange={(e) => setSettings({ ...settings, showTax: e.target.checked })}
                            />
                            <span className="slider"></span>
                        </label>
                    </div>

                    <div className="toggle-group">
                        <span className="toggle-label">{t.showDiscount}</span>
                        <label className="toggle-switch">
                            <input
                                type="checkbox"
                                checked={settings.showDiscount}
                                onChange={(e) => setSettings({ ...settings, showDiscount: e.target.checked })}
                            />
                            <span className="slider"></span>
                        </label>
                    </div>

                    {settings.showDiscount && (
                        <div className="form-group" style={{ marginLeft: '1rem' }}>
                            <label>{t.sampleDiscount}</label>
                            <input
                                type="number"
                                value={settings.sampleDiscount}
                                onChange={(e) => setSettings({ ...settings, sampleDiscount: Number(e.target.value) })}
                                onFocus={() => handleKeyboardFocus('sampleDiscount')}
                                readOnly={isKbEnabled}
                                placeholder="5.00"
                            />
                        </div>
                    )}

                    <div className="form-group" style={{ marginTop: '1.5rem', borderTop: '1px solid var(--glass-border)', paddingTop: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <label style={{ margin: 0 }}>{t.sampleProducts}</label>
                            <button
                                onClick={() => setPreviewCart([])}
                                style={{
                                    fontSize: '0.8rem',
                                    background: 'rgba(239, 68, 68, 0.1)',
                                    color: 'var(--accent-red)',
                                    border: '1px solid var(--accent-red)',
                                    padding: '0.25rem 0.5rem',
                                    borderRadius: '0.4rem',
                                    cursor: 'pointer'
                                }}
                            >
                                {lang === 'ar' ? 'مسح المعاينة' : 'Clear Preview'}
                            </button>
                        </div>
                        <div style={{ position: 'relative' }}>
                            <div className="search-bar-mini" style={{ display: 'flex', gap: '0.5rem' }}>
                                <input
                                    type="text"
                                    placeholder={t.searchPlaceholder}
                                    value={searchQuery}
                                    onChange={(e) => handleSearch(e.target.value)}
                                    onFocus={() => handleKeyboardFocus('search', 'search')}
                                    readOnly={isKbEnabled}
                                />
                                <div className="search-icon-mini" style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-card-hover)', padding: '0.5rem', borderRadius: '0.5rem', border: '1px solid var(--glass-border)' }}>
                                    <FiSearch />
                                </div>
                                <button
                                    type="button"
                                    className="scanner-trigger-btn"
                                    onClick={() => setShowScanner(!showScanner)}
                                    disabled={storeProducts.length === 0}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        background: storeProducts.length === 0 ? '#ccc' : (showScanner ? 'var(--accent-red)' : 'var(--accent-blue)'),
                                        color: 'white',
                                        padding: '0.5rem',
                                        borderRadius: '0.5rem',
                                        border: 'none',
                                        cursor: storeProducts.length === 0 ? 'not-allowed' : 'pointer',
                                        opacity: storeProducts.length === 0 ? 0.6 : 1
                                    }}
                                >
                                    {storeProducts.length === 0 ? <span style={{ fontSize: '0.7rem' }}>Wait...</span> : (showScanner ? <FiX size={20} /> : <FiCamera size={20} />)}
                                </button>
                            </div>

                            {showScanner && (
                                <div className="scanner-container-mini" style={{
                                    marginTop: '1rem',
                                    borderRadius: '1rem',
                                    overflow: 'hidden',
                                    border: '2px solid var(--accent-blue)',
                                    height: '300px',
                                    position: 'relative'
                                }}>
                                    <Scanner onDecode={handleScanDecode} />
                                </div>
                            )}

                            {searchResults.length > 0 && (
                                <div className="mini-search-results" style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: 'var(--bg-card)', border: '1px solid var(--glass-border)', borderRadius: '0.5rem', zIndex: 100, maxHeight: '200px', overflowY: 'auto', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                                    {searchResults.map(p => (
                                        <div key={p._id} onClick={() => addToPreviewCart(p)} style={{ padding: '0.75rem', cursor: 'pointer', borderBottom: '1px solid var(--glass-border)' }}>
                                            <div style={{ fontWeight: '600' }}>{p.name}</div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{p.barcode} - ${p.price}</div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="preview-cart-list" style={{ marginTop: '1rem' }}>
                        {previewCart.map((item, idx) => (
                            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderBottom: '1px solid var(--glass-border)' }}>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: '0.9rem', fontWeight: '600' }}>{item.name}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{item.barcode}</div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                                        <span style={{ position: 'absolute', left: '0.5rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>$</span>
                                        <input
                                            type="number"
                                            value={item.price}
                                            onChange={(e) => updatePreviewPrice(idx, e.target.value)}
                                            onFocus={() => handleKeyboardFocus(null, 'price', idx)}
                                            readOnly={isKbEnabled}
                                            style={{
                                                width: '80px',
                                                padding: '0.35rem 0.5rem 0.35rem 1.25rem',
                                                fontSize: '0.9rem',
                                                borderRadius: '0.4rem',
                                                border: '1px solid var(--glass-border)',
                                                background: 'var(--bg-card-hover)',
                                                color: 'var(--text-primary)',
                                                textAlign: 'right'
                                            }}
                                        />
                                    </div>
                                    <button onClick={() => removeFromPreviewCart(idx)} style={{ background: 'transparent', border: 'none', color: 'var(--accent-red)', cursor: 'pointer', display: 'flex', padding: '0.25rem' }}>
                                        <FiTrash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="form-group" style={{ marginTop: '1.5rem', borderTop: '1px solid var(--glass-border)', paddingTop: '1rem' }}>
                        <label style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>{t.productDisplay}</label>

                        <div className="toggle-group">
                            <span className="toggle-label">{t.showName}</span>
                            <label className="toggle-switch">
                                <input
                                    type="checkbox"
                                    checked={settings.showName}
                                    onChange={(e) => setSettings({ ...settings, showName: e.target.checked })}
                                />
                                <span className="slider"></span>
                            </label>
                        </div>

                        <div className="toggle-group">
                            <span className="toggle-label">{t.showBarcode}</span>
                            <label className="toggle-switch">
                                <input
                                    type="checkbox"
                                    checked={settings.showBarcode}
                                    onChange={(e) => setSettings({ ...settings, showBarcode: e.target.checked })}
                                />
                                <span className="slider"></span>
                            </label>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button className="save-btn" onClick={handleSave} style={{ flex: 1 }}>
                            <FiSave style={{ marginRight: 8 }} /> {t.save}
                        </button>
                        <button className="save-btn" onClick={handlePrint} style={{ flex: 1, backgroundColor: 'var(--accent-green)' }}>
                            <FiPrinter style={{ marginRight: 8 }} /> {t.printSample}
                        </button>
                    </div>
                </div>

                {/* Live Preview Section */}
                <div className="invoice-preview">
                    <div className="preview-header">
                        <div className="preview-logo">
                            <h2>{settings.headerText || (lang === 'ar' ? "اسم المتجر" : "Store Name")}</h2>
                        </div>
                        <div className="preview-meta">
                            <div>{t.invoice} #0001</div>
                            <div>{t.date}: {new Date().toLocaleDateString()}</div>
                        </div>
                    </div>

                    <div className="preview-contact">
                        <div style={{ whiteSpace: 'pre-wrap' }}>
                            {settings.contactInfo || (lang === 'ar' ? "عنوان المتجر، المدينة" : "123 Store Address, City")}
                        </div>
                    </div>

                    <div className="preview-items" style={{ flex: 1, overflowY: 'auto', marginBottom: '1rem', minHeight: '150px' }}>
                        <table>
                            <thead>
                                <tr>
                                    <th>{t.item}</th>
                                    <th>{t.qty}</th>
                                    <th>{t.price}</th>
                                    <th>{t.amount}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {previewCart.length > 0 ? previewCart.map((item, idx) => (
                                    <tr key={idx}>
                                        <td>
                                            {settings.showName && <div>{item.name}</div>}
                                            {settings.showBarcode && <div style={{ fontSize: '0.8em', color: '#666' }}>{item.barcode}</div>}
                                        </td>
                                        <td>{item.quantity}</td>
                                        <td>${item.price.toFixed(2)}</td>
                                        <td>${(item.price * item.quantity).toFixed(2)}</td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="4" style={{ textAlign: 'center', padding: '2rem' }}>{t.noProducts}</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="preview-totals">
                        <div className="total-row">
                            <span>{t.subtotal}</span>
                            <span>${cartTotal.toFixed(2)}</span>
                        </div>
                        {settings.showTax && (
                            <div className="total-row">
                                <span>{t.tax}</span>
                                <span>${(cartTotal * 0.1).toFixed(2)}</span>
                            </div>
                        )}
                        {settings.showDiscount && (
                            <div className="total-row" style={{ color: '#ef4444' }}>
                                <span>{t.discountLabel}</span>
                                <span>-${Number(settings.sampleDiscount).toFixed(2)}</span>
                            </div>
                        )}
                        <div className="total-row final">
                            <span>{t.totalLabel}</span>
                            <span>${((cartTotal * (settings.showTax ? 1.1 : 1)) - (settings.showDiscount ? settings.sampleDiscount : 0)).toFixed(2)}</span>
                        </div>
                    </div>

                    <div className="preview-footer">
                        {settings.footerText || t.footerPlaceholder}
                    </div>
                </div>
            </div>

            {showKeyboard && (
                <VirtualKeyboard
                    onKeyPress={handleKeyboardPress}
                    onClose={() => setShowKeyboard(false)}
                />
            )}
        </div>
    );
};

export default InvoiceCustomizationPage;
