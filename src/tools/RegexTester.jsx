import React, { useState, useCallback, useMemo, useRef } from "react";
import {
    Regex,
    Copy,
    Check,
    Trash2,
    RotateCcw,
    AlertCircle,
    CheckCircle2,
    Sparkles,
    Info,
    Hash,
    Layers,
    ListChecks,
    BookOpen,
    Flag,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  REGEX EXAMPLES                                                     */
/* ------------------------------------------------------------------ */

const REGEX_EXAMPLES = [
    {
        id: "email",
        label: "Email",
        pattern: "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}",
        flags: "g",
        description: "Matches standard email addresses like name@example.com.",
    },
    {
        id: "phone",
        label: "Phone Number",
        pattern: "\\+?\\d{1,3}[-.\\s]?\\(?\\d{3}\\)?[-.\\s]?\\d{3}[-.\\s]?\\d{4}",
        flags: "g",
        description: "Matches international phone numbers with optional country code.",
    },
    {
        id: "url",
        label: "URL",
        pattern: "https?:\\/\\/[^\\s/$.?#].[^\\s]*",
        flags: "gi",
        description: "Matches http and https URLs.",
    },
    {
        id: "numbers",
        label: "Numbers",
        pattern: "-?\\d+(?:\\.\\d+)?",
        flags: "g",
        description: "Matches integers and decimal numbers, including negatives.",
    },
    {
        id: "password",
        label: "Strong Password",
        pattern:
            "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$",
        flags: "gm",
        description:
            "Requires 8+ characters, at least one uppercase, lowercase, number, and special character.",
    },
    {
        id: "date",
        label: "Date (YYYY-MM-DD)",
        pattern: "\\d{4}-\\d{2}-\\d{2}",
        flags: "g",
        description: "Matches dates in ISO format YYYY-MM-DD.",
    },
];

/* ------------------------------------------------------------------ */
/*  FLAG DEFINITIONS                                                   */
/* ------------------------------------------------------------------ */

const FLAGS = [
    { id: "g", label: "Global", description: "Find all matches" },
    { id: "i", label: "Case Insensitive", description: "Ignore case" },
    { id: "m", label: "Multiline", description: "^ and $ match line breaks" },
    { id: "s", label: "Dot All", description: ". matches newlines" },
    { id: "u", label: "Unicode", description: "Enable Unicode mode" },
];

/* ------------------------------------------------------------------ */
/*  HELPERS                                                            */
/* ------------------------------------------------------------------ */

function escapeHtml(str) {
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

/**
 * Safely find all matches. Handles zero-length matches by advancing lastIndex.
 * Returns { matches, error }.
 */
function findMatches(pattern, flags, text) {
    if (!pattern) {
        return { matches: [], error: null };
    }

    let regex;
    try {
        regex = new RegExp(pattern, flags);
    } catch (err) {
        return { matches: [], error: err.message || "Invalid regular expression." };
    }

    const matches = [];
    const isGlobal = flags.includes("g");
    let match;
    let safety = 0;

    try {
        if (isGlobal) {
            while ((match = regex.exec(text)) !== null) {
                safety++;
                if (safety > 100000) {
                    return {
                        matches,
                        error: "Too many matches detected. Please refine your pattern.",
                    };
                }
                matches.push({
                    index: match.index,
                    endIndex: match.index + match[0].length,
                    value: match[0],
                    groups: match.slice(1),
                    namedGroups: match.groups || null,
                });
                // Prevent infinite loop on zero-length matches
                if (match[0].length === 0) {
                    regex.lastIndex++;
                }
            }
        } else {
            match = regex.exec(text);
            if (match) {
                matches.push({
                    index: match.index,
                    endIndex: match.index + match[0].length,
                    value: match[0],
                    groups: match.slice(1),
                    namedGroups: match.groups || null,
                });
            }
        }
    } catch (err) {
        return { matches: [], error: err.message || "Error while matching." };
    }

    return { matches, error: null };
}

/**
 * Build safe HTML for highlighting matches in the test text.
 * Uses escapeHtml on all user text before inserting highlight spans.
 */
function buildHighlightedHtml(text, matches) {
    if (!matches || matches.length === 0) {
        return escapeHtml(text);
    }

    // Sort by index, then remove overlapping matches (keep first)
    const sorted = [...matches].sort((a, b) => a.index - b.index);
    const nonOverlapping = [];
    let lastEnd = -1;
    for (const m of sorted) {
        if (m.index >= lastEnd && m.endIndex > m.index) {
            nonOverlapping.push(m);
            lastEnd = m.endIndex;
        }
    }

    let html = "";
    let cursor = 0;

    for (const m of nonOverlapping) {
        if (m.index > cursor) {
            html += escapeHtml(text.slice(cursor, m.index));
        }
        html += `<mark class="bg-[#A78BFA]/40 text-[#20213A] rounded px-0.5 font-semibold">${escapeHtml(
            m.value
        )}</mark>`;
        cursor = m.endIndex;
    }

    if (cursor < text.length) {
        html += escapeHtml(text.slice(cursor));
    }

    return html;
}

/* ------------------------------------------------------------------ */
/*  MAIN COMPONENT                                                     */
/* ------------------------------------------------------------------ */

export default function RegexTester() {
    const [pattern, setPattern] = useState("[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}");
    const [flags, setFlags] = useState({ g: true, i: false, m: false, s: false, u: false });
    const [testText, setTestText] = useState(
        "Contact us at hello@example.com or support@nexora.app.\nAlso try 555-123-4567 or https://example.com."
    );
    const [copied, setCopied] = useState(false);
    const [message, setMessage] = useState(null);
    const [activeExample, setActiveExample] = useState("email");

    const messageTimeoutRef = useRef(null);

    const showMessage = useCallback((type, text) => {
        if (messageTimeoutRef.current) clearTimeout(messageTimeoutRef.current);
        setMessage({ type, text });
        messageTimeoutRef.current = setTimeout(() => {
            setMessage(null);
            messageTimeoutRef.current = null;
        }, 2500);
    }, []);

    /* ---------------- Compose flags string ---------------- */
    const flagsString = useMemo(() => {
        return FLAGS.filter((f) => flags[f.id])
            .map((f) => f.id)
            .join("");
    }, [flags]);

    /* ---------------- Live matching ---------------- */
    const matchResult = useMemo(
        () => findMatches(pattern, flagsString, testText),
        [pattern, flagsString, testText]
    );

    const highlightedHtml = useMemo(() => {
        if (matchResult.error) return escapeHtml(testText);
        return buildHighlightedHtml(testText, matchResult.matches);
    }, [testText, matchResult]);

    /* ---------------- Toggle flag ---------------- */
    const toggleFlag = useCallback((id) => {
        setFlags((prev) => ({ ...prev, [id]: !prev[id] }));
    }, []);

    /* ---------------- Apply example ---------------- */
    const handleApplyExample = useCallback(
        (example) => {
            setPattern(example.pattern);
            const newFlags = { g: false, i: false, m: false, s: false, u: false };
            for (const f of example.flags) {
                if (f in newFlags) newFlags[f] = true;
            }
            setFlags(newFlags);
            setActiveExample(example.id);
            showMessage("success", `Loaded "${example.label}" example`);
        },
        [showMessage]
    );

    /* ---------------- Copy pattern ---------------- */
    const handleCopyPattern = useCallback(async () => {
        if (!pattern) {
            showMessage("error", "No pattern to copy.");
            return;
        }

        const fullPattern = `/${pattern}/${flagsString}`;

        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(fullPattern);
            } else {
                const textarea = document.createElement("textarea");
                textarea.value = fullPattern;
                textarea.style.position = "fixed";
                textarea.style.opacity = "0";
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand("copy");
                document.body.removeChild(textarea);
            }
            setCopied(true);
            showMessage("success", "Pattern copied to clipboard!");
            setTimeout(() => setCopied(false), 1800);
        } catch (err) {
            console.error(err);
            showMessage("error", "Failed to copy. Please try manually.");
        }
    }, [pattern, flagsString, showMessage]);

    /* ---------------- Clear ---------------- */
    const handleClear = useCallback(() => {
        setPattern("");
        setTestText("");
        setActiveExample(null);
        setFlags({ g: true, i: false, m: false, s: false, u: false });
        showMessage("success", "Cleared");
    }, [showMessage]);

    /* ---------------- Reset ---------------- */
    const handleReset = useCallback(() => {
        const emailExample = REGEX_EXAMPLES[0];
        setPattern(emailExample.pattern);
        setTestText(
            "Contact us at hello@example.com or support@nexora.app.\nAlso try 555-123-4567 or https://example.com."
        );
        setFlags({ g: true, i: false, m: false, s: false, u: false });
        setActiveExample(emailExample.id);
        showMessage("success", "Reset to default");
    }, [showMessage]);

    /* ---------------- Active example description ---------------- */
    const activeExampleObj = useMemo(
        () => REGEX_EXAMPLES.find((e) => e.id === activeExample) || null,
        [activeExample]
    );

    /* ---------------- Copy match ---------------- */
    const handleCopyMatch = useCallback(
        async (value) => {
            try {
                if (navigator.clipboard && window.isSecureContext) {
                    await navigator.clipboard.writeText(value);
                } else {
                    const textarea = document.createElement("textarea");
                    textarea.value = value;
                    textarea.style.position = "fixed";
                    textarea.style.opacity = "0";
                    document.body.appendChild(textarea);
                    textarea.select();
                    document.execCommand("copy");
                    document.body.removeChild(textarea);
                }
                showMessage("success", "Match copied to clipboard!");
            } catch (err) {
                console.error(err);
                showMessage("error", "Failed to copy match.");
            }
        },
        [showMessage]
    );

    const matchCount = matchResult.matches.length;
    const hasError = !!matchResult.error;

    return (
        <div className="w-full">
            {/* Header */}
            <div className="text-center mb-8 lg:mb-12">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#7657F6]/8 border border-[#7657F6]/15 mb-4">
                    <Regex className="w-3.5 h-3.5 text-[#7657F6]" />
                    <span className="text-xs font-semibold text-[#7657F6] uppercase tracking-wider">
                        Regex Tester
                    </span>
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#20213A] mb-3">
                    Test regular expressions{" "}
                    <span className="bg-gradient-to-r from-[#7657F6] to-[#A78BFA] bg-clip-text text-transparent">
                        in real time
                    </span>
                </h1>
                <p className="text-base sm:text-lg text-[#20213A]/55 max-w-2xl mx-auto">
                    Write a pattern, toggle flags, and see live matches highlighted in
                    your test text. All matching runs locally in your browser.
                </p>
            </div>

            {/* Examples quick-load */}
            <div className="mb-6">
                <div className="bg-white rounded-2xl p-5 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]">
                    <div className="flex items-center gap-2 mb-3">
                        <BookOpen className="w-4 h-4 text-[#7657F6]" />
                        <h2 className="text-sm font-bold text-[#20213A] uppercase tracking-wider">
                            Common Examples
                        </h2>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {REGEX_EXAMPLES.map((ex) => {
                            const active = activeExample === ex.id;
                            return (
                                <button
                                    key={ex.id}
                                    type="button"
                                    onClick={() => handleApplyExample(ex)}
                                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 border ${active
                                            ? "bg-gradient-to-r from-[#7657F6] to-[#A78BFA] text-white border-transparent shadow-lg shadow-[#7657F6]/30"
                                            : "bg-[#F8F7FF] text-[#20213A]/70 border-[#7657F6]/10 hover:border-[#7657F6]/30 hover:text-[#7657F6]"
                                        }`}
                                >
                                    {ex.label}
                                </button>
                            );
                        })}
                    </div>
                    {activeExampleObj && (
                        <div className="mt-3 flex items-start gap-2 px-3 py-2 rounded-xl bg-[#7657F6]/5 border border-[#7657F6]/15">
                            <Info className="w-4 h-4 text-[#7657F6] shrink-0 mt-0.5" />
                            <p className="text-xs text-[#20213A]/70">
                                {activeExampleObj.description}
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Pattern + Flags Card */}
            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)] mb-6">
                {/* Pattern input */}
                <label
                    htmlFor="regex-pattern"
                    className="block text-sm font-bold text-[#20213A] mb-2"
                >
                    Regular Expression Pattern
                </label>
                <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7657F6] font-mono text-lg font-bold select-none">
                        /
                    </div>
                    <input
                        id="regex-pattern"
                        type="text"
                        value={pattern}
                        onChange={(e) => {
                            setPattern(e.target.value);
                            setActiveExample(null);
                        }}
                        placeholder="Enter regex pattern..."
                        spellCheck={false}
                        className={`w-full rounded-xl border bg-[#F8F7FF] pl-9 pr-24 py-3 text-sm font-mono text-[#20213A] placeholder:text-[#20213A]/35 outline-none focus:bg-white transition-colors ${hasError
                                ? "border-red-300 focus:border-red-400"
                                : "border-[#7657F6]/15 focus:border-[#7657F6]/40"
                            }`}
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                        <span className="text-[#7657F6] font-mono text-lg font-bold select-none">
                            /
                        </span>
                        <span className="text-xs font-mono font-semibold text-[#7657F6] bg-[#7657F6]/10 px-2 py-1 rounded-md">
                            {flagsString || "—"}
                        </span>
                    </div>
                </div>

                {/* Syntax error */}
                {hasError && (
                    <div className="mt-3 flex items-start gap-2 px-3 py-2.5 rounded-xl bg-red-50 border border-red-200">
                        <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                        <div>
                            <p className="text-xs font-bold text-red-700">Invalid Regex</p>
                            <p className="text-xs text-red-600 font-mono mt-0.5">
                                {matchResult.error}
                            </p>
                        </div>
                    </div>
                )}

                {/* Flags */}
                <div className="mt-5">
                    <div className="flex items-center gap-2 mb-2">
                        <Flag className="w-3.5 h-3.5 text-[#7657F6]" />
                        <p className="text-xs font-semibold text-[#20213A]/50 uppercase tracking-wider">
                            Flags
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {FLAGS.map((f) => {
                            const active = flags[f.id];
                            return (
                                <button
                                    key={f.id}
                                    type="button"
                                    onClick={() => toggleFlag(f.id)}
                                    title={f.description}
                                    className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 border ${active
                                            ? "bg-gradient-to-r from-[#7657F6] to-[#A78BFA] text-white border-transparent shadow-lg shadow-[#7657F6]/30"
                                            : "bg-[#F8F7FF] text-[#20213A]/70 border-[#7657F6]/10 hover:border-[#7657F6]/30 hover:text-[#7657F6]"
                                        }`}
                                >
                                    <span
                                        className={`w-5 h-5 rounded-md flex items-center justify-center font-mono font-bold ${active
                                                ? "bg-white/25 text-white"
                                                : "bg-[#7657F6]/10 text-[#7657F6]"
                                            }`}
                                    >
                                        {f.id}
                                    </span>
                                    <span>{f.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Actions */}
                <div className="mt-5 flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={handleCopyPattern}
                        className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${copied
                                ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30"
                                : "bg-gradient-to-r from-[#7657F6] to-[#A78BFA] text-white shadow-lg shadow-[#7657F6]/30 hover:shadow-[#7657F6]/50"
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
                                Copy Pattern
                            </>
                        )}
                    </button>

                    <button
                        type="button"
                        onClick={handleClear}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#20213A] text-sm font-semibold border border-[#7657F6]/15 hover:border-[#7657F6]/30 hover:bg-[#F8F7FF] transition-colors"
                    >
                        <Trash2 className="w-4 h-4" />
                        Clear
                    </button>

                    <button
                        type="button"
                        onClick={handleReset}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#20213A] text-sm font-semibold border border-[#7657F6]/15 hover:border-[#7657F6]/30 hover:bg-[#F8F7FF] transition-colors"
                    >
                        <RotateCcw className="w-4 h-4" />
                        Reset
                    </button>
                </div>
            </div>

            {/* Test Text + Results Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Test Text Panel */}
                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)] flex flex-col">
                    <div className="flex items-center justify-between mb-3">
                        <label
                            htmlFor="test-text"
                            className="text-sm font-bold text-[#20213A]"
                        >
                            Test Text
                        </label>
                        <span className="text-xs font-semibold text-[#20213A]/50">
                            {testText.length} chars
                        </span>
                    </div>
                    <textarea
                        id="test-text"
                        value={testText}
                        onChange={(e) => setTestText(e.target.value)}
                        placeholder="Paste or type the text to test against..."
                        rows={10}
                        spellCheck={false}
                        className="w-full resize-none rounded-xl border border-[#7657F6]/15 bg-[#F8F7FF] px-4 py-3 text-sm text-[#20213A] placeholder:text-[#20213A]/35 outline-none focus:border-[#7657F6]/40 focus:bg-white transition-colors font-mono"
                    />

                    {/* Highlighted preview */}
                    <div className="mt-4">
                        <p className="text-xs font-semibold text-[#20213A]/50 uppercase tracking-wider mb-2">
                            Highlighted Matches
                        </p>
                        <div className="rounded-xl border border-[#7657F6]/15 bg-white px-4 py-3 text-sm font-mono text-[#20213A] whitespace-pre-wrap break-words min-h-[80px] max-h-[200px] overflow-auto">
                            {testText ? (
                                <span dangerouslySetInnerHTML={{ __html: highlightedHtml }} />
                            ) : (
                                <span className="text-[#20213A]/35">
                                    Matches will be highlighted here...
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Results Panel */}
                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)] flex flex-col">
                    <div className="flex items-center justify-between mb-3">
                        <h2 className="text-sm font-bold text-[#20213A] flex items-center gap-2">
                            <ListChecks className="w-4 h-4 text-[#7657F6]" />
                            Matches
                        </h2>
                        <div
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold ${hasError
                                    ? "bg-red-100 text-red-700"
                                    : matchCount > 0
                                        ? "bg-emerald-100 text-emerald-700"
                                        : "bg-[#F8F7FF] text-[#20213A]/50"
                                }`}
                        >
                            {hasError ? (
                                <>
                                    <AlertCircle className="w-3.5 h-3.5" />
                                    Error
                                </>
                            ) : (
                                <>
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    {matchCount} {matchCount === 1 ? "match" : "matches"}
                                </>
                            )}
                        </div>
                    </div>

                    {hasError && (
                        <div className="flex-1 flex flex-col items-center justify-center py-12 text-center">
                            <AlertCircle className="w-10 h-10 text-red-300 mx-auto mb-3" />
                            <p className="text-sm font-semibold text-red-700 mb-1">
                                Invalid regular expression
                            </p>
                            <p className="text-xs text-red-600 font-mono max-w-md">
                                {matchResult.error}
                            </p>
                        </div>
                    )}

                    {!hasError && matchCount === 0 && (
                        <div className="flex-1 flex flex-col items-center justify-center py-12 text-center">
                            <Hash className="w-10 h-10 text-[#7657F6]/30 mx-auto mb-3" />
                            <p className="text-sm font-semibold text-[#20213A]/50 mb-1">
                                No matches found
                            </p>
                            <p className="text-xs text-[#20213A]/35 max-w-md">
                                {pattern
                                    ? "Try adjusting your pattern or test text."
                                    : "Enter a pattern above to start matching."}
                            </p>
                        </div>
                    )}

                    {!hasError && matchCount > 0 && (
                        <div className="flex-1 space-y-3 max-h-[420px] overflow-y-auto pr-1">
                            {matchResult.matches.map((m, i) => (
                                <div
                                    key={i}
                                    className="p-4 rounded-xl bg-[#F8F7FF] border border-[#7657F6]/10 hover:border-[#7657F6]/25 transition-colors"
                                >
                                    <div className="flex items-start justify-between gap-3 mb-2">
                                        <div className="flex items-center gap-2">
                                            <span className="px-2 py-0.5 rounded-md bg-[#7657F6] text-white text-[10px] font-bold">
                                                #{i + 1}
                                            </span>
                                            <span className="text-[10px] font-semibold text-[#20213A]/45 uppercase tracking-wider">
                                                Index {m.index}–{m.endIndex}
                                            </span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => handleCopyMatch(m.value)}
                                            className="w-7 h-7 rounded-lg bg-white hover:bg-[#7657F6] text-[#7657F6] hover:text-white border border-[#7657F6]/15 flex items-center justify-center transition-colors shrink-0"
                                            aria-label="Copy match"
                                            title="Copy match"
                                        >
                                            <Copy className="w-3.5 h-3.5" />
                                        </button>
                                    </div>

                                    <div className="font-mono text-sm text-[#20213A] break-all bg-white px-3 py-2 rounded-lg border border-[#7657F6]/10">
                                        {m.value || (
                                            <span className="text-[#20213A]/40 italic">
                                                (empty match)
                                            </span>
                                        )}
                                    </div>

                                    {m.groups.length > 0 && (
                                        <div className="mt-2">
                                            <p className="text-[10px] font-semibold text-[#20213A]/45 uppercase tracking-wider mb-1">
                                                Captured Groups
                                            </p>
                                            <div className="space-y-1">
                                                {m.groups.map((g, gi) => (
                                                    <div
                                                        key={gi}
                                                        className="flex items-center gap-2 text-xs"
                                                    >
                                                        <span className="w-6 h-5 rounded bg-[#7657F6]/10 text-[#7657F6] text-[10px] font-bold flex items-center justify-center shrink-0">
                                                            ${gi + 1}
                                                        </span>
                                                        <span className="font-mono text-[#20213A]/70 break-all">
                                                            {g === undefined ? (
                                                                <span className="text-[#20213A]/35 italic">
                                                                    (undefined)
                                                                </span>
                                                            ) : g === "" ? (
                                                                <span className="text-[#20213A]/35 italic">
                                                                    (empty)
                                                                </span>
                                                            ) : (
                                                                g
                                                            )}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {m.namedGroups && Object.keys(m.namedGroups).length > 0 && (
                                        <div className="mt-2">
                                            <p className="text-[10px] font-semibold text-[#20213A]/45 uppercase tracking-wider mb-1">
                                                Named Groups
                                            </p>
                                            <div className="space-y-1">
                                                {Object.entries(m.namedGroups).map(([name, value]) => (
                                                    <div
                                                        key={name}
                                                        className="flex items-center gap-2 text-xs"
                                                    >
                                                        <span className="px-2 h-5 rounded bg-[#A78BFA]/20 text-[#7657F6] text-[10px] font-bold flex items-center justify-center shrink-0">
                                                            {name}
                                                        </span>
                                                        <span className="font-mono text-[#20213A]/70 break-all">
                                                            {value === undefined ? (
                                                                <span className="text-[#20213A]/35 italic">
                                                                    (undefined)
                                                                </span>
                                                            ) : (
                                                                value
                                                            )}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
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