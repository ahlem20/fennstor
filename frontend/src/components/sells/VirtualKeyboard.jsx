import React, { useState } from 'react';
import { FiCornerDownLeft, FiDelete, FiGlobe, FiX, FiArrowUp } from 'react-icons/fi';
import './VirtualKeyboard.css';

const VirtualKeyboard = ({ onKeyPress, onClose }) => {
    const [layout, setLayout] = useState('en'); // 'en', 'ar', 'symbols'
    const [isShift, setIsShift] = useState(false);
    const [isCaps, setIsCaps] = useState(false);

    const layouts = {
        en: [
            ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
            ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
            ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
            ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/'],
        ],
        ar: [
            ['١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩', '٠'],
            ['ض', 'ص', 'ث', 'ق', 'ف', 'غ', 'ع', 'ه', 'خ', 'ح', 'ج', 'د'],
            ['ش', 'س', 'ي', 'ب', 'ل', 'ا', 'ت', 'ن', 'م', 'ك', 'ط', 'ذ'],
            ['ئ', 'ء', 'ؤ', 'ر', 'لا', 'ى', 'ة', 'و', 'ز', 'ظ'],
        ],
        symbols: [
            ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
            ['@', '#', '$', '_', '&', '-', '+', '(', ')', '/'],
            ['*', '\"', '\'', ':', ';', '!', '?', '\\', '|'],
            ['~', '`', '=', '<', '>', '{', '}', '[', ']'],
        ]
    };

    const handleKeyClick = (key) => {
        if (layout === 'en') {
            const shouldUpper = isShift || isCaps;
            onKeyPress(shouldUpper ? key.toUpperCase() : key);
            if (isShift) setIsShift(false);
        } else {
            onKeyPress(key);
        }
    };

    const handleLayoutToggle = () => {
        if (layout === 'en') setLayout('ar');
        else if (layout === 'ar') setLayout('symbols');
        else setLayout('en');
    };

    return (
        <div className="virtual-keyboard-overlay" onClick={onClose}>
            <div className="virtual-keyboard-container" onClick={(e) => e.stopPropagation()}>
                <div className="keyboard-glass-header">
                    <div className="kb-info">
                        <div className="kb-indicator">
                            {layout === 'en' ? 'English' : layout === 'ar' ? 'العربية' : 'Symbols'}
                        </div>
                    </div>
                    <button className="kb-close-btn" onClick={onClose}>
                        <FiX />
                    </button>
                </div>

                <div className={`keyboard-grid layout-${layout}`}>
                    {layouts[layout].map((row, rowIndex) => (
                        <div key={rowIndex} className="kb-row">
                            {rowIndex === 2 && layout === 'en' && <div className="kb-spacer-left" />}

                            {rowIndex === 3 && layout === 'en' && (
                                <button
                                    className={`kb-key special shift-key ${isShift || isCaps ? 'active' : ''}`}
                                    onClick={() => setIsShift(!isShift)}
                                    onDoubleClick={() => setIsCaps(!isCaps)}
                                >
                                    <FiArrowUp />
                                </button>
                            )}

                            {row.map((key) => (
                                <button
                                    key={key}
                                    className="kb-key"
                                    onClick={() => handleKeyClick(key)}
                                >
                                    {layout === 'en' && (isShift || isCaps) ? key.toUpperCase() : key}
                                </button>
                            ))}

                            {rowIndex === 3 && layout === 'en' && (
                                <button className="kb-key special backspace-key" onClick={() => onKeyPress('BACKSPACE')}>
                                    <FiDelete />
                                </button>
                            )}

                            {layout === 'ar' && rowIndex === 3 && (
                                <button className="kb-key special backspace-key" onClick={() => onKeyPress('BACKSPACE')}>
                                    <FiDelete />
                                </button>
                            )}
                        </div>
                    ))}

                    <div className="kb-row kb-bottom-row">
                        <button className="kb-key special lang-key" onClick={handleLayoutToggle}>
                            <FiGlobe />
                        </button>

                        <button className="kb-key special sym-key" onClick={() => setLayout(layout === 'symbols' ? 'en' : 'symbols')}>
                            {layout === 'symbols' ? 'ABC' : '?123'}
                        </button>

                        <button className="kb-key space-key" onClick={() => onKeyPress(' ')}>
                            Space
                        </button>

                        <button className="kb-key special enter-key" onClick={() => { onKeyPress('ENTER'); onClose(); }}>
                            <FiCornerDownLeft />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VirtualKeyboard;
