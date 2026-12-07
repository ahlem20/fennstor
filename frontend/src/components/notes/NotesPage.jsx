import { API_BASE_URL } from "../../utils/api";
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiSend, FiTrash2, FiMessageSquare } from 'react-icons/fi';
import VirtualKeyboard from '../sells/VirtualKeyboard';
import './NotesPage.css';

const NotesPage = () => {
    const navigate = useNavigate();
    const [notes, setNotes] = useState([]);
    const [newNote, setNewNote] = useState("");
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [lang, setLang] = useState(localStorage.getItem('lang') || 'en');
    const [isKbEnabled, setIsKbEnabled] = useState(false);
    const [showKeyboard, setShowKeyboard] = useState(false);

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        } else {
            navigate("/login");
        }

        const checkKeyboard = () => {
            const kb = localStorage.getItem("kbEnabled") !== "false";
            setIsKbEnabled(kb);
        };
        window.addEventListener('keyboardToggle', checkKeyboard);
        checkKeyboard();
        return () => window.removeEventListener('keyboardToggle', checkKeyboard);
    }, [navigate]);

    const fetchNotes = async () => {
        if (!user) return;
        try {
            const res = await fetch(`${API_BASE_URL}/notes?storeId=${user.storeId}`, {
                headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
            });
            if (res.ok) {
                const data = await res.json();
                setNotes(data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user) {
            fetchNotes();
        }
    }, [user]);

    const handleAddNote = async () => {
        if (!newNote.trim()) return;

        try {
            const res = await fetch(`${API_BASE_URL}/notes`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${localStorage.getItem("token")}`
                },
                body: JSON.stringify({
                    storeId: user.storeId,
                    content: newNote,
                    authorName: user.username || user.name,
                    authorRole: user.role
                })
            });

            if (res.ok) {
                setNewNote("");
                fetchNotes(); // Refresh list
            }
        } catch (err) {
            alert("Failed to add note");
        }
    };

    const handleDeleteNote = async (id) => {
        if (!window.confirm("Delete this note?")) return;
        try {
            await fetch(`${API_BASE_URL}/notes/${id}`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
            });
            setNotes(notes.filter(n => n._id !== id));
        } catch (err) {
            console.error(err);
        }
    };

    const handleKeyboardPress = (key) => {
        let newVal = newNote;
        const k = String(key).toUpperCase();
        if (k === "BACKSPACE") {
            newVal = newNote.slice(0, -1);
        } else if (k === "SPACE") {
            newVal = newNote + " ";
        } else if (k === "CLEAR") {
            newVal = "";
        } else if (k === "ENTER") {
            handleAddNote();
            return;
        } else if (key.length === 1) {
            newVal = newNote + key;
        }
        setNewNote(newVal);
    };

    const formatDate = (isoString) => {
        return new Date(isoString).toLocaleString();
    };

    return (
        <div className={`notes-container ${lang === 'ar' ? 'rtl' : ''}`}>
            <div className="notes-header">
                <div className="header-left">
                    <div onClick={() => navigate("/")} className="back-btn-wrapper">
                        <FiArrowLeft size={24} />
                    </div>
                    <h1 className="notes-title">
                        {lang === 'ar' ? 'الملاحظات' : lang === 'fr' ? 'Notes' : 'Store Notes'}
                    </h1>
                </div>
            </div>

            <div className="note-input-section">
                <textarea
                    className="note-textarea"
                    placeholder={lang === 'ar' ? 'أكتب ملاحظة...' : "Write a note..."}
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    onFocus={() => { if (isKbEnabled) setShowKeyboard(true); }}
                    readOnly={isKbEnabled}
                />
                <div className="note-actions">
                    <button className="post-note-btn" onClick={handleAddNote}>
                        <FiSend /> {lang === 'ar' ? 'نشر' : 'Post Note'}
                    </button>
                </div>
            </div>

            <div className="notes-grid">
                {loading ? (
                    <p>Loading...</p>
                ) : notes.length === 0 ? (
                    <div className="empty-notes">
                        <FiMessageSquare className="empty-icon" />
                        <p>{lang === 'ar' ? 'لا توجد ملاحظات بعد' : 'No notes yet'}</p>
                    </div>
                ) : (
                    notes.map(note => (
                        <div key={note._id} className={`note-card ${note.authorRole === 'admin' ? 'admin-note' : 'user-note'}`}>
                            <div className="note-header">
                                <div className="author-info">
                                    <span className="author-name">{note.authorName}</span>
                                    <span className={`author-role ${note.authorRole === 'admin' ? 'admin-role' : 'user-role'}`}>
                                        {note.authorRole}
                                    </span>
                                </div>
                                <span className="note-date">{formatDate(note.createdAt)}</span>
                            </div>
                            <div className="note-content">
                                {note.content}
                            </div>
                            {/* Allow deletion if user is admin OR author */}
                            {(user?.role === 'admin' || user?.username === note.authorName) && (
                                <button className="delete-note-btn" onClick={() => handleDeleteNote(note._id)}>
                                    <FiTrash2 />
                                </button>
                            )}
                        </div>
                    ))
                )}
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

export default NotesPage;
