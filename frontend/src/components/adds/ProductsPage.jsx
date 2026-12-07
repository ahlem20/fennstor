import { API_BASE_URL } from "../../utils/api";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft, FiBox, FiDollarSign, FiTag, FiFileText, FiPrinter, FiX, FiCheck, FiSearch, FiHash } from "react-icons/fi";
import JsBarcode from "jsbarcode";
import jsPDF from "jspdf";
import Scanner from "../common/Scanner";
import VirtualKeyboard from "../sells/VirtualKeyboard";
import "./ProductsPage.css";

const translations = {
  en: {
    title: "Add New Product",
    name: "Product Name",
    category: "Category",
    barcode: "Barcode",
    price: "Selling Price",
    costPrice: "Cost Price",
    stock: "Initial Stock",
    description: "Description",
    submit: "Create Product",
    back: "Back to Dashboard",
    scan: "Scan Barcode",
    scanning: "Scanning...",
    printLabels: "Print Labels",
    numCopies: "Number of Copies:",
    cancel: "Cancel",
    print: "Print",
    searchProducts: "Search Products to see details...",
    noProductsFound: "No products found matching your search.",
    generateBarcode: "Generate Code",
  },
  ar: {
    title: "إضافة منتج جديد",
    name: "اسم المنتج",
    category: "الفئة",
    barcode: "الباركود",
    price: "سعر البيع",
    costPrice: "سعر التكلفة",
    stock: "المخزون الأولي",
    description: "الوصف",
    submit: "إنشاء المنتج",
    back: "العودة للوحة التحكم",
    scan: "مسح الباركود",
    scanning: "جاري المسح...",
    printLabels: "طباعة الملصقات",
    numCopies: "عدد النسخ:",
    cancel: "إلغاء",
    print: "طباعة",
    searchProducts: "ابحث عن المنتجات لرؤية التفاصيل...",
    noProductsFound: "لم يتم العثور على منتجات تطابق بحثك.",
    generateBarcode: "توليد كود",
  },
  fr: {
    title: "Ajouter un Produit",
    name: "Nom du Produit",
    category: "Catégorie",
    barcode: "Code-barres",
    price: "Prix de Vente",
    costPrice: "Prix de Revient",
    stock: "Stock Initial",
    description: "Description",
    submit: "Créer le Produit",
    back: "Retour au Tableau de Bord",
    scan: "Scanner Code-barres",
    scanning: "Scan en cours...",
    printLabels: "Imprimer Étiquettes",
    numCopies: "Nombre de Copies:",
    cancel: "Annuler",
    print: "Imprimer",
    searchProducts: "Rechercher des produits pour voir les détails...",
    noProductsFound: "Aucun produit trouvé pour votre recherche.",
    generateBarcode: "Générer Code",
  },
};

export default function ProductsPage() {
  const [lang] = useState(localStorage.getItem("lang") || "en");
  const [products, setProducts] = useState([]);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [focusedInput, setFocusedInput] = useState(null);
  const [selectedProductForLabel, setSelectedProductForLabel] = useState(null);
  const [labelCopies, setLabelCopies] = useState(1);
  const [listSearchTerm, setListSearchTerm] = useState("");
  const isKbEnabled = localStorage.getItem("kbEnabled") !== "false";

  const storedUser = JSON.parse(localStorage.getItem("user"));
  const storeId = storedUser?.storeId || "";

  const [form, setForm] = useState({
    storeId: storeId,
    name: "",
    category: "",
    barcode: "",
    price: "",
    costPrice: "",
    stock: "",
    description: "",
  });

  const t = translations[lang];
  const navigate = useNavigate();

  // Fetch products
  useEffect(() => {
    if (storeId) {
      fetch(`${API_BASE_URL}/products/products?storeId=${storeId}`, {
        headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
      })
        .then((res) => res.json())
        .then((data) => setProducts(Array.isArray(data) ? data : []))
        .catch((err) => console.error(err));
    }
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleKeyboardPress = (key) => {
    if (focusedInput === "listSearch") {
      if (key === "Clear") {
        setListSearchTerm("");
        return;
      }
      if (key === "Backspace") {
        setListSearchTerm(prev => prev.slice(0, -1));
        return;
      }
      if (key === "Enter") return;
      setListSearchTerm(prev => (prev || "") + key);
      return;
    }

    if (key === "Clear") {
      setForm((prev) => ({ ...prev, [focusedInput]: "" }));
      return;
    }
    if (key === "Backspace") {
      setForm((prev) => ({
        ...prev,
        [focusedInput]: prev[focusedInput]?.toString().slice(0, -1) || "",
      }));
      return;
    }
    if (key === "Enter") return;

    setForm((prev) => ({
      ...prev,
      [focusedInput]: (prev[focusedInput] || "").toString() + key,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.storeId) {
      setError("Store ID not found. Please log in again.");
      return;
    }

    if (!form.name || !form.price) {
      setError("Please fill in all required fields!");
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to create product");
      }

      const newProduct = await res.json();
      setProducts((prev) => [...prev, newProduct]);
      setSuccess("Product added successfully!");
      setForm((prev) => ({ ...prev, name: "", category: "", barcode: "", price: "", costPrice: "", stock: "", description: "" }));

      // Scroll top
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error(err);
      setError(err.message);
    }
  };

  const generateBarcode = () => {
    // Generate a random 13-digit number (EAN-13 style without checksum validation for simplicity)
    let result = '';
    for (let i = 0; i < 13; i++) {
      result += Math.floor(Math.random() * 10);
    }
    setForm(prev => ({ ...prev, barcode: result }));
  };

  const printBarcodeLabel = async () => {
    if (!selectedProductForLabel) return;
    try {
      // Create Barcode
      // We use product barcode or a fallback
      const barcodeValue = selectedProductForLabel.barcode || "00000000";

      // Use a canvas to generate barcode image
      const canvas = document.createElement("canvas");
      JsBarcode(canvas, barcodeValue, {
        format: "CODE128",
        lineColor: "#000",
        width: 2,
        height: 100,
        displayValue: false, // We'll print it manually for better design
        margin: 0
      });
      const barcodeDataUrl = canvas.toDataURL("image/png");

      // Label Size: 50mm x 30mm (Thermal Label Standard)
      // 1mm = 2.83465pt
      const width = 50 * 2.83465;
      const height = 30 * 2.83465;

      const doc = new jsPDF({
        orientation: "landscape",
        unit: "pt",
        format: [width, height],
      });

      for (let i = 0; i < labelCopies; i++) {
        if (i > 0) doc.addPage([width, height], "landscape");

        // Professional Layout Design
        // 1. Drawing a very thin border (optional, but looks good on sample)
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.5);
        // doc.rect(2, 2, width - 4, height - 4); // Optional frame

        // 2. Shop Name / Brand at Top
        doc.setTextColor(60, 60, 60);
        doc.setFontSize(7);
        doc.setFont("helvetica", "bold");
        const shopName = "FENNSTOR RETAIL"; // Could be dynamic
        doc.text(shopName, width / 2, 12, { align: "center" });

        // 3. Product Name (Truncated)
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(9);
        const nameText = selectedProductForLabel.name.length > 22
          ? selectedProductForLabel.name.substring(0, 20) + "..."
          : selectedProductForLabel.name;
        doc.text(nameText, width / 2, 24, { align: "center" });

        // 4. Barcode Image (Centered)
        // Adjusting width/height to fit nicely
        doc.addImage(barcodeDataUrl, "PNG", 10, 30, width - 20, 35);

        // 5. Barcode Text (Below barcode)
        doc.setFontSize(8);
        doc.setFont("helvetica", "normal");
        doc.text(barcodeValue, width / 2, 70, { align: "center" });

        // 6. Price (Prominent at bottom)
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        const priceText = `${selectedProductForLabel.price} DA`;
        // Drawing a small background box for price? Maybe too much for thermal. 
        // Just bold text is better.
        doc.text(priceText, width / 2, 82, { align: "center" });
      }

      doc.save(`${selectedProductForLabel.name}_labels.pdf`);
      setSuccess(`${labelCopies} labels generated for ${selectedProductForLabel.name}`);
      setSelectedProductForLabel(null);
      setLabelCopies(1);
    } catch (err) {
      console.error(err);
      alert("Error generating barcode labels");
    }
  };

  return (
    <div className={`products-page ${lang === "ar" ? "rtl" : ""}`}>
      {/* Back Button */}
      <div className="back-div" onClick={() => navigate("/")}>
        <FiArrowLeft size={20} className="back-icon" />
        <span>{t.back}</span>
      </div>

      <h1 className="page-title">{t.title}</h1>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      {/* Product Form */}
      <form className="product-form" onSubmit={handleSubmit}>
        <div className="form-section">
          <h3><FiBox /> Product Details</h3>
          <div className="input-group-row">
            <div className="input-wrapper">
              <label>{t.name}</label>
              <input
                name="name"
                placeholder={t.name}
                value={form.name}
                onChange={handleChange}
                onFocus={() => { setFocusedInput("name"); if (isKbEnabled) setShowKeyboard(true); }}
                readOnly={isKbEnabled}
                required
              />
            </div>
            <div className="input-wrapper">
              <label>{t.category}</label>
              <input
                name="category"
                placeholder={t.category}
                value={form.category}
                onChange={handleChange}
                onFocus={() => { setFocusedInput("category"); if (isKbEnabled) setShowKeyboard(true); }}
                readOnly={isKbEnabled}
              />
            </div>
          </div>

          <div className="input-row">
            <div className="input-wrapper full-width">
              <label>{t.description}</label>
              <textarea
                name="description"
                placeholder={t.description}
                value={form.description}
                onChange={handleChange}
                onFocus={() => { setFocusedInput("description"); if (isKbEnabled) setShowKeyboard(true); }}
                readOnly={isKbEnabled}
              ></textarea>
            </div>
          </div>
        </div>

        <div className="form-section">
          <h3><FiDollarSign /> Pricing & Stock</h3>
          <div className="input-group-row">
            <div className="input-wrapper">
              <label>{t.price}</label>
              <input
                type="text"
                name="price"
                placeholder="0.00"
                value={form.price}
                onChange={handleChange}
                onFocus={() => { setFocusedInput("price"); if (isKbEnabled) setShowKeyboard(true); }}
                readOnly={isKbEnabled}
                required
              />
            </div>
            <div className="input-wrapper">
              <label>{t.costPrice}</label>
              <input
                type="text"
                name="costPrice"
                placeholder="0.00"
                value={form.costPrice}
                onChange={handleChange}
                onFocus={() => { setFocusedInput("costPrice"); if (isKbEnabled) setShowKeyboard(true); }}
                readOnly={isKbEnabled}
              />
            </div>
            <div className="input-wrapper">
              <label>{t.stock}</label>
              <input
                type="text"
                name="stock"
                placeholder="0"
                value={form.stock}
                onChange={handleChange}
                onFocus={() => { setFocusedInput("stock"); if (isKbEnabled) setShowKeyboard(true); }}
                readOnly={isKbEnabled}
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h3><FiTag /> Barcode & Identification</h3>
          <div className="input-group-row">
            <div className="input-wrapper full-width">
              <input
                name="barcode"
                placeholder={t.barcode}
                value={form.barcode}
                onChange={handleChange}
                onFocus={() => { setFocusedInput("barcode"); if (isKbEnabled) setShowKeyboard(true); }}
                readOnly={isKbEnabled}
              />
            </div>
            <div className="barcode-actions">
              <button type="button" onClick={() => setScanning(!scanning)} className={`scan-btn ${scanning ? 'active' : ''}`}>
                {scanning ? t.scanning : t.scan}
              </button>
              <button type="button" onClick={generateBarcode} className="scan-btn" title={t.generateBarcode}>
                <FiHash /> {t.generateBarcode}
              </button>
            </div>
          </div>

          {scanning && (
            <div className="scanner-container1">
              <Scanner
                onDecode={(result) => {
                  setForm((prev) => ({ ...prev, barcode: result }));
                  setScanning(false);
                }}
                onError={(err) => console.error(err)}
              />
            </div>
          )}
        </div>

        <button className="submit-btn" type="submit">{t.submit}</button>
      </form>

      <div className="product-list-container">
        <div className="list-search-section">
          <FiSearch className="search-icon" />
          <input
            type="text"
            placeholder={t.searchProducts}
            value={listSearchTerm}
            onChange={(e) => setListSearchTerm(e.target.value)}
            onFocus={() => { setFocusedInput("listSearch"); if (isKbEnabled) setShowKeyboard(true); }}
            readOnly={isKbEnabled}
            className="list-search-input"
          />
        </div>

        {listSearchTerm.trim() !== "" && (
          <div className="product-list">
            {products
              .filter(p =>
                p.name?.toLowerCase().includes(listSearchTerm.toLowerCase()) ||
                p.barcode?.includes(listSearchTerm) ||
                p.category?.toLowerCase().includes(listSearchTerm.toLowerCase())
              )
              .map((p) => (
                <div className="product-card" key={p._id}>
                  <div className="card-header">
                    <h3>{p.name}</h3>
                    <button
                      className="label-print-trigger"
                      onClick={() => setSelectedProductForLabel(p)}
                      title={t.printLabels}
                    >
                      <FiPrinter />
                    </button>
                  </div>
                  <p><span>{t.category}:</span> {p.category}</p>
                  <p><span>{t.price}:</span> {p.price} DA</p>
                  <p><span>{t.stock}:</span> {p.stock}</p>
                  <p><span>{t.barcode}:</span> {p.barcode || "N/A"}</p>
                </div>
              ))}
            {products.filter(p =>
              p.name?.toLowerCase().includes(listSearchTerm.toLowerCase()) ||
              p.barcode?.includes(listSearchTerm) ||
              p.category?.toLowerCase().includes(listSearchTerm.toLowerCase())
            ).length === 0 && (
                <div className="no-results">{t.noProductsFound}</div>
              )}
          </div>
        )}
      </div>

      {selectedProductForLabel && (
        <div className="label-modal-overlay">
          <div className="label-modal">
            <div className="modal-header">
              <h2>{t.printLabels}: {selectedProductForLabel.name}</h2>
              <button className="close-btn" onClick={() => setSelectedProductForLabel(null)}>
                <FiX />
              </button>
            </div>
            <div className="modal-body">
              <div className="label-preview-mini">
                <p>FENNSTOR RETAIL</p>
                <div className="preview-name">{selectedProductForLabel.name}</div>
                {/* Barcode visual is handled by CSS ::after */}
                <div className="preview-price">{selectedProductForLabel.price} DA</div>
              </div>
              <div className="copies-input-wrapper">
                <label>{t.numCopies}</label>
                <div className="copies-stepper">
                  <button onClick={() => setLabelCopies(Math.max(1, labelCopies - 1))}>-</button>
                  <input
                    type="number"
                    value={labelCopies}
                    onChange={(e) => setLabelCopies(Math.max(1, parseInt(e.target.value) || 1))}
                  />
                  <button onClick={() => setLabelCopies(labelCopies + 1)}>+</button>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="cancel-btn" onClick={() => setSelectedProductForLabel(null)}>{t.cancel}</button>
              <button className="print-confirm-btn" onClick={printBarcodeLabel}>
                <FiPrinter /> {t.print} {labelCopies} {labelCopies > 1 ? t.printLabels : t.printLabels.slice(0, -1)}
              </button>
            </div>
          </div>
        </div>
      )}

      {showKeyboard && (
        <VirtualKeyboard
          onKeyPress={handleKeyboardPress}
          onClose={() => setShowKeyboard(false)}
        />
      )}
    </div>
  );
}
