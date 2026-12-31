import React, { useState, useCallback, useMemo } from "react";
import {
    KeyRound,
    Copy,
    Check,
    RefreshCw,
    Eye,
    EyeOff,
    Shield,
    ShieldCheck,
    ShieldAlert,
    AlertCircle,
    Sparkles,
    Sliders,
    Hash,
    Lock,
    Trash2,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  CHARACTER SETS                                                     */
/* ------------------------------------------------------------------ */

const CHAR_SETS = {
    uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    lowercase: "abcdefghijklmnopqrstuvwxyz",
    numbers: "0123456789",
    symbols: "!@#$%^&*()_+-=[]{}|;:,.<>?",
};

const CONFUSING_CHARS = "0OoIl1";

/* ------------------------------------------------------------------ */
/*  CRYPTOGRAPHIC RANDOM UTILITIES                                     */
/* ------------------------------------------------------------------ */

function secureRandomInt(max) {
    if (max <= 0) return 0;
    // Use rejection sampling for uniform distribution
    const array = new Uint32Array(1);
    const limit = Math.floor(0xffffffff / max) * max;
    let value;
    do {
        crypto.getRandomValues(array);
        value = array[0];
    } while (value >= limit);
    return value % max;
}

function pickRandomChar(chars) {
    return chars[secureRandomInt(chars.length)];
}

function shuffleSecure(str) {
    const arr = str.split("");
    for (let i = arr.length - 1; i > 0; i--) {
        const j = secureRandomInt(i + 1);
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr.join("");
}

/* ------------------------------------------------------------------ */
/*  PASSWORD GENERATION                                                */
/* ------------------------------------------------------------------ */

function buildCharPool(options) {
    let pool = "";
    if (options.uppercase) pool += CHAR_SETS.uppercase;
    if (options.lowercase) pool += CHAR_SETS.lowercase;
    if (options.numbers) pool += CHAR_SETS.numbers;
    if (options.symbols) pool += CHAR_SETS.symbols;

    if (options.excludeConfusing) {
        pool = pool
            .split("")
            .filter((c) => !CONFUSING_CHARS.includes(c))
            .join("");
    }

    return pool;
}

function generateOnePassword(length, options) {
    const pool = buildCharPool(options);
    if (!pool) return "";

    let result = "";
    // Ensure at least one character from each enabled set
    const requiredSets = [];
    if (options.uppercase) requiredSets.push(CHAR_SETS.uppercase);
    if (options.lowercase) requiredSets.push(CHAR_SETS.lowercase);
    if (options.numbers) requiredSets.push(CHAR_SETS.numbers);
    if (options.symbols) requiredSets.push(CHAR_SETS.symbols);

    const filteredRequired = requiredSets.map((set) => {
        if (!options.excludeConfusing) return set;
        return set
            .split("")
            .filter((c) => !CONFUSING_CHARS.includes(c))
            .join("");
    }).filter((set) => set.length > 0);

    // Fill required chars first (only if length allows)
    const chars = [];
    const requiredCount = Math.min(filteredRequired.length, length);
    for (let i = 0; i < requiredCount; i++) {
        chars.push(pickRandomChar(filteredRequired[i]));
    }

    // Fill the rest
    while (chars.length < length) {
        chars.push(pickRandomChar(pool));
    }

    // Shuffle securely
    result = shuffleSecure(chars.join(""));
    return result;
}

function generatePasswords(count, length, options) {
    const results = [];
    for (let i = 0; i < count; i++) {
        results.push(generateOnePassword(length, options));
    }
    return results;
}

/* ------------------------------------------------------------------ */
/*  STRENGTH CALCULATION                                               */
/* ------------------------------------------------------------------ */

function calculateStrength(password) {
    if (!password) {
        return { level: "none", label: "—", color: "text-[#20213A]/40", bar: "bg-[#20213A]/10", score: 0 };
    }

    let score = 0;

    // Length contribution
    if (password.length >= 8) score += 1;
    if (password.length >= 12) score += 1;
    if (password.length >= 16) score += 1;
    if (password.length >= 24) score += 1;

    // Character variety
    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSymbol = /[^A-Za-z0-9]/.test(password);

    const variety =
        (hasUpper ? 1 : 0) + (hasLower ? 1 : 0) + (hasNumber ? 1 : 0) + (hasSymbol ? 1 : 0);
    score += variety;

    // Classify
    if (score <= 3) {
        return {
            level: "weak",
            label: "Weak",
            color: "text-red-600",
            bar: "bg-red-500",
            score: Math.min(score * 15, 40),
        };
    }
    if (score <= 6) {
        return {
            level: "medium",
            label: "Medium",
            color: "text-amber-600",
            bar: "bg-amber-500",
            score: Math.min(score * 12, 70),
        };
    }
    return {
        level: "strong",
        label: "Strong",
        color: "text-emerald-600",
        bar: "bg-emerald-500",
        score: Math.min(100, 70 + (score - 6) * 6),
    };
}

/* ------------------------------------------------------------------ */
/*  MAIN COMPONENT                                                     */
/* ------------------------------------------------------------------ */

export default function PasswordGenerator() {
    const [length, setLength] = useState(16);
    const [uppercase, setUppercase] = useState(true);
    const [lowercase, setLowercase] = useState(true);
    const [numbers, setNumbers] = useState(true);
    const [symbols, setSymbols] = useState(true);
    const [excludeConfusing, setExcludeConfusing] = useState(false);

    const [passwords, setPasswords] = useState(() =>
        generatePasswords(1, 16, {
            uppercase: true,
            lowercase: true,
            numbers: true,
            symbols: true,
            excludeConfusing: false,
        })
    );
    const [showPassword, setShowPassword] = useState(true);
    const [copiedIndex, setCopiedIndex] = useState(-1);
    const [message, setMessage] = useState(null);
    const [count, setCount] = useState(1);

    const messageTimeoutRef = React.useRef(null);

    const showMessage = useCallback((type, text) => {
        if (messageTimeoutRef.current) clearTimeout(messageTimeoutRef.current);
        setMessage({ type, text });
        messageTimeoutRef.current = setTimeout(() => {
            setMessage(null);
            messageTimeoutRef.current = null;
        }, 2500);
    }, []);

    const options = useMemo(
        () => ({ uppercase, lowercase, numbers, symbols, excludeConfusing }),
        [uppercase, lowercase, numbers, symbols, excludeConfusing]
    );

    const validateOptions = useCallback(() => {
        if (!uppercase && !lowercase && !numbers && !symbols) {
            return "Please enable at least one character type.";
        }
        const pool = buildCharPool(options);
        if (pool.length === 0) {
            return "All characters were excluded. Try disabling 'Exclude confusing characters'.";
        }
        if (length < pool.length && length < 4) {
            return "Password length is too short for the selected options.";
        }
        return null;
    }, [uppercase, lowercase, numbers, symbols, options, length]);

    const handleGenerate = useCallback(() => {
        const error = validateOptions();
        if (error) {
            showMessage("error", error);
            return;
        }

        const safeCount = Math.max(1, Math.min(10, count));
        const generated = generatePasswords(safeCount, length, options);
        setPasswords(generated);
        setCopiedIndex(-1);
        showMessage("success", `Generated ${safeCount} password${safeCount > 1 ? "s" : ""}`);
    }, [length, count, options, validateOptions, showMessage]);

    const handleCopy = useCallback(
        async (password, index) => {
            if (!password) return;

            try {
                if (navigator.clipboard && window.isSecureContext) {
                    await navigator.clipboard.writeText(password);
                } else {
                    const textarea = document.createElement("textarea");
                    textarea.value = password;
                    textarea.style.position = "fixed";
                    textarea.style.opacity = "0";
                    document.body.appendChild(textarea);
                    textarea.select();
                    document.execCommand("copy");
                    document.body.removeChild(textarea);
                }

                setCopiedIndex(index);
                showMessage("success", "Password copied to clipboard!");
                setTimeout(() => {
                    setCopiedIndex((prev) => (prev === index ? -1 : prev));
                }, 1500);
            } catch (err) {
                console.error(err);
                showMessage("error", "Failed to copy. Please try manually.");
            }
        },
        [showMessage]
    );

    const handleReset = useCallback(() => {
        setLength(16);
        setUppercase(true);
        setLowercase(true);
        setNumbers(true);
        setSymbols(true);
        setExcludeConfusing(false);
        setCount(1);
        setShowPassword(true);
        setCopiedIndex(-1);
        const generated = generatePasswords(1, 16, {
            uppercase: true,
            lowercase: true,
            numbers: true,
            symbols: true,
            excludeConfusing: false,
        });
        setPasswords(generated);
        showMessage("success", "Reset to defaults");
    }, [showMessage]);

    const handleClearAll = useCallback(() => {
        setPasswords([]);
        setCopiedIndex(-1);
        showMessage("success", "Passwords cleared");
    }, [showMessage]);

    const primaryStrength = useMemo(
        () => calculateStrength(passwords[0] || ""),
        [passwords]
    );

    const enabledOptionsCount = [uppercase, lowercase, numbers, symbols].filter(Boolean).length;

    return (
        <div className="w-full">
            {/* Header */}
            <div className="text-center mb-8 lg:mb-12">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#7657F6]/8 border border-[#7657F6]/15 mb-4">
                    <KeyRound className="w-3.5 h-3.5 text-[#7657F6]" />
                    <span className="text-xs font-semibold text-[#7657F6] uppercase tracking-wider">
                        Password Generator
                    </span>
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#20213A] mb-3">
                    Generate{" "}
                    <span className="bg-gradient-to-r from-[#7657F6] to-[#A78BFA] bg-clip-text text-transparent">
                        strong passwords
                    </span>{" "}
                    instantly
                </h1>
                <p className="text-base sm:text-lg text-[#20213A]/55 max-w-2xl mx-auto">
                    Create secure, random passwords using cryptographically secure
                    randomness. Everything runs locally in your browser.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
                {/* LEFT: Options Panel */}
                <div className="lg:col-span-1 bg-white rounded-2xl p-5 sm:p-6 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]">
                    <div className="flex items-center gap-2 mb-5">
                        <Sliders className="w-4 h-4 text-[#7657F6]" />
                        <h2 className="text-sm font-bold text-[#20213A] uppercase tracking-wider">
                            Configuration
                        </h2>
                    </div>

                    {/* Length slider */}
                    <div className="mb-5">
                        <div className="flex items-center justify-between mb-2">
                            <label
                                htmlFor="password-length"
                                className="text-sm font-bold text-[#20213A] flex items-center gap-2"
                            >
                                <Hash className="w-3.5 h-3.5 text-[#7657F6]" />
                                Length
                            </label>
                            <span className="px-2.5 py-1 rounded-lg bg-[#7657F6]/10 text-[#7657F6] text-sm font-bold">
                                {length}
                            </span>
                        </div>
                        <input
                            id="password-length"
                            type="range"
                            min={4}
                            max={64}
                            step={1}
                            value={length}
                            onChange={(e) => setLength(Number(e.target.value))}
                            className="w-full accent-[#7657F6] cursor-pointer"
                        />
                        <div className="flex items-center justify-between mt-1 text-[10px] font-semibold text-[#20213A]/40 uppercase tracking-wider">
                            <span>4</span>
                            <span>64</span>
                        </div>
                    </div>

                    {/* Toggle options */}
                    <div className="space-y-2 mb-5">
                        <p className="text-xs font-semibold text-[#20213A]/50 uppercase tracking-wider mb-2">
                            Character Types
                        </p>
                        {[
                            {
                                id: "uppercase",
                                label: "Uppercase Letters",
                                example: "A-Z",
                                checked: uppercase,
                                onChange: setUppercase,
                            },
                            {
                                id: "lowercase",
                                label: "Lowercase Letters",
                                example: "a-z",
                                checked: lowercase,
                                onChange: setLowercase,
                            },
                            {
                                id: "numbers",
                                label: "Numbers",
                                example: "0-9",
                                checked: numbers,
                                onChange: setNumbers,
                            },
                            {
                                id: "symbols",
                                label: "Special Symbols",
                                example: "!@#$",
                                checked: symbols,
                                onChange: setSymbols,
                            },
                        ].map((opt) => (
                            <label
                                key={opt.id}
                                htmlFor={`opt-${opt.id}`}
                                className="flex items-center justify-between p-3 rounded-xl bg-[#F8F7FF] hover:bg-[#7657F6]/8 border border-[#7657F6]/10 cursor-pointer transition-colors"
                            >
                                <div className="flex items-center gap-3">
                                    <input
                                        id={`opt-${opt.id}`}
                                        type="checkbox"
                                        checked={opt.checked}
                                        onChange={(e) => opt.onChange(e.target.checked)}
                                        className="w-4 h-4 accent-[#7657F6] cursor-pointer"
                                    />
                                    <span className="text-sm font-semibold text-[#20213A]">
                                        {opt.label}
                                    </span>
                                </div>
                                <span className="text-[10px] font-mono text-[#20213A]/40">
                                    {opt.example}
                                </span>
                            </label>
                        ))}
                    </div>

                    {/* Exclude confusing */}
                    <label
                        htmlFor="opt-confusing"
                        className="flex items-center justify-between p-3 rounded-xl bg-[#F8F7FF] hover:bg-[#7657F6]/8 border border-[#7657F6]/10 cursor-pointer transition-colors mb-5"
                    >
                        <div className="flex items-center gap-3">
                            <input
                                id="opt-confusing"
                                type="checkbox"
                                checked={excludeConfusing}
                                onChange={(e) => setExcludeConfusing(e.target.checked)}
                                className="w-4 h-4 accent-[#7657F6] cursor-pointer"
                            />
                            <span className="text-sm font-semibold text-[#20213A]">
                                Exclude confusing
                            </span>
                        </div>
                        <span className="text-[10px] font-mono text-[#20213A]/40">
                            0 O l I
                        </span>
                    </label>

                    {/* Count */}
                    <div className="mb-5">
                        <label
                            htmlFor="password-count"
                            className="block text-xs font-semibold text-[#20213A]/50 uppercase tracking-wider mb-2"
                        >
                            Number of Passwords
                        </label>
                        <select
                            id="password-count"
                            value={count}
                            onChange={(e) => setCount(Number(e.target.value))}
                            className="w-full rounded-xl border border-[#7657F6]/15 bg-[#F8F7FF] px-3 py-2.5 text-sm font-semibold text-[#20213A] outline-none focus:border-[#7657F6]/40 focus:bg-white transition-colors cursor-pointer"
                        >
                            <option value={1}>1 password</option>
                            <option value={3}>3 passwords</option>
                            <option value={5}>5 passwords</option>
                            <option value={10}>10 passwords</option>
                        </select>
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-col gap-2">
                        <button
                            type="button"
                            onClick={handleGenerate}
                            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#7657F6] to-[#A78BFA] text-white text-sm font-semibold shadow-lg shadow-[#7657F6]/30 hover:shadow-[#7657F6]/50 transition-shadow"
                        >
                            <RefreshCw className="w-4 h-4" />
                            Generate Password{count > 1 ? "s" : ""}
                        </button>

                        <button
                            type="button"
                            onClick={handleReset}
                            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#20213A] text-sm font-semibold border border-[#7657F6]/15 hover:border-[#7657F6]/30 hover:bg-[#F8F7FF] transition-colors"
                        >
                            <Sparkles className="w-4 h-4" />
                            Reset to Defaults
                        </button>
                    </div>
                </div>

                {/* RIGHT: Passwords Panel */}
                <div className="lg:col-span-2 space-y-4">
                    {/* Strength indicator */}
                    <div className="bg-white rounded-2xl p-5 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]">
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                                {primaryStrength.level === "strong" ? (
                                    <ShieldCheck className={`w-4 h-4 ${primaryStrength.color}`} />
                                ) : primaryStrength.level === "medium" ? (
                                    <Shield className={`w-4 h-4 ${primaryStrength.color}`} />
                                ) : (
                                    <ShieldAlert className={`w-4 h-4 ${primaryStrength.color}`} />
                                )}
                                <span className="text-sm font-bold text-[#20213A]">
                                    Password Strength
                                </span>
                            </div>
                            <span className={`text-sm font-bold ${primaryStrength.color}`}>
                                {primaryStrength.label}
                            </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-[#F8F7FF] overflow-hidden">
                            <div
                                className={`h-full rounded-full transition-all duration-500 ${primaryStrength.bar}`}
                                style={{ width: `${primaryStrength.score}%` }}
                            />
                        </div>
                        <div className="flex items-center gap-4 mt-3 text-xs text-[#20213A]/50">
                            <span>
                                Length:{" "}
                                <span className="font-semibold text-[#20213A]">
                                    {passwords[0]?.length || 0}
                                </span>
                            </span>
                            <span>
                                Character types:{" "}
                                <span className="font-semibold text-[#20213A]">
                                    {enabledOptionsCount}/4
                                </span>
                            </span>
                        </div>
                    </div>

                    {/* Passwords list */}
                    {passwords.length === 0 ? (
                        <div className="bg-white rounded-2xl p-8 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)] text-center">
                            <Lock className="w-10 h-10 text-[#7657F6]/40 mx-auto mb-3" />
                            <p className="text-sm font-semibold text-[#20213A]/60 mb-1">
                                No passwords generated
                            </p>
                            <p className="text-xs text-[#20213A]/40 mb-4">
                                Click "Generate Password" to create one.
                            </p>
                            <button
                                type="button"
                                onClick={handleGenerate}
                                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7657F6] to-[#A78BFA] text-white text-sm font-semibold shadow-lg shadow-[#7657F6]/30 hover:shadow-[#7657F6]/50 transition-shadow"
                            >
                                <RefreshCw className="w-4 h-4" />
                                Generate Password
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {passwords.map((pw, index) => {
                                const isCopied = copiedIndex === index;
                                return (
                                    <div
                                        key={index}
                                        className="bg-white rounded-2xl p-4 sm:p-5 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)] hover:shadow-[0_12px_36px_-8px_rgba(118,87,246,0.22)] transition-all duration-300"
                                    >
                                        <div className="flex items-center justify-between gap-3 mb-2">
                                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#7657F6] px-2 py-0.5 rounded-md bg-[#7657F6]/10">
                                                Password {index + 1}
                                            </span>
                                            <span className="text-[10px] font-semibold text-[#20213A]/40">
                                                {pw.length} characters
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <code
                                                className={`flex-1 min-w-0 px-4 py-3 rounded-xl bg-[#F8F7FF] border border-[#7657F6]/10 text-sm sm:text-base font-mono font-semibold text-[#20213A] break-all transition-all ${showPassword ? "" : "tracking-wider"
                                                    }`}
                                            >
                                                {showPassword ? pw : "•".repeat(Math.min(pw.length, 32))}
                                            </code>

                                            <button
                                                type="button"
                                                onClick={() => setShowPassword((v) => !v)}
                                                className="w-10 h-10 rounded-xl bg-[#F8F7FF] hover:bg-[#7657F6]/10 text-[#20213A]/60 hover:text-[#7657F6] flex items-center justify-center transition-colors shrink-0 border border-[#7657F6]/10"
                                                aria-label={showPassword ? "Hide password" : "Show password"}
                                                title={showPassword ? "Hide password" : "Show password"}
                                            >
                                                {showPassword ? (
                                                    <EyeOff className="w-4 h-4" />
                                                ) : (
                                                    <Eye className="w-4 h-4" />
                                                )}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => handleCopy(pw, index)}
                                                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 shrink-0 ${isCopied
                                                        ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30"
                                                        : "bg-[#F8F7FF] hover:bg-gradient-to-r hover:from-[#7657F6] hover:to-[#A78BFA] text-[#7657F6] hover:text-white border border-[#7657F6]/10"
                                                    }`}
                                                aria-label="Copy password"
                                                title="Copy password"
                                            >
                                                {isCopied ? (
                                                    <Check className="w-4 h-4" />
                                                ) : (
                                                    <Copy className="w-4 h-4" />
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}

                            {/* Clear all */}
                            {passwords.length > 0 && (
                                <button
                                    type="button"
                                    onClick={handleClearAll}
                                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-red-600 text-sm font-semibold border border-red-200 hover:border-red-400 hover:bg-red-50 transition-colors"
                                >
                                    <Trash2 className="w-4 h-4" />
                                    Clear All Passwords
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Toast */}
            {message && (
                <div
                    role="status"
                    aria-live="polite"
                    className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl text-sm font-semibold shadow-2xl flex items-center gap-2 ${message.type === "success"
                            ? "bg-[#20213A] text-white shadow-black/20"
                            : "bg-red-500 text-white shadow-red-500/30"
                        }`}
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