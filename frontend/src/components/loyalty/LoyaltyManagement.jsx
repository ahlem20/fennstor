import { API_BASE_URL } from "../../utils/api";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft, FiPlus, FiTrash2, FiSave } from "react-icons/fi";
import VirtualKeyboard from "../sells/VirtualKeyboard";
import "./LoyaltyManagement.css";

const translations = {
    en: {
        title: "Loyalty Card & Rewards",
        generalConfig: "General Configuration",
        pointsPerCurrency: "Points per Currency Unit (1 DZD)",
        currencyPerPoint: "Value of 1 Point in Currency",
        minPoints: "Min Points to Redeem",
        status: "Status",
        active: "Active",
        disabled: "Disabled",
        saveSettings: "Save Settings",
        promotionalOffers: "Promotional Offers",
        offerTitlePlaceholder: "Offer Title (e.g. 10% Off)",
        pointsRequiredPlaceholder: "Points Required",
        discountValuePlaceholder: "Discount Value",
        addOffer: "Add Offer",
        discountLabel: "Discount",
        clientsTitle: "Client Loyalty Members",
        clientNamePlaceholder: "Client Name",
        phonePlaceholder: "Phone Number",
        registerClient: "Register Client",
        cardNumber: "Card Number",
        name: "Name",
        phone: "Phone",
        points: "Points",
        joined: "Joined",
        noClients: "No registered loyalty members yet.",
        settingsSaved: "✅ Loyalty settings saved!",
        saveFailed: "❌ Failed to save settings",
        enterName: "Please enter client name",
        enterPhone: "Please enter phone number",
        clientRegistered: "✅ Client registered successfully!",
        networkError: "❌ Network Error: Could not connect to the server.",
        loading: "Loading...",
        pointsToDiscount: "Points → -{discount} Discount",
        tiersTitle: "Loyalty Tiers",
        tierName: "Tier Name",
        minSpend: "Min Spend",
        discountPercent: "Discount %",
    },
    fr: {
        title: "Carte de Fidélité & Récompenses",
        generalConfig: "Configuration Générale",
        pointsPerCurrency: "Points par Unité (1 DZD)",
        currencyPerPoint: "Valeur de 1 Point en Devise",
        minPoints: "Points Min pour Échanger",
        status: "Statut",
        active: "Actif",
        disabled: "Désactivé",
        saveSettings: "Sauvegarder",
        promotionalOffers: "Offres Promotionnelles",
        offerTitlePlaceholder: "Titre (ex: -10%)",
        pointsRequiredPlaceholder: "Points Requis",
        discountValuePlaceholder: "Valeur Remise",
        addOffer: "Ajouter Offre",
        discountLabel: "Remise",
        clientsTitle: "Membres Fidélité",
        clientNamePlaceholder: "Nom du Client",
        phonePlaceholder: "Numéro de Téléphone",
        registerClient: "Inscrire Client",
        cardNumber: "N° Carte",
        name: "Nom",
        phone: "Tél",
        points: "Points",
        joined: "Inscrit le",
        noClients: "Aucun membre enregistré.",
        settingsSaved: "✅ Paramètres sauvegardés !",
        saveFailed: "❌ Échec de sauvegarde",
        enterName: "Veuillez entrer le nom",
        enterPhone: "Veuillez entrer le téléphone",
        clientRegistered: "✅ Client inscrit avec succès !",
        networkError: "❌ Erreur Réseau : Impossible de se connecter.",
        loading: "Chargement...",
        pointsToDiscount: "Points → -{discount} Remise",
        tiersTitle: "Niveaux de Fidélité",
        tierName: "Nom du Niveau",
        minSpend: "Dépense Min",
        discountPercent: "Pourcentage Remise",
    },
    ar: {
        title: "بطاقة الولاء والمكافآت",
        generalConfig: "الإعدادات العامة",
        pointsPerCurrency: "نقاط لكل وحدة عملة (1 د.ج)",
        currencyPerPoint: "قيمة النقطة بالعملة",
        minPoints: "الحد الأدنى للنقاط",
        status: "الحالة",
        active: "نشط",
        disabled: "معطل",
        saveSettings: "حفظ الإعدادات",
        promotionalOffers: "العروض الترويجية",
        offerTitlePlaceholder: "عنوان العرض (مثال: خصم 10%)",
        pointsRequiredPlaceholder: "النقاط المطلوبة",
        discountValuePlaceholder: "قيمة الخصم",
        addOffer: "إضافة عرض",
        discountLabel: "خصم",
        clientsTitle: "أعضاء الولاء",
        clientNamePlaceholder: "اسم العميل",
        phonePlaceholder: "رقم الهاتف",
        registerClient: "تسجيل عميل",
        cardNumber: "رقم البطاقة",
        name: "الاسم",
        phone: "الهاتف",
        points: "النقاط",
        joined: "تاريخ الانضمام",
        noClients: "لا يوجد أعضاء مسجلين بعد.",
        settingsSaved: "✅ تم حفظ الإعدادات!",
        saveFailed: "❌ فشل حفظ الإعدادات",
        enterName: "الرجاء إدخال اسم العميل",
        enterPhone: "الرجاء إدخال رقم الهاتف",
        clientRegistered: "✅ تم تسجيل العميل بنجاح!",
        networkError: "❌ خطأ في الشبكة: لا يمكن الاتصال بالخادم.",
        loading: "جاري التحميل...",
        pointsToDiscount: "نقاط ← -{discount} خصم",
        tiersTitle: "مستويات الولاء",
        tierName: "اسم المستوى",
        minSpend: "الحد الأدنى للإنفاق",
        discountPercent: "نسبة الخصم",
    },
};

export default function LoyaltyManagement() {
    const [settings, setSettings] = useState({
        pointsPerCurrency: 1,
        currencyPerPoint: 0.01,
        minPointsToRedeem: 100,
        offers: [],
        minPointsToRedeem: 100,
        offers: [],
        tiers: [],
        enabled: true,
    });
    const [clients, setClients] = useState([]);
    const [newOffer, setNewOffer] = useState({ title: "", pointsRequired: "", discountValue: "" });
    const [newClient, setNewClient] = useState({ name: "", phone: "" });
    const [loading, setLoading] = useState(true);
    const [isKbEnabled, setIsKbEnabled] = useState(false);
    const [showKeyboard, setShowKeyboard] = useState(false);
    const [activeInput, setActiveInput] = useState(null); // { id: string, section: 'settings' | 'offer' | 'client' }
    const navigate = useNavigate();

    // Authorization & Language
    const user = JSON.parse(localStorage.getItem("user"));
    const lang = localStorage.getItem("lang") || "en";
    const t = translations[lang];

    useEffect(() => {
        if (!user || user?.role !== "admin") {
            navigate("/");
            return;
        }
        fetchSettings();
        fetchClients();

        const checkKeyboard = () => {
            const kb = localStorage.getItem("kbEnabled") !== "false";
            setIsKbEnabled(kb);
        };
        window.addEventListener('keyboardToggle', checkKeyboard);
        checkKeyboard();
        return () => window.removeEventListener('keyboardToggle', checkKeyboard);
    }, []);

    const fetchSettings = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/loyalty?storeId=${user.storeId}`, {
                headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
            });
            if (res.ok) {
                const data = await res.json();
                setSettings(data);
            }
        } catch (err) {
            console.error("Failed to fetch loyalty settings", err);
        }
    };

    const fetchClients = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/clients?storeId=${user.storeId}`, {
                headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
            });
            if (res.ok) {
                const data = await res.json();
                setClients(data);
            }
        } catch (err) {
            console.error("Failed to fetch clients", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/loyalty`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${localStorage.getItem("token")}`
                },
                body: JSON.stringify({ ...settings, storeId: user.storeId }),
            });
            if (res.ok) {
                alert(t.settingsSaved);
            } else {
                alert(t.saveFailed);
            }
        } catch (err) {
            alert("❌ Error: " + err.message);
        }
    };

    const addOffer = () => {
        if (!newOffer.title || !newOffer.pointsRequired || !newOffer.discountValue) return;
        setSettings((prev) => ({
            ...prev,
            offers: [...prev.offers, { ...newOffer, _id: Date.now().toString() }],
        }));
        setNewOffer({ title: "", pointsRequired: "", discountValue: "" });
    };

    const removeOffer = (id) => {
        setSettings((prev) => ({
            ...prev,
            offers: prev.offers.filter((o) => o._id !== id),
        }));
    };

    const addClient = async () => {
        if (!newClient.name) return alert(t.enterName);
        if (!newClient.phone) return alert(t.enterPhone);

        try {
            const res = await fetch(`${API_BASE_URL}/clients`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${localStorage.getItem("token")}`
                },
                body: JSON.stringify({ ...newClient, storeId: user.storeId }),
            });

            const data = await res.json();

            if (res.ok) {
                setClients([...clients, data]);
                setNewClient({ name: "", phone: "" });
                alert(t.clientRegistered);
            } else {
                alert("❌ Error: " + (data.error || "Failed to register client"));
            }
        } catch (err) {
            console.error("Registration error:", err);
            alert(t.networkError);
        }
    };

    const handleKeyboardFocus = (inputId, section) => {
        setActiveInput({ id: inputId, section });
        if (isKbEnabled) setShowKeyboard(true);
    };

    const handleKeyboardPress = (key) => {
        if (!activeInput) return;
        const { id, section } = activeInput;
        const k = String(key).toUpperCase();

        const updateValue = (currentVal, key) => {
            if (k === "BACKSPACE") return currentVal.length > 0 ? currentVal.slice(0, -1) : "";
            if (k === "SPACE") return currentVal + " ";
            if (k === "CLEAR") return "";
            if (key.length === 1) return currentVal + key;
            return currentVal;
        };

        if (section === 'settings') {
            setSettings(prev => ({ ...prev, [id]: updateValue(String(prev[id] || ""), key) }));
        } else if (section === 'offer') {
            setNewOffer(prev => ({ ...prev, [id]: updateValue(String(prev[id] || ""), key) }));
        } else if (section === 'client') {
            setNewClient(prev => ({ ...prev, [id]: updateValue(String(prev[id] || ""), key) }));
        } else if (section === 'tier') {
            const [tierIndex, field] = id.split('-');
            const index = parseInt(tierIndex);
            const updatedTiers = [...settings.tiers];
            updatedTiers[index][field] = updateValue(String(updatedTiers[index][field] || ""), key);
            setSettings({ ...settings, tiers: updatedTiers });
        }
    };

    if (loading) return <div className="loading">{t.loading}</div>;

    return (
        <div className={`loyalty-mgmt-container ${lang === "ar" ? "rtl" : ""}`}>
            <div className="header-row">
                <div onClick={() => navigate("/")} className="back-btn-wrapper">
                    <FiArrowLeft className="back-icon" />
                </div>
                <h2 className="title">{t.title}</h2>
            </div>

            <div className="loyalty-content">
                <section className="settings-section card">
                    <h3>{t.generalConfig}</h3>
                    <div className="config-grid">
                        <div className="input-group">
                            <label>{t.pointsPerCurrency}</label>
                            <input
                                type="number"
                                value={settings.pointsPerCurrency}
                                onChange={(e) => setSettings({ ...settings, pointsPerCurrency: e.target.value })}
                                onFocus={() => handleKeyboardFocus('pointsPerCurrency', 'settings')}
                                readOnly={isKbEnabled}
                            />
                        </div>
                        <div className="input-group">
                            <label>{t.currencyPerPoint}</label>
                            <input
                                type="number"
                                step="0.001"
                                value={settings.currencyPerPoint}
                                onChange={(e) => setSettings({ ...settings, currencyPerPoint: e.target.value })}
                                onFocus={() => handleKeyboardFocus('currencyPerPoint', 'settings')}
                                readOnly={isKbEnabled}
                            />
                        </div>
                        <div className="input-group">
                            <label>{t.minPoints}</label>
                            <input
                                type="number"
                                value={settings.minPointsToRedeem}
                                onChange={(e) => setSettings({ ...settings, minPointsToRedeem: e.target.value })}
                                onFocus={() => handleKeyboardFocus('minPointsToRedeem', 'settings')}
                                readOnly={isKbEnabled}
                            />
                        </div>
                    </div>
                </section>

                <section className="tiers-section card">
                    <h3>{t.tiersTitle}</h3>
                    <div className="table-container">
                        <table className="clients-table">
                            <thead>
                                <tr>
                                    <th>{t.tierName}</th>
                                    <th>{t.minSpend}</th>
                                    <th>{t.discountPercent} (%)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {settings.tiers && settings.tiers.map((tier, index) => (
                                    <tr key={index}>
                                        <td style={{ fontWeight: 'bold' }}>{tier.name}</td>
                                        <td>
                                            <input
                                                type="number"
                                                value={tier.minSpend}
                                                onChange={(e) => {
                                                    const newTiers = [...settings.tiers];
                                                    newTiers[index].minSpend = e.target.value;
                                                    setSettings({ ...settings, tiers: newTiers });
                                                }}
                                                onFocus={() => handleKeyboardFocus(`${index}-minSpend`, 'tier')}
                                                style={{ width: '100px', padding: '0.3rem' }}
                                                readOnly={isKbEnabled}
                                            />
                                        </td>
                                        <td>
                                            <input
                                                type="number"
                                                value={tier.discount}
                                                onChange={(e) => {
                                                    const newTiers = [...settings.tiers];
                                                    newTiers[index].discount = e.target.value;
                                                    setSettings({ ...settings, tiers: newTiers });
                                                }}
                                                onFocus={() => handleKeyboardFocus(`${index}-discount`, 'tier')}
                                                style={{ width: '100px', padding: '0.3rem' }}
                                                readOnly={isKbEnabled}
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="settings-section card">
                    <h3>{t.status}</h3>
                    <div className="config-grid">
                        <div className="input-group">
                            <label>{t.status}</label>
                            <button
                                className={`toggle-btn ${settings.enabled ? 'enabled' : 'disabled'}`}
                                onClick={() => setSettings({ ...settings, enabled: !settings.enabled })}
                            >
                                {settings.enabled ? t.active : t.disabled}
                            </button>
                        </div>
                    </div>
                    <button className="save-btn" onClick={handleSave}>
                        <FiSave /> {t.saveSettings}
                    </button>
                </section>

                <section className="offers-section card">
                    <h3>{t.promotionalOffers}</h3>
                    <div className="add-offer-form">
                        <input
                            type="text"
                            placeholder={t.offerTitlePlaceholder}
                            value={newOffer.title}
                            onChange={(e) => setNewOffer({ ...newOffer, title: e.target.value })}
                            onFocus={() => handleKeyboardFocus('title', 'offer')}
                            readOnly={isKbEnabled}
                        />
                        <input
                            type="number"
                            placeholder={t.pointsRequiredPlaceholder}
                            value={newOffer.pointsRequired}
                            onChange={(e) => setNewOffer({ ...newOffer, pointsRequired: e.target.value })}
                            onFocus={() => handleKeyboardFocus('pointsRequired', 'offer')}
                            readOnly={isKbEnabled}
                        />
                        <input
                            type="number"
                            placeholder={t.discountValuePlaceholder}
                            value={newOffer.discountValue}
                            onChange={(e) => setNewOffer({ ...newOffer, discountValue: e.target.value })}
                            onFocus={() => handleKeyboardFocus('discountValue', 'offer')}
                            readOnly={isKbEnabled}
                        />
                        <button className="add-btn" onClick={addOffer}>
                            <FiPlus /> {t.addOffer}
                        </button>
                    </div>

                    <div className="offers-list">
                        {settings.offers.map((offer) => (
                            <div key={offer._id} className="offer-item">
                                <div className="offer-info">
                                    <strong>{offer.title}</strong>
                                    <span>
                                        {t.pointsToDiscount
                                            .replace("{points}", offer.pointsRequired)
                                            .replace("{discount}", offer.discountValue)}
                                    </span>
                                </div>
                                <button className="delete-btn" onClick={() => removeOffer(offer._id)}>
                                    <FiTrash2 />
                                </button>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="clients-section card">
                    <h3>{t.clientsTitle}</h3>
                    <form className="add-client-form" onSubmit={(e) => { e.preventDefault(); addClient(); }}>
                        <input
                            type="text"
                            placeholder={t.clientNamePlaceholder}
                            value={newClient.name}
                            onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                            onFocus={() => handleKeyboardFocus('name', 'client')}
                            readOnly={isKbEnabled}
                        />
                        <input
                            type="text"
                            placeholder={t.phonePlaceholder}
                            value={newClient.phone}
                            onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
                            onFocus={() => handleKeyboardFocus('phone', 'client')}
                            readOnly={isKbEnabled}
                        />
                        <button type="submit" className="add-btn">
                            <FiPlus /> {t.registerClient}
                        </button>
                    </form>

                    <div className="table-container">
                        <table className="clients-table">
                            <thead>
                                <tr>
                                    <th>{t.cardNumber}</th>
                                    <th>{t.name}</th>
                                    <th>{t.phone}</th>
                                    <th>{t.points}</th>
                                    <th>{t.points}</th>
                                    <th>Total Spent</th>
                                    <th>{t.joined}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {clients.map((client) => (
                                    <tr key={client._id}>
                                        <td><strong>{client.cardNo || 'N/A'}</strong></td>
                                        <td>{client.name}</td>
                                        <td>{client.phone}</td>
                                        <td><span className="points-pill">{client.points || 0}</span></td>
                                        <td>{new Date(client.createdAt).toLocaleDateString(lang === 'ar' ? 'ar-EG' : lang === 'fr' ? 'fr-FR' : 'en-US')}</td>
                                        <td>${(client.totalSpent || 0).toLocaleString()}</td>
                                    </tr>
                                ))}
                                {clients.length === 0 && (
                                    <tr>
                                        <td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                                            {t.noClients}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
            {showKeyboard && (
                <VirtualKeyboard
                    onKeyPress={handleKeyboardPress}
                    onClose={() => setShowKeyboard(false)}
                />
            )}
        </div>
    );
}
