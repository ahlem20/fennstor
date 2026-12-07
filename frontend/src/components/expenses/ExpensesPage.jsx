import { API_BASE_URL } from "../../utils/api";
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiPlus, FiTrash2, FiDollarSign, FiCalendar, FiTag } from 'react-icons/fi';
import './ExpensesPage.css';

const translations = {
    en: {
        title: "Expenses Tracker",
        subtitle: "Manage operating costs",
        totalExpenses: "Total Expenses",
        topCategory: "Top Category",
        allCategories: "All Categories",
        addExpense: "Add Expense",
        date: "Date",
        expenseTitle: "Title",
        category: "Category",
        amount: "Amount",
        description: "Description",
        actions: "Actions",
        noExpenses: "No expenses found",
        addNewExpense: "Add New Expense",
        placeholderTitle: "e.g. Monthly Rent",
        placeholderAmount: "0.00",
        optional: "(Optional)",
        cancel: "Cancel",
        save: "Save Expense",
        confirmDelete: "Are you sure you want to delete this expense?",
        failedCreate: "Failed to create expense",
        categories: {
            Rent: "Rent",
            Salaries: "Salaries",
            Electricity: "Electricity",
            Maintenance: "Maintenance",
            Inventory: "Inventory",
            Marketing: "Marketing",
            Other: "Other"
        }
    },
    ar: {
        title: "متتبع النفقات",
        subtitle: "إدارة تكاليف التشغيل",
        totalExpenses: "إجمالي النفقات",
        topCategory: "أعلى فئة",
        allCategories: "جميع الفئات",
        addExpense: "إضافة مصروف",
        date: "التاريخ",
        expenseTitle: "العنوان",
        category: "الفئة",
        amount: "المبلغ",
        description: "الوصف",
        actions: "إجراءات",
        noExpenses: "لم يتم العثور على نفقات",
        addNewExpense: "إضافة مصروف جديد",
        placeholderTitle: "مثال: الإيجار الشهري",
        placeholderAmount: "0.00",
        optional: "(اختياري)",
        cancel: "إلغاء",
        save: "حفظ المصروف",
        confirmDelete: "هل أنت متأكد أنك تريد حذف هذا المصروف؟",
        failedCreate: "فشل إنشاء المصروف",
        categories: {
            Rent: "إيجار",
            Salaries: "رواتب",
            Electricity: "كهرباء",
            Maintenance: "صيانة",
            Inventory: "مخزون",
            Marketing: "تسويق",
            Other: "أخرى"
        }
    },
    fr: {
        title: "Suivi des Dépenses",
        subtitle: "Gérer les coûts d'exploitation",
        totalExpenses: "Total Dépenses",
        topCategory: "Top Catégorie",
        allCategories: "Toutes Catégories",
        addExpense: "Ajouter Dépense",
        date: "Date",
        expenseTitle: "Titre",
        category: "Catégorie",
        amount: "Montant",
        description: "Description",
        actions: "Actions",
        noExpenses: "Aucune dépense trouvée",
        addNewExpense: "Ajouter Nouvelle Dépense",
        placeholderTitle: "ex: Loyer Mensuel",
        placeholderAmount: "0.00",
        optional: "(Optionnel)",
        cancel: "Annuler",
        save: "Enregistrer",
        confirmDelete: "Êtes-vous sûr de vouloir supprimer cette dépense ?",
        failedCreate: "Échec de la création de la dépense",
        categories: {
            Rent: "Loyer",
            Salaries: "Salaires",
            Electricity: "Électricité",
            Maintenance: "Maintenance",
            Inventory: "Inventaire",
            Marketing: "Marketing",
            Other: "Autre"
        }
    }
};

const ExpensesPage = () => {
    const navigate = useNavigate();
    const [expenses, setExpenses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        amount: '',
        category: 'Maintenance',
        description: '',
        date: new Date().toISOString().split('T')[0]
    });

    const [lang, setLang] = useState(localStorage.getItem("lang") || "en");
    const t = translations[lang];

    // Filters
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [monthFilter, setMonthFilter] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM

    const categoriesList = ['Rent', 'Salaries', 'Electricity', 'Maintenance', 'Inventory', 'Marketing', 'Other'];

    useEffect(() => {
        fetchExpenses();
    }, []);

    const fetchExpenses = async () => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const res = await fetch(`${API_BASE_URL}/expenses?storeId=${user.storeId}`, {
                headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
            });
            if (res.ok) {
                const data = await res.json();
                setExpenses(data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const res = await fetch(`${API_BASE_URL}/expenses`, {
                method: 'POST',
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${localStorage.getItem("token")}`
                },
                body: JSON.stringify({ ...formData, storeId: user.storeId })
            });

            if (res.ok) {
                setShowModal(false);
                setFormData({ title: '', amount: '', category: 'Maintenance', description: '', date: new Date().toISOString().split('T')[0] });
                fetchExpenses();
            } else {
                alert(t.failedCreate);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm(t.confirmDelete)) return;
        try {
            const res = await fetch(`${API_BASE_URL}/expenses/${id}`, {
                method: 'DELETE',
                headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
            });
            if (res.ok) {
                setExpenses(expenses.filter(e => e._id !== id));
            }
        } catch (err) {
            console.error(err);
        }
    };

    // Filter Logic
    const filteredExpenses = expenses.filter(e => {
        const matchesCategory = categoryFilter === 'all' || e.category === categoryFilter;
        const matchesMonth = e.date.startsWith(monthFilter);
        return matchesCategory && matchesMonth;
    });

    const totalStats = filteredExpenses.reduce((acc, curr) => acc + curr.amount, 0);

    return (
        <div className={`expenses-page ${lang === 'ar' ? 'rtl' : ''}`}>
            <header className="expenses-header">
                <div className="header-left">
                    <button className="back-btn" onClick={() => navigate('/')}>
                        <FiArrowLeft />
                    </button>
                    <div>
                        <h1>{t.title}</h1>
                        <p>{t.subtitle}</p>
                    </div>
                </div>
            </header>

            <div className="expenses-stats">
                <div className="stat-card">
                    <div className="stat-icon"><FiDollarSign /></div>
                    <span className="stat-title">{t.totalExpenses} ({monthFilter})</span>
                    <span className="stat-value">${totalStats.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="stat-card">
                    <div className="stat-icon"><FiTag /></div>
                    <span className="stat-title">{t.topCategory}</span>
                    <span className="stat-value">
                        {(() => {
                            const topCat = Object.entries(filteredExpenses.reduce((acc, e) => {
                                acc[e.category] = (acc[e.category] || 0) + e.amount;
                                return acc;
                            }, {})).sort((a, b) => b[1] - a[1])[0]?.[0];
                            return topCat ? (t.categories[topCat] || topCat) : '-';
                        })()}
                    </span>
                </div>
            </div>

            <div className="expenses-controls">
                <select
                    className="category-select"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                >
                    <option value="all">{t.allCategories}</option>
                    {categoriesList.map(c => <option key={c} value={c}>{t.categories[c] || c}</option>)}
                </select>

                <input
                    type="month"
                    className="date-input"
                    value={monthFilter}
                    onChange={(e) => setMonthFilter(e.target.value)}
                />

                <button className="add-btn" onClick={() => setShowModal(true)}>
                    <FiPlus /> {t.addExpense}
                </button>
            </div>

            <div className="expenses-table-container">
                <table className="expenses-table">
                    <thead>
                        <tr>
                            <th>{t.date}</th>
                            <th>{t.expenseTitle}</th>
                            <th>{t.category}</th>
                            <th>{t.amount}</th>
                            <th>{t.description}</th>
                            <th>{t.actions}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredExpenses.length === 0 ? (
                            <tr>
                                <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>{t.noExpenses}</td>
                            </tr>
                        ) : (
                            filteredExpenses.map(expense => (
                                <tr key={expense._id}>
                                    <td>{new Date(expense.date).toLocaleDateString(lang === 'ar' ? 'ar-EG' : lang === 'fr' ? 'fr-FR' : 'en-US')}</td>
                                    <td>{expense.title}</td>
                                    <td>
                                        <span className="badge category-badge">{t.categories[expense.category] || expense.category}</span>
                                    </td>
                                    <td style={{ fontWeight: 'bold', color: '#ef4444' }}>
                                        -${expense.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </td>
                                    <td>{expense.description}</td>
                                    <td>
                                        <button className="delete-btn" onClick={() => handleDelete(expense._id)}>
                                            <FiTrash2 />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h2>{t.addNewExpense}</h2>
                            <button className="close-btn" onClick={() => setShowModal(false)}>&times;</button>
                        </div>
                        <form onSubmit={handleCreate}>
                            <div className="form-group">
                                <label>{t.expenseTitle}</label>
                                <input
                                    required
                                    type="text"
                                    value={formData.title}
                                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                                    placeholder={t.placeholderTitle}
                                />
                            </div>
                            <div className="form-group">
                                <label>{t.amount} ($)</label>
                                <input
                                    required
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={formData.amount}
                                    onChange={e => setFormData({ ...formData, amount: e.target.value })}
                                    placeholder={t.placeholderAmount}
                                />
                            </div>
                            <div className="form-group">
                                <label>{t.category}</label>
                                <select
                                    value={formData.category}
                                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                                >
                                    {categoriesList.map(c => <option key={c} value={c}>{t.categories[c] || c}</option>)}
                                </select>
                            </div>
                            <div className="form-group">
                                <label>{t.date}</label>
                                <input
                                    type="date"
                                    required
                                    value={formData.date}
                                    onChange={e => setFormData({ ...formData, date: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>{t.description} {t.optional}</label>
                                <textarea
                                    rows="3"
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="cancel-btn" onClick={() => setShowModal(false)}>{t.cancel}</button>
                                <button type="submit" className="save-btn">{t.save}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ExpensesPage;
