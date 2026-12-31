import React, { useState, useCallback, useMemo, useRef } from "react";
import {
    FileText,
    Copy,
    Check,
    Trash2,
    Download,
    ArrowUp,
    ArrowDown,
    Type,
    AlignLeft,
    Sparkles,
    AlertCircle,
    CheckCircle2,
    Wand2,
    CaseSensitive,
    Shuffle,
    Repeat,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  CASE TRANSFORMERS                                                  */
/* ------------------------------------------------------------------ */

function toUpperCase(text) {
    return text.toUpperCase();
}

function toLowerCase(text) {
    return text.toLowerCase();
}

function toTitleCase(text) {
    // Lowercase everything, then capitalize the first letter of each word
    return text
        .toLowerCase()
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

function toSentenceCase(text) {
    // Lowercase everything, then capitalize the first letter of each sentence.
    // Handles leading whitespace, newlines, and punctuation followed by whitespace.
    const lower = text.toLowerCase();
    let result = "";
    let capitalizeNext = true;

    for (let i = 0; i < lower.length; i++) {
        const char = lower[i];

        if (capitalizeNext && /[a-z]/.test(char)) {
            result += char.toUpperCase();
            capitalizeNext = false;
        } else {
            result += char;
            if (char === "." || char === "!" || char === "?" || char === "\n") {
                capitalizeNext = true;
            }
        }
    }

    return result;
}

function toCapitalizeEachWord(text) {
    // Capitalize the first letter of each word while preserving the rest
    // (e.g., "iPhone" -> "IPhone", "HELLO" -> "HELLO", "hello world" -> "Hello World")
    return text.replace(/\b\w/g, (char) => char.toUpperCase());
}

function toAlternatingCase(text) {
    let upper = false;
    return text
        .split("")
        .map((char) => {
            if (/[a-zA-Z]/.test(char)) {
                const result = upper ? char.toUpperCase() : char.toLowerCase();
                upper = !upper;
                return result;
            }
            return char;
        })
        .join("");
}

function toInverseCase(text) {
    return text
        .split("")
        .map((char) => {
            const isUpper = char === char.toUpperCase() && char !== char.toLowerCase();
            const isLower = char === char.toLowerCase() && char !== char.toUpperCase();
            if (isUpper) return char.toLowerCase();
            if (isLower) return char.toUpperCase();
            return char;
        })
        .join("");
}

/* ------------------------------------------------------------------ */
/*  CASE BUTTONS CONFIG                                                */
/* ------------------------------------------------------------------ */

const CASE_ACTIONS = [
    {
        id: "upper",
        label: "UPPERCASE",
        description: "ALL CAPS",
        icon: ArrowUp,
        transform: toUpperCase,
        example: "HELLO WORLD",
    },
    {
        id: "lower",
        label: "lowercase",
        description: "all small",
        icon: ArrowDown,
        transform: toLowerCase,
        example: "hello world",
    },
    {
        id: "title",
        label: "Title Case",
        description: "Capitalize First Letters",
        icon: Type,
        transform: toTitleCase,
        example: "Hello World",
    },
    {
        id: "sentence",
        label: "Sentence case",
        description: "First letter capitalized",
        icon: AlignLeft,
        transform: toSentenceCase,
        example: "Hello world. This is a sentence.",
    },
    {
        id: "capitalize",
        label: "Capitalize Each Word",
        description: "Every word capitalized",
        icon: CaseSensitive,
        transform: toCapitalizeEachWord,
        example: "Hello World",
    },
    {
        id: "alternating",
        label: "aLtErNaTiNg CaSe",
        description: "Alternating letters",
        icon: Shuffle,
        transform: toAlternatingCase,
        example: "hElLo WoRlD",
    },
    {
        id: "inverse",
        label: "InVeRsE CaSe",
        description: "Swap upper ↔ lower",
        icon: Repeat,
        transform: toInverseCase,
        example: "hello WORLD",
    },
];

/* ------------------------------------------------------------------ */
/*  MAIN COMPONENT                                                     */
/* ------------------------------------------------------------------ */

export default function TextCaseConverter() {
    const [input, setInput] = useState("");
    const [output, setOutput] = useState("");
    const [activeAction, setActiveAction] = useState(null);
    const [copied, setCopied] = useState(false);
    const [message, setMessage] = useState(null); // { type: "success" | "error", text: string }

    /* Guard so only the most recent toast timeout can clear the message */
    const messageTimeoutRef = useRef(null);

    /* ---------------- Stats ---------------- */
    const stats = useMemo(() => {
        const trimmed = input.trim();
        const chars = input.length;
        const charsNoSpaces = input.replace(/\s/g, "").length;
        const words = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
        const lines = input ? input.split(/\n/).length : 0;
        return { chars, charsNoSpaces, words, lines };
    }, [input]);

    /* ---------------- Messages ---------------- */
    const showMessage = useCallback((type, text) => {
        if (messageTimeoutRef.current) {
            clearTimeout(messageTimeoutRef.current);
        }
        setMessage({ type, text });
        messageTimeoutRef.current = setTimeout(() => {
            setMessage(null);
            messageTimeoutRef.current = null;
        }, 2500);
    }, []);

    /* ---------------- Transform ---------------- */
    const handleTransform = useCallback(
        (action) => {
            if (!input.trim()) {
                showMessage("error", "Please enter some text first.");
                return;
            }

            try {
                const result = action.transform(input);
                setOutput(result);
                setActiveAction(action.id);
                showMessage("success", `Converted to ${action.label}`);
            } catch (err) {
                console.error("Transform error:", err);
                setOutput("");
                setActiveAction(null);
                showMessage("error", "Failed to convert text. Please try again.");
            }
        },
        [input, showMessage]
    );

    /* ---------------- Copy ---------------- */
    const handleCopy = useCallback(async () => {
        if (!output) {
            showMessage("error", "Nothing to copy. Convert some text first.");
            return;
        }

        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(output);
            } else {
                // Fallback for older browsers / insecure contexts
                const textarea = document.createElement("textarea");
                textarea.value = output;
                textarea.style.position = "fixed";
                textarea.style.opacity = "0";
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand("copy");
                document.body.removeChild(textarea);
            }

            setCopied(true);
            showMessage("success", "Copied to clipboard!");
            setTimeout(() => setCopied(false), 1800);
        } catch (err) {
            console.error("Copy error:", err);
            showMessage("error", "Failed to copy. Please try manually.");
        }
    }, [output, showMessage]);

    /* ---------------- Download ---------------- */
    const handleDownload = useCallback(() => {
        if (!output) {
            showMessage("error", "Nothing to download. Convert some text first.");
            return;
        }

        try {
            const blob = new Blob([output], { type: "text/plain;charset=utf-8" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `nexora-text-${activeAction || "converted"}-${Date.now()}.txt`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            showMessage("success", "Downloaded as .txt file");
        } catch (err) {
            console.error("Download error:", err);
            showMessage("error", "Failed to download. Please try again.");
        }
    }, [output, activeAction, showMessage]);

    /* ---------------- Clear ---------------- */
    const handleClear = useCallback(() => {
        setInput("");
        setOutput("");
        setActiveAction(null);
        setCopied(false);
        showMessage("success", "Cleared");
    }, [showMessage]);

    /* ---------------- Use output as input ---------------- */
    const handleUseOutputAsInput = useCallback(() => {
        if (!output) {
            showMessage("error", "No output to use as input.");
            return;
        }
        setInput(output);
        setOutput("");
        setActiveAction(null);
        setCopied(false);
        showMessage("success", "Output moved to input");
    }, [output, showMessage]);

    return (
        <div className="w-full">
            {/* Header */}
            <div className="text-center mb-8 lg:mb-12">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#7657F6]/8 border border-[#7657F6]/15 mb-4">
                    <FileText className="w-3.5 h-3.5 text-[#7657F6]" />
                    <span className="text-xs font-semibold text-[#7657F6] uppercase tracking-wider">
                        Text Case Converter
                    </span>
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#20213A] mb-3">
                    Convert text{" "}
                    <span className="bg-gradient-to-r from-[#7657F6] to-[#A78BFA] bg-clip-text text-transparent">
                        between cases
                    </span>{" "}
                    instantly
                </h1>
                <p className="text-base sm:text-lg text-[#20213A]/55 max-w-2xl mx-auto">
                    Transform your text into uppercase, lowercase, title case, sentence
                    case, alternating case and more. Copy or download the result.
                </p>
            </div>

            {/* Main Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                {/* LEFT: Input Panel */}
                <div className="bg-white rounded-2xl p-5 sm:p-6 lg:p-8 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]">
                    <div className="flex items-center justify-between mb-3">
                        <label
                            htmlFor="text-input"
                            className="text-sm font-bold text-[#20213A]"
                        >
                            Input Text
                        </label>
                        <button
                            type="button"
                            onClick={handleClear}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F8F7FF] hover:bg-[#7657F6]/10 text-[#20213A]/60 hover:text-[#7657F6] text-xs font-semibold transition-colors border border-[#7657F6]/10"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                            Clear
                        </button>
                    </div>

                    <textarea
                        id="text-input"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Type or paste your text here..."
                        rows={10}
                        className="w-full resize-none rounded-xl border border-[#7657F6]/15 bg-[#F8F7FF] px-4 py-3 text-sm text-[#20213A] placeholder:text-[#20213A]/35 outline-none focus:border-[#7657F6]/40 focus:bg-white transition-colors"
                    />

                    {/* Stats */}
                    <div className="mt-3 grid grid-cols-4 gap-2">
                        <div className="rounded-lg bg-[#F8F7FF] px-2 py-2 text-center">
                            <div className="text-base font-bold text-[#20213A]">
                                {stats.chars}
                            </div>
                            <div className="text-[10px] font-semibold text-[#20213A]/45 uppercase tracking-wider">
                                Characters
                            </div>
                        </div>
                        <div className="rounded-lg bg-[#F8F7FF] px-2 py-2 text-center">
                            <div className="text-base font-bold text-[#20213A]">
                                {stats.charsNoSpaces}
                            </div>
                            <div className="text-[10px] font-semibold text-[#20213A]/45 uppercase tracking-wider">
                                No Spaces
                            </div>
                        </div>
                        <div className="rounded-lg bg-[#F8F7FF] px-2 py-2 text-center">
                            <div className="text-base font-bold text-[#20213A]">
                                {stats.words}
                            </div>
                            <div className="text-[10px] font-semibold text-[#20213A]/45 uppercase tracking-wider">
                                Words
                            </div>
                        </div>
                        <div className="rounded-lg bg-[#F8F7FF] px-2 py-2 text-center">
                            <div className="text-base font-bold text-[#20213A]">
                                {stats.lines}
                            </div>
                            <div className="text-[10px] font-semibold text-[#20213A]/45 uppercase tracking-wider">
                                Lines
                            </div>
                        </div>
                    </div>
                </div>

                {/* RIGHT: Output Panel */}
                <div className="bg-white rounded-2xl p-5 sm:p-6 lg:p-8 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)] flex flex-col">
                    <div className="flex items-center justify-between mb-3">
                        <label
                            htmlFor="text-output"
                            className="text-sm font-bold text-[#20213A]"
                        >
                            Converted Output
                        </label>
                        {output && (
                            <span className="text-xs font-semibold text-emerald-600 inline-flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Ready
                            </span>
                        )}
                    </div>

                    <textarea
                        id="text-output"
                        value={output}
                        readOnly
                        placeholder="Converted text will appear here..."
                        rows={10}
                        className="w-full resize-none rounded-xl border border-[#7657F6]/15 bg-[#F8F7FF] px-4 py-3 text-sm text-[#20213A] placeholder:text-[#20213A]/35 outline-none focus:border-[#7657F6]/40 focus:bg-white transition-colors flex-1"
                    />

                    {/* Output Actions */}
                    <div className="mt-3 flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={handleCopy}
                            disabled={!output}
                            className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed ${copied
                                    ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30"
                                    : "bg-[#F8F7FF] text-[#7657F6] hover:bg-gradient-to-r hover:from-[#7657F6] hover:to-[#A78BFA] hover:text-white"
                                }`}
                        >
                            {copied ? (
                                <>
                                    <Check className="w-4 h-4" />
                                    Copied!
                                </>
                            ) : (
                                <>
                                    <Copy className="w-4 h-4" />
                                    Copy
                                </>
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={handleDownload}
                            disabled={!output}
                            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#20213A] text-sm font-semibold border border-[#7657F6]/15 hover:border-[#7657F6]/30 hover:bg-[#F8F7FF] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            <Download className="w-4 h-4" />
                            Download .txt
                        </button>

                        <button
                            type="button"
                            onClick={handleUseOutputAsInput}
                            disabled={!output}
                            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#20213A] text-sm font-semibold border border-[#7657F6]/15 hover:border-[#7657F6]/30 hover:bg-[#F8F7FF] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                            title="Use output as new input"
                        >
                            <Repeat className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Case Transform Actions */}
            <div className="mt-6 lg:mt-8">
                <div className="bg-white rounded-2xl p-5 sm:p-6 lg:p-8 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]">
                    <div className="flex items-center gap-2 mb-5">
                        <Wand2 className="w-4 h-4 text-[#7657F6]" />
                        <h2 className="text-sm font-bold text-[#20213A] uppercase tracking-wider">
                            Choose a case transformation
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {CASE_ACTIONS.map((action) => {
                            const Icon = action.icon;
                            const isActive = activeAction === action.id;
                            return (
                                <button
                                    key={action.id}
                                    type="button"
                                    onClick={() => handleTransform(action)}
                                    className={`group relative flex items-start gap-3 p-4 rounded-xl text-left transition-all duration-200 border ${isActive
                                            ? "bg-gradient-to-br from-[#7657F6] to-[#A78BFA] text-white border-transparent shadow-lg shadow-[#7657F6]/30"
                                            : "bg-[#F8F7FF] text-[#20213A] border-[#7657F6]/10 hover:border-[#7657F6]/30 hover:bg-white hover:shadow-md hover:shadow-[#7657F6]/10"
                                        }`}
                                >
                                    <div
                                        className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110 ${isActive
                                                ? "bg-white/20 text-white"
                                                : "bg-[#7657F6]/10 text-[#7657F6]"
                                            }`}
                                    >
                                        <Icon className="w-4 h-4" strokeWidth={2.2} />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div
                                            className={`text-sm font-bold truncate ${isActive ? "text-white" : "text-[#20213A]"
                                                }`}
                                        >
                                            {action.label}
                                        </div>
                                        <div
                                            className={`text-xs truncate ${isActive ? "text-white/75" : "text-[#20213A]/50"
                                                }`}
                                        >
                                            {action.description}
                                        </div>
                                    </div>
                                </button>
                            );
                        })}
                    </div>

                    {/* Examples hint */}
                    <div className="mt-5 pt-5 border-t border-[#7657F6]/8">
                        <p className="text-xs font-semibold text-[#20213A]/45 uppercase tracking-wider mb-2">
                            Quick reference
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
                            {CASE_ACTIONS.slice(0, 6).map((action) => (
                                <div key={action.id} className="flex items-center gap-2">
                                    <span className="font-semibold text-[#20213A]/70 min-w-[110px]">
                                        {action.label}:
                                    </span>
                                    <span className="font-mono text-[#7657F6] truncate">
                                        {action.example}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Message Toast */}
            {message && (
                <div
                    className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl text-sm font-semibold shadow-2xl flex items-center gap-2 transition-all ${message.type === "success"
                            ? "bg-[#20213A] text-white shadow-black/20"
                            : "bg-red-500 text-white shadow-red-500/30"
                        }`}
                    role="status"
                    aria-live="polite"
                >
                    {message.type === "success" ? (
                        <Sparkles className="w-4 h-4 text-[#A78BFA]" />
                    ) : (
                        <AlertCircle className="w-4 h-4" />
                    )}
                    {message.text}
                </div>
            )}
        </div>
    );
}