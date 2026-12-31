import React, { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    QrCode,
    Download,
    Trash2,
    Loader2,
    AlertCircle,
    CheckCircle2,
    Sparkles,
    Link2,
    Phone,
    Type,
    Wand2,
} from "lucide-react";
import QRCode from "qrcode";

/* ------------------------------------------------------------------ */
/*  QR CODE GENERATOR                                                  */
/* ------------------------------------------------------------------ */

export default function QRCodeGenerator() {
    const [text, setText] = useState("");
    const [qrDataUrl, setQrDataUrl] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [validationMsg, setValidationMsg] = useState("");
    const [successMsg, setSuccessMsg] = useState("");
    const [size, setSize] = useState(320);
    const [fgColor, setFgColor] = useState("#20213A");
    const [bgColor, setBgColor] = useState("#FFFFFF");

    const canvasRef = useRef(null);

    const clearMessages = () => {
        setError("");
        setValidationMsg("");
        setSuccessMsg("");
    };

    const handleGenerate = useCallback(async () => {
        clearMessages();

        const trimmed = text.trim();

        if (!trimmed) {
            setValidationMsg(
                "Please enter some text, a URL, or a phone number to generate a QR code."
            );
            return;
        }

        setIsLoading(true);

        try {
            const canvas = canvasRef.current;

            if (!canvas) {
                throw new Error("Canvas not available");
            }

            await QRCode.toCanvas(canvas, trimmed, {
                width: size,
                margin: 2,
                color: {
                    dark: fgColor,
                    light: bgColor,
                },
                errorCorrectionLevel: "M",
            });

            const dataUrl = canvas.toDataURL("image/png");
            setQrDataUrl(dataUrl);
            setSuccessMsg("QR code generated successfully!");
        } catch (err) {
            console.error("QR generation error:", err);
            setError(
                err?.message
                    ? `Failed to generate QR code: ${err.message}`
                    : "Failed to generate QR code. Please try again."
            );
            setQrDataUrl("");
        } finally {
            setIsLoading(false);
        }
    }, [text, size, fgColor, bgColor]);

    const handleDownload = useCallback(() => {
        if (!qrDataUrl) {
            setValidationMsg("Generate a QR code first before downloading.");
            return;
        }

        const link = document.createElement("a");
        link.href = qrDataUrl;
        link.download = `nexora-qr-${Date.now()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }, [qrDataUrl]);

    const handleClear = useCallback(() => {
        setText("");
        setQrDataUrl("");
        clearMessages();

        const canvas = canvasRef.current;
        if (canvas) {
            const ctx = canvas.getContext("2d");
            if (ctx) {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
            }
        }
    }, []);

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            handleGenerate();
        }
    };

    /* Quick-fill examples */
    const examples = [
        { label: "URL", icon: Link2, value: "https://nexora.app" },
        { label: "Phone", icon: Phone, value: "tel:+1234567890" },
        { label: "Text", icon: Type, value: "Hello from NEXORA!" },
    ];

    return (
        <div className="w-full">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="text-center mb-8 lg:mb-12"
            >
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#7657F6]/8 border border-[#7657F6]/15 mb-4">
                    <Sparkles className="w-3.5 h-3.5 text-[#7657F6]" />
                    <span className="text-xs font-semibold text-[#7657F6] uppercase tracking-wider">
                        QR Code Generator
                    </span>
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#20213A] mb-3">
                    Create{" "}
                    <span className="bg-gradient-to-r from-[#7657F6] to-[#A78BFA] bg-clip-text text-transparent">
                        custom QR codes
                    </span>{" "}
                    instantly
                </h1>
                <p className="text-base sm:text-lg text-[#20213A]/55 max-w-2xl mx-auto">
                    Enter any text, URL, or phone number and generate a high-quality QR
                    code. Download as PNG with one click.
                </p>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                {/* LEFT: Input panel */}
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                    className="bg-white rounded-2xl p-5 sm:p-6 lg:p-8 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]"
                >
                    {/* Input label */}
                    <label
                        htmlFor="qr-input"
                        className="block text-sm font-bold text-[#20213A] mb-2"
                    >
                        Enter content
                    </label>
                    <p className="text-xs text-[#20213A]/50 mb-3">
                        Text, URL, phone number, email, or any other content
                    </p>

                    {/* Textarea */}
                    <div className="relative group">
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-[#7657F6]/20 via-[#A78BFA]/20 to-[#55C7E8]/20 rounded-xl blur opacity-0 group-focus-within:opacity-100 transition-opacity duration-300" />
                        <textarea
                            id="qr-input"
                            value={text}
                            onChange={(e) => {
                                setText(e.target.value);
                                if (validationMsg) setValidationMsg("");
                            }}
                            onKeyDown={handleKeyDown}
                            placeholder="https://example.com or any text..."
                            rows={4}
                            className="relative w-full resize-none rounded-xl border border-[#7657F6]/15 bg-[#F8F7FF] px-4 py-3 text-sm text-[#20213A] placeholder:text-[#20213A]/35 outline-none focus:border-[#7657F6]/40 focus:bg-white transition-colors"
                        />
                    </div>

                    {/* Character count */}
                    <div className="mt-1.5 flex items-center justify-between text-xs text-[#20213A]/40">
                        <span>{text.length} characters</span>
                        <span className="hidden sm:inline">
                            ⌘/Ctrl + Enter to generate
                        </span>
                    </div>

                    {/* Quick examples */}
                    <div className="mt-4">
                        <p className="text-xs font-semibold text-[#20213A]/50 mb-2">
                            Quick examples:
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {examples.map((ex) => {
                                const Icon = ex.icon;
                                return (
                                    <motion.button
                                        key={ex.label}
                                        whileHover={{ y: -2 }}
                                        whileTap={{ scale: 0.97 }}
                                        type="button"
                                        onClick={() => {
                                            setText(ex.value);
                                            clearMessages();
                                        }}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F8F7FF] hover:bg-[#7657F6]/10 text-[#7657F6] text-xs font-semibold border border-[#7657F6]/10 transition-colors"
                                    >
                                        <Icon className="w-3.5 h-3.5" />
                                        {ex.label}
                                    </motion.button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Customization */}
                    <div className="mt-5 pt-5 border-t border-[#7657F6]/8">
                        <p className="text-xs font-semibold text-[#20213A]/50 mb-3 uppercase tracking-wider">
                            Customization
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            {/* Size */}
                            <div>
                                <label
                                    htmlFor="qr-size"
                                    className="block text-xs font-medium text-[#20213A]/60 mb-1.5"
                                >
                                    Size (px)
                                </label>
                                <select
                                    id="qr-size"
                                    value={size}
                                    onChange={(e) => setSize(Number(e.target.value))}
                                    className="w-full rounded-lg border border-[#7657F6]/15 bg-[#F8F7FF] px-3 py-2 text-sm text-[#20213A] outline-none focus:border-[#7657F6]/40 focus:bg-white transition-colors"
                                >
                                    <option value={200}>200</option>
                                    <option value={280}>280</option>
                                    <option value={320}>320</option>
                                    <option value={400}>400</option>
                                    <option value={512}>512</option>
                                </select>
                            </div>

                            {/* Foreground color */}
                            <div>
                                <label
                                    htmlFor="qr-fg"
                                    className="block text-xs font-medium text-[#20213A]/60 mb-1.5"
                                >
                                    Foreground
                                </label>
                                <div className="flex items-center gap-2 rounded-lg border border-[#7657F6]/15 bg-[#F8F7FF] px-2 py-1.5">
                                    <input
                                        id="qr-fg"
                                        type="color"
                                        value={fgColor}
                                        onChange={(e) => setFgColor(e.target.value)}
                                        className="w-7 h-7 rounded-md border-0 bg-transparent cursor-pointer p-0"
                                        aria-label="Foreground color"
                                    />
                                    <span className="text-xs font-mono text-[#20213A]/60 truncate">
                                        {fgColor.toUpperCase()}
                                    </span>
                                </div>
                            </div>

                            {/* Background color */}
                            <div>
                                <label
                                    htmlFor="qr-bg"
                                    className="block text-xs font-medium text-[#20213A]/60 mb-1.5"
                                >
                                    Background
                                </label>
                                <div className="flex items-center gap-2 rounded-lg border border-[#7657F6]/15 bg-[#F8F7FF] px-2 py-1.5">
                                    <input
                                        id="qr-bg"
                                        type="color"
                                        value={bgColor}
                                        onChange={(e) => setBgColor(e.target.value)}
                                        className="w-7 h-7 rounded-md border-0 bg-transparent cursor-pointer p-0"
                                        aria-label="Background color"
                                    />
                                    <span className="text-xs font-mono text-[#20213A]/60 truncate">
                                        {bgColor.toUpperCase()}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Validation / Error / Success messages */}
                    <AnimatePresence mode="wait">
                        {validationMsg && (
                            <motion.div
                                key="validation"
                                initial={{ opacity: 0, y: -8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                className="mt-4 flex items-start gap-2 px-3 py-2.5 rounded-xl bg-amber-50 border border-amber-200"
                            >
                                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                                <p className="text-xs sm:text-sm text-amber-800 font-medium">
                                    {validationMsg}
                                </p>
                            </motion.div>
                        )}

                        {error && (
                            <motion.div
                                key="error"
                                initial={{ opacity: 0, y: -8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                className="mt-4 flex items-start gap-2 px-3 py-2.5 rounded-xl bg-red-50 border border-red-200"
                            >
                                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                                <p className="text-xs sm:text-sm text-red-800 font-medium">
                                    {error}
                                </p>
                            </motion.div>
                        )}

                        {successMsg && (
                            <motion.div
                                key="success"
                                initial={{ opacity: 0, y: -8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                className="mt-4 flex items-start gap-2 px-3 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200"
                            >
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                <p className="text-xs sm:text-sm text-emerald-800 font-medium">
                                    {successMsg}
                                </p>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Action buttons */}
                    <div className="mt-6 flex flex-col sm:flex-row gap-3">
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleGenerate}
                            disabled={isLoading}
                            className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#7657F6] to-[#A78BFA] text-white text-sm font-semibold shadow-lg shadow-[#7657F6]/30 hover:shadow-[#7657F6]/50 transition-shadow disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Generating...
                                </>
                            ) : (
                                <>
                                    <Wand2 className="w-4 h-4" />
                                    Generate QR Code
                                </>
                            )}
                        </motion.button>

                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleClear}
                            disabled={isLoading}
                            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-[#20213A] text-sm font-semibold border border-[#7657F6]/15 hover:border-[#7657F6]/30 hover:bg-[#F8F7FF] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            <Trash2 className="w-4 h-4" />
                            Clear
                        </motion.button>
                    </div>
                </motion.div>

                {/* RIGHT: Preview panel */}
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="bg-white rounded-2xl p-5 sm:p-6 lg:p-8 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)] flex flex-col"
                >
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-sm font-bold text-[#20213A]">Preview</h2>
                        {qrDataUrl && (
                            <span className="text-xs font-medium text-emerald-600 inline-flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Ready
                            </span>
                        )}
                    </div>

                    {/* Preview area */}
                    <div className="flex-1 flex items-center justify-center rounded-xl bg-[#F8F7FF] border border-dashed border-[#7657F6]/15 p-4 sm:p-6 min-h-[280px] sm:min-h-[340px]">
                        <AnimatePresence mode="wait">
                            {isLoading ? (
                                <motion.div
                                    key="loading"
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className="flex flex-col items-center gap-3 text-center"
                                >
                                    <div className="w-14 h-14 rounded-2xl bg-[#7657F6]/10 flex items-center justify-center">
                                        <Loader2 className="w-7 h-7 text-[#7657F6] animate-spin" />
                                    </div>
                                    <p className="text-sm font-medium text-[#20213A]/60">
                                        Generating your QR code...
                                    </p>
                                </motion.div>
                            ) : qrDataUrl ? (
                                <motion.div
                                    key="qr"
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                                    className="flex flex-col items-center"
                                >
                                    <div className="rounded-2xl bg-white p-3 shadow-[0_8px_32px_-12px_rgba(118,87,246,0.25)] border border-[#7657F6]/10">
                                        <img
                                            src={qrDataUrl}
                                            alt="Generated QR code"
                                            className="rounded-lg block max-w-full h-auto"
                                            style={{ width: Math.min(size, 320), height: "auto" }}
                                        />
                                    </div>
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="empty"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="flex flex-col items-center gap-3 text-center px-4"
                                >
                                    <div className="w-14 h-14 rounded-2xl bg-[#7657F6]/8 flex items-center justify-center">
                                        <QrCode className="w-7 h-7 text-[#7657F6]/60" />
                                    </div>
                                    <p className="text-sm font-medium text-[#20213A]/50 max-w-[220px]">
                                        Your QR code will appear here
                                    </p>
                                    <p className="text-xs text-[#20213A]/35 max-w-[220px]">
                                        Enter content on the left and click Generate
                                    </p>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Hidden canvas for generation */}
                    <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

                    {/* Download button */}
                    <motion.button
                        whileHover={{ scale: qrDataUrl ? 1.02 : 1 }}
                        whileTap={{ scale: qrDataUrl ? 0.98 : 1 }}
                        onClick={handleDownload}
                        disabled={!qrDataUrl || isLoading}
                        className="mt-4 w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white text-[#7657F6] text-sm font-semibold border-2 border-[#7657F6]/20 hover:border-[#7657F6]/40 hover:bg-[#7657F6]/5 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        <Download className="w-4 h-4" />
                        Download QR Code (PNG)
                    </motion.button>

                    {/* Info */}
                    <p className="mt-3 text-center text-[11px] text-[#20213A]/40">
                        Generated locally in your browser · No data is uploaded
                    </p>
                </motion.div>
            </div>
        </div>
    );
}