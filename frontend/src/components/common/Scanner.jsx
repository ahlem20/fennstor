import React, { useEffect } from "react";
import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode";

const Scanner = ({ onDecode, onError }) => {
    const [status, setStatus] = React.useState("Initializing...");
    const scannerRef = React.useRef(null);
    const lastScannedCode = React.useRef("");
    const lastScannedTime = React.useRef(0);
    const [scannerId] = React.useState(`scanner-${Math.random().toString(36).substr(2, 9)}`);

    useEffect(() => {
        let isMounted = true;
        let html5QrCode = null;

        const formatsToSupport = [
            Html5QrcodeSupportedFormats.QR_CODE,
            Html5QrcodeSupportedFormats.EAN_13,
            Html5QrcodeSupportedFormats.EAN_8,
            Html5QrcodeSupportedFormats.CODE_128,
            Html5QrcodeSupportedFormats.CODE_39,
            Html5QrcodeSupportedFormats.UPC_A,
            Html5QrcodeSupportedFormats.UPC_E,
            Html5QrcodeSupportedFormats.ITF,
        ];

        const config = {
            fps: 30,
            qrbox: (viewfinderWidth, viewfinderHeight) => {
                const width = Math.floor(viewfinderWidth * 0.85);
                const height = Math.floor(viewfinderHeight * 0.45);
                return { width, height };
            },
            aspectRatio: 1.0,
            formatsToSupport: formatsToSupport,
            experimentalFeatures: {
                useBarCodeDetectorIfSupported: true,
            },
        };

        const startScanner = async () => {
            const element = document.getElementById(scannerId);
            if (!element) {
                if (isMounted) setTimeout(startScanner, 200);
                return;
            }

            try {
                html5QrCode = new Html5Qrcode(scannerId);
                scannerRef.current = html5QrCode;

                setStatus("Requesting camera...");

                await html5QrCode.start(
                    { facingMode: "environment" },
                    config,
                    (decodedText) => {
                        if (!isMounted || !onDecode) return;

                        const now = Date.now();
                        if (decodedText === lastScannedCode.current && (now - lastScannedTime.current) < 1500) {
                            return;
                        }

                        lastScannedCode.current = decodedText;
                        lastScannedTime.current = now;

                        if (element) {
                            element.style.borderColor = "#10b981";
                            setTimeout(() => {
                                if (element) element.style.borderColor = "transparent";
                            }, 300);
                        }

                        onDecode(decodedText);
                    },
                    () => { }
                );

                if (isMounted) setStatus("Scanning...");
            } catch (err) {
                if (isMounted) {
                    console.error("Scanner Error:", err);
                    setStatus(`Error: ${err.message || "Failed to start camera"}`);
                    if (onError) onError(err);
                }
            }
        };

        const timer = setTimeout(startScanner, 500);

        return () => {
            isMounted = false;
            clearTimeout(timer);
            if (html5QrCode && html5QrCode.isScanning) {
                html5QrCode.stop().catch(e => console.warn("Stop Error:", e));
            }
        };
    }, [onDecode, onError, scannerId]);

    return (
        <div style={{ position: "relative", width: "100%", height: "100%", border: "4px solid transparent", borderRadius: "16px", transition: "border-color 0.2s" }}>
            <div
                id={scannerId}
                style={{
                    width: "100%",
                    height: "100%",
                    backgroundColor: "#000",
                    borderRadius: "12px",
                    overflow: "hidden",
                }}
            />
            {status === "Scanning..." ? (
                <>
                    <div className="scan-overlay" style={{
                        position: "absolute",
                        top: "27.5%",
                        left: "7.5%",
                        width: "85%",
                        height: "45%",
                        border: "2px solid rgba(59, 130, 246, 0.6)",
                        borderRadius: "8px",
                        zIndex: 4,
                        pointerEvents: "none"
                    }} />
                    <div className="scanning-line" style={{
                        position: "absolute",
                        top: "27.5%",
                        left: "10%",
                        width: "80%",
                        height: "2px",
                        background: "#ef4444",
                        boxShadow: "0 0 15px 3px rgba(239, 68, 68, 0.8)",
                        zIndex: 5,
                        pointerEvents: "none",
                        animation: "scanAnim 2.5s infinite ease-in-out"
                    }} />
                </>
            ) : (
                <div style={{
                    position: "absolute",
                    top: 0, left: 0, right: 0, bottom: 0,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    backgroundColor: "rgba(15, 23, 42, 0.95)",
                    color: "#fff", zIndex: 10, borderRadius: "12px",
                    textAlign: "center", padding: "2rem"
                }}>
                    <div>
                        <div className="scanner-spinner"></div>
                        <p style={{ marginTop: "1rem", fontWeight: "600", fontSize: "0.95rem" }}>{status}</p>
                    </div>
                </div>
            )}
            <style>{`
        @keyframes scanAnim {
          0% { top: 27.5%; opacity: 0.2; }
          50% { top: 72.5%; opacity: 1; }
          100% { top: 27.5%; opacity: 0.2; }
        }
        .scanner-spinner {
          width: 36px;
          height: 36px;
          border: 3px solid rgba(255,255,255,0.1);
          border-radius: 50%;
          border-top-color: #3b82f6;
          animation: spin 0.8s linear infinite;
          margin: 0 auto;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        div[id^="scanner-"] video {
          object-fit: cover !important;
          width: 100% !important;
          height: 100% !important;
        }
      `}</style>
        </div>
    );
};

export default Scanner;
