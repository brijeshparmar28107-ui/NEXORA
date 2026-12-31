import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Braces,
    CheckCircle2,
    XCircle,
    Copy,
    Check,
    Trash2,
    FileJson,
    Minimize2,
    Sparkles,
    AlertCircle,
} from "lucide-react";

const SAMPLE_JSON = {
    platform: "NEXORA",
    version: "1.0.0",
    features: ["JSON Formatter", "QR Code Generator", "Color Palette Studio"],
    active: true,
    stats: {
        users: 50000,
        tools: 12,
        uptime: "99.9%",
    },
    tags: ["premium", "free", "privacy-first"],
};

export default function JsonFormatter() {
    const [input, setInput] = useState("");
    const [output, setOutput] = useState("");
    const [status, setStatus] = useState(null); // { type: "success" | "error", message: string }
    const [copied, setCopied] = useState(false);

    /* ---------------- Handlers ---------------- */

    const handleFormat = () => {
        if (!input.trim()) {
            setStatus({ type: "error", message: "Please enter some JSON to format." });
            setOutput("");
            return;
        }
        try {
            const parsed = JSON.parse(input);
            const pretty = JSON.stringify(parsed, null, 2);
            setOutput(pretty);
            setStatus({ type: "success", message: "JSON formatted successfully!" });
        } catch (err) {
            setOutput("");
            setStatus({
                type: "error",
                message: `Invalid JSON: ${err.message}`,
            });
        }
    };

    const handleMinify = () => {
        if (!input.trim()) {
            setStatus({ type: "error", message: "Please enter some JSON to minify." });
            setOutput("");
            return;
        }
        try {
            const parsed = JSON.parse(input);
            const minified = JSON.stringify(parsed);
            setOutput(minified);
            setStatus({ type: "success", message: "JSON minified successfully!" });
        } catch (err) {
            setOutput("");
            setStatus({
                type: "error",
                message: `Invalid JSON: ${err.message}`,
            });
        }
    };

    const handleCopy = async () => {
        const textToCopy = output || input;
        if (!textToCopy) {
            setStatus({ type: "error", message: "Nothing to copy." });
            return;
        }
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(textToCopy);
            } else {
                // Fallback for older browsers
                const ta = document.createElement("textarea");
                ta.value = textToCopy;
                ta.style.position = "fixed";
                ta.style.opacity = "0";
                document.body.appendChild(ta);
                ta.select();
                document.execCommand("copy");
                document.body.removeChild(ta);
            }
            setCopied(true);
            setStatus({ type: "success", message: "Copied to clipboard!" });
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            setStatus({ type: "error", message: "Failed to copy to clipboard." });
        }
    };

    const handleClear = () => {
        setInput("");
        setOutput("");
        setStatus(null);
    };

    const handleSample = () => {
        const sample = JSON.stringify(SAMPLE_JSON, null, 2);
        setInput(sample);
        setOutput("");
        setStatus(null);
    };

    /* ---------------- UI ---------------- */

    return (
        <div className="min-h-screen bg-[#F8F7FF] text-[#20213A] py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="text-center mb-8 sm:mb-10"
                >
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#7657F6]/8 border border-[#7657F6]/15 mb-4">
                        <Sparkles className="w-3.5 h-3.5 text-[#7657F6]" />
                        <span className="text-xs font-semibold text-[#7657F6] uppercase tracking-wider">
                            Developer Tool
                        </span>
                    </div>
                    <div className="flex items-center justify-center gap-3 mb-3">
                        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#7657F6] to-[#A78BFA] flex items-center justify-center shadow-lg shadow-[#7657F6]/30">
                            <Braces className="w-6 h-6 text-white" strokeWidth={2.2} />
                        </div>
                        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">
                            JSON Formatter
                        </h1>
                    </div>
                    <p className="text-sm sm:text-base text-[#20213A]/55 max-w-2xl mx-auto">
                        Format, validate, and minify JSON instantly. Everything runs
                        locally in your browser — your data never leaves your device.
                    </p>
                </motion.div>

                {/* Action toolbar */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-6"
                >
                    <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={handleFormat}
                        className="flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7657F6] to-[#A78BFA] text-white text-sm font-semibold shadow-lg shadow-[#7657F6]/30 hover:shadow-[#7657F6]/50 transition-shadow"
                    >
                        <FileJson className="w-4 h-4" />
                        Format JSON
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={handleMinify}
                        className="flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-white text-[#7657F6] text-sm font-semibold border border-[#7657F6]/20 hover:border-[#7657F6]/40 hover:shadow-md hover:shadow-[#7657F6]/10 transition-all"
                    >
                        <Minimize2 className="w-4 h-4" />
                        Minify JSON
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={handleSample}
                        className="flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-white text-[#20213A]/70 text-sm font-semibold border border-[#7657F6]/10 hover:border-[#7657F6]/30 hover:text-[#7657F6] hover:shadow-md hover:shadow-[#7657F6]/10 transition-all"
                    >
                        <Sparkles className="w-4 h-4" />
                        Sample JSON
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={handleCopy}
                        className="flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-white text-[#20213A]/70 text-sm font-semibold border border-[#7657F6]/10 hover:border-[#7657F6]/30 hover:text-[#7657F6] hover:shadow-md hover:shadow-[#7657F6]/10 transition-all"
                    >
                        {copied ? (
                            <>
                                <Check className="w-4 h-4 text-emerald-500" />
                                Copied!
                            </>
                        ) : (
                            <>
                                <Copy className="w-4 h-4" />
                                Copy Output
                            </>
                        )}
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={handleClear}
                        className="flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-white text-rose-500 text-sm font-semibold border border-rose-200 hover:border-rose-300 hover:bg-rose-50 transition-all"
                    >
                        <Trash2 className="w-4 h-4" />
                        Clear
                    </motion.button>
                </motion.div>

                {/* Status message */}
                <AnimatePresence mode="wait">
                    {status && (
                        <motion.div
                            key={status.message}
                            initial={{ opacity: 0, y: -10, height: 0 }}
                            animate={{ opacity: 1, y: 0, height: "auto" }}
                            exit={{ opacity: 0, y: -10, height: 0 }}
                            transition={{ duration: 0.25 }}
                            className="mb-6 overflow-hidden"
                        >
                            <div
                                className={`flex items-start gap-3 px-4 py-3 rounded-xl border text-sm font-medium ${status.type === "success"
                                        ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                        : "bg-rose-50 border-rose-200 text-rose-700"
                                    }`}
                            >
                                {status.type === "success" ? (
                                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                                ) : (
                                    <XCircle className="w-5 h-5 shrink-0 mt-0.5" />
                                )}
                                <span className="break-words">{status.message}</span>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Editor grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                    {/* Input */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.15 }}
                        className="bg-white rounded-2xl border border-[#7657F6]/10 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)] overflow-hidden flex flex-col"
                    >
                        <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-[#7657F6]/8 bg-[#F8F7FF]/60">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-[#7657F6]" />
                                <span className="text-xs sm:text-sm font-bold text-[#20213A] uppercase tracking-wider">
                                    Input JSON
                                </span>
                            </div>
                            <span className="text-[10px] sm:text-xs font-medium text-[#20213A]/40">
                                {input.length} chars
                            </span>
                        </div>
                        <textarea
                            value={input}
                            onChange={(e) => {
                                setInput(e.target.value);
                                if (status) setStatus(null);
                            }}
                            placeholder='Paste or type your JSON here...\n\nExample:\n{\n  "name": "NEXORA",\n  "version": "1.0.0"\n}'
                            spellCheck={false}
                            className="flex-1 w-full min-h-[280px] sm:min-h-[380px] p-4 sm:p-5 bg-transparent text-sm sm:text-base font-mono text-[#20213A] placeholder:text-[#20213A]/30 outline-none resize-none leading-relaxed"
                            aria-label="JSON input"
                        />
                    </motion.div>

                    {/* Output */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        className="bg-white rounded-2xl border border-[#7657F6]/10 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)] overflow-hidden flex flex-col"
                    >
                        <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-[#7657F6]/8 bg-[#F8F7FF]/60">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-[#55C7E8]" />
                                <span className="text-xs sm:text-sm font-bold text-[#20213A] uppercase tracking-wider">
                                    Formatted Output
                                </span>
                            </div>
                            <span className="text-[10px] sm:text-xs font-medium text-[#20213A]/40">
                                {output.length} chars
                            </span>
                        </div>
                        <div className="flex-1 relative">
                            {output ? (
                                <pre className="w-full h-full min-h-[280px] sm:min-h-[380px] p-4 sm:p-5 bg-transparent text-sm sm:text-base font-mono text-[#20213A] overflow-auto leading-relaxed whitespace-pre-wrap break-words">
                                    {output}
                                </pre>
                            ) : (
                                <div className="w-full h-full min-h-[280px] sm:min-h-[380px] p-4 sm:p-5 flex flex-col items-center justify-center text-center">
                                    <div className="w-14 h-14 rounded-2xl bg-[#7657F6]/8 flex items-center justify-center mb-3">
                                        <AlertCircle className="w-7 h-7 text-[#7657F6]/50" />
                                    </div>
                                    <p className="text-sm font-medium text-[#20213A]/40 mb-1">
                                        No output yet
                                    </p>
                                    <p className="text-xs text-[#20213A]/30 max-w-xs">
                                        Paste JSON in the input area and click{" "}
                                        <span className="font-semibold text-[#7657F6]">
                                            Format JSON
                                        </span>{" "}
                                        to see the result here.
                                    </p>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>

                {/* Footer hint */}
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                    className="mt-6 text-center text-xs text-[#20213A]/40"
                >
                    Tip: Use{" "}
                    <kbd className="px-1.5 py-0.5 rounded bg-white border border-[#7657F6]/15 font-mono text-[10px] font-semibold text-[#7657F6]">
                        Format
                    </kbd>{" "}
                    for pretty-printing with 2-space indentation, or{" "}
                    <kbd className="px-1.5 py-0.5 rounded bg-white border border-[#7657F6]/15 font-mono text-[10px] font-semibold text-[#7657F6]">
                        Minify
                    </kbd>{" "}
                    to remove all whitespace.
                </motion.p>
            </div>
        </div>
    );
}