import React, { useState, useCallback, useEffect, useRef } from "react";
import {
    Link2,
    Copy,
    Check,
    ExternalLink,
    Trash2,
    RotateCcw,
    AlertCircle,
    CheckCircle2,
    Loader2,
    Sparkles,
    History,
    QrCode,
    Globe,
    Info,
    ArrowRight,
} from "lucide-react";
import QRCode from "qrcode";

/* ------------------------------------------------------------------ */
/*  CONSTANTS                                                          */
/* ------------------------------------------------------------------ */

const STORAGE_KEY = "nexora-url-shortener-history";

const SHORTENER_APIS = [
    {
        id: "isgd",
        name: "is.gd",
        buildUrl: (longUrl) =>
            `https://is.gd/create.php?format=json&url=${encodeURIComponent(longUrl)}`,
        parseResponse: (data) => {
            if (data.errorcode) {
                if (data.errorcode === 3) {
                    throw new Error("Rate limit reached. Please wait a minute and try again.");
                }
                throw new Error(data.errormessage || "is.gd rejected this URL.");
            }
            return data.shorturl;
        },
    },
    {
        id: "vgd",
        name: "v.gd",
        buildUrl: (longUrl) =>
            `https://v.gd/create.php?format=json&url=${encodeURIComponent(longUrl)}`,
        parseResponse: (data) => {
            if (data.errorcode) {
                if (data.errorcode === 3) {
                    throw new Error("Rate limit reached. Please wait a minute and try again.");
                }
                throw new Error(data.errormessage || "v.gd rejected this URL.");
            }
            return data.shorturl;
        },
    },
];

/* ------------------------------------------------------------------ */
/*  HELPERS                                                            */
/* ------------------------------------------------------------------ */

function isValidUrl(str) {
    if (!str || typeof str !== "string") return false;
    const trimmed = str.trim();
    if (!trimmed) return false;
    try {
        const url = new URL(trimmed);
        return url.protocol === "http:" || url.protocol === "https:";
    } catch {
        return false;
    }
}

function loadHistory() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function saveHistory(history) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch (err) {
        console.warn("Failed to save history:", err);
    }
}

/* ------------------------------------------------------------------ */
/*  MAIN COMPONENT                                                     */
/* ------------------------------------------------------------------ */

export default function URLShortener() {
    const [longUrl, setLongUrl] = useState("");
    const [shortUrl, setShortUrl] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [copied, setCopied] = useState(false);
    const [history, setHistory] = useState(() => loadHistory());
    const [qrDataUrl, setQrDataUrl] = useState("");
    const [showQr, setShowQr] = useState(false);
    const [message, setMessage] = useState(null);
    const [apiUsed, setApiUsed] = useState("");

    const messageTimeoutRef = useRef(null);

    /* ---------------- Messages ---------------- */
    const showMessage = useCallback((type, text) => {
        if (messageTimeoutRef.current) clearTimeout(messageTimeoutRef.current);
        setMessage({ type, text });
        messageTimeoutRef.current = setTimeout(() => {
            setMessage(null);
            messageTimeoutRef.current = null;
        }, 3000);
    }, []);

    /* ---------------- Persist history ---------------- */
    useEffect(() => {
        saveHistory(history);
    }, [history]);

    /* ---------------- QR generation ---------------- */
    useEffect(() => {
        if (!showQr || !shortUrl) {
            setQrDataUrl("");
            return;
        }
        let cancelled = false;
        QRCode.toDataURL(shortUrl, {
            width: 240,
            margin: 2,
            color: { dark: "#20213A", light: "#FFFFFF" },
        })
            .then((url) => {
                if (!cancelled) setQrDataUrl(url);
            })
            .catch((err) => {
                console.error("QR generation error:", err);
                if (!cancelled) setQrDataUrl("");
            });
        return () => {
            cancelled = true;
        };
    }, [showQr, shortUrl]);

    /* ---------------- Shorten ---------------- */
    const handleShorten = useCallback(async () => {
        setError("");
        setCopied(false);
        setShowQr(false);

        const trimmed = longUrl.trim();

        if (!trimmed) {
            setError("Please enter a URL to shorten.");
            return;
        }

        if (!isValidUrl(trimmed)) {
            setError(
                "Invalid URL. Please enter a valid http:// or https:// address."
            );
            return;
        }

        // Check cache — same long URL already shortened?
        const existing = history.find((h) => h.longUrl === trimmed);
        if (existing) {
            setShortUrl(existing.shortUrl);
            setApiUsed(existing.api || "cached");
            showMessage("success", "Retrieved from your history (cached)");
            return;
        }

        setIsLoading(true);

        let lastError = null;

        for (const api of SHORTENER_APIS) {
            try {
                const apiUrl = api.buildUrl(trimmed);

                let response;
                try {
                    response = await fetch(apiUrl);
                } catch (fetchErr) {
                    // Cloudflare challenge or network error — try CORS proxy fallback
                    console.warn(`${api.name} direct fetch failed, trying proxy:`, fetchErr);
                    response = await fetch(`https://proxy.cors.dev/${apiUrl}`);
                }

                if (!response.ok) {
                    throw new Error(`${api.name} returned HTTP ${response.status}`);
                }

                const data = await response.json();
                const result = api.parseResponse(data);

                if (!result || !isValidUrl(result)) {
                    throw new Error(`${api.name} returned an invalid short URL.`);
                }

                setShortUrl(result);
                setApiUsed(api.name);

                // Add to history
                const newEntry = {
                    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                    longUrl: trimmed,
                    shortUrl: result,
                    api: api.name,
                    createdAt: new Date().toISOString(),
                };
                setHistory((prev) => [newEntry, ...prev].slice(0, 50));

                showMessage("success", `Shortened via ${api.name}`);
                setIsLoading(false);
                return;
            } catch (err) {
                console.warn(`${api.name} failed:`, err);
                lastError = err;
            }
        }

        // All APIs failed
        setError(
            lastError?.message ||
            "Failed to shorten the URL. All services are unavailable or rate-limited. Please try again later."
        );
        setIsLoading(false);
    }, [longUrl, history, showMessage]);

    /* ---------------- Copy ---------------- */
    const handleCopy = useCallback(async (text) => {
        if (!text) return;
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(text);
            } else {
                const textarea = document.createElement("textarea");
                textarea.value = text;
                textarea.style.position = "fixed";
                textarea.style.opacity = "0";
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand("copy");
                document.body.removeChild(textarea);
            }
            setCopied(true);
            showMessage("success", "Short URL copied to clipboard!");
            setTimeout(() => setCopied(false), 1800);
        } catch (err) {
            console.error(err);
            showMessage("error", "Failed to copy. Please try manually.");
        }
    }, [showMessage]);

    /* ---------------- Open in new tab ---------------- */
    const handleOpen = useCallback((url) => {
        if (!url) return;
        window.open(url, "_blank", "noopener,noreferrer");
    }, []);

    /* ---------------- Delete individual ---------------- */
    const handleDeleteEntry = useCallback((id) => {
        setHistory((prev) => prev.filter((entry) => entry.id !== id));
        showMessage("success", "Entry removed from history");
    }, [showMessage]);

    /* ---------------- Clear all history ---------------- */
    const handleClearHistory = useCallback(() => {
        setHistory([]);
        showMessage("success", "History cleared");
    }, [showMessage]);

    /* ---------------- Reset current ---------------- */
    const handleReset = useCallback(() => {
        setLongUrl("");
        setShortUrl("");
        setError("");
        setCopied(false);
        setShowQr(false);
        setQrDataUrl("");
        setApiUsed("");
    }, []);

    return (
        <div className="w-full">
            {/* Header */}
            <div className="text-center mb-8 lg:mb-12">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#7657F6]/8 border border-[#7657F6]/15 mb-4">
                    <Link2 className="w-3.5 h-3.5 text-[#7657F6]" />
                    <span className="text-xs font-semibold text-[#7657F6] uppercase tracking-wider">
                        URL Shortener
                    </span>
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#20213A] mb-3">
                    Shorten long URLs{" "}
                    <span className="bg-gradient-to-r from-[#7657F6] to-[#A78BFA] bg-clip-text text-transparent">
                        instantly
                    </span>
                </h1>
                <p className="text-base sm:text-lg text-[#20213A]/55 max-w-2xl mx-auto">
                    Paste a long URL and get a short link via the free is.gd service.
                    Your history is stored locally in your browser.
                </p>
            </div>

            {/* Input Card */}
            <div className="bg-white rounded-2xl p-5 sm:p-6 lg:p-8 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)] mb-6">
                <label
                    htmlFor="long-url"
                    className="block text-sm font-bold text-[#20213A] mb-2"
                >
                    Enter a long URL
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="flex-1 relative">
                        <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7657F6]" />
                        <input
                            id="long-url"
                            type="url"
                            value={longUrl}
                            onChange={(e) => {
                                setLongUrl(e.target.value);
                                if (error) setError("");
                            }}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") handleShorten();
                            }}
                            placeholder="https://example.com/very/long/path..."
                            className="w-full rounded-xl border border-[#7657F6]/15 bg-[#F8F7FF] pl-11 pr-4 py-3 text-sm text-[#20213A] placeholder:text-[#20213A]/35 outline-none focus:border-[#7657F6]/40 focus:bg-white transition-colors"
                        />
                    </div>
                    <button
                        type="button"
                        onClick={handleShorten}
                        disabled={isLoading}
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#7657F6] to-[#A78BFA] text-white text-sm font-semibold shadow-lg shadow-[#7657F6]/30 hover:shadow-[#7657F6]/50 transition-shadow disabled:opacity-60 disabled:cursor-not-allowed shrink-0"
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Shortening...
                            </>
                        ) : (
                            <>
                                <Sparkles className="w-4 h-4" />
                                Shorten URL
                            </>
                        )}
                    </button>
                </div>

                {/* Error */}
                {error && (
                    <div className="mt-4 flex items-start gap-2 px-4 py-3 rounded-xl bg-red-50 border border-red-200">
                        <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                        <p className="text-sm text-red-800 font-medium">{error}</p>
                    </div>
                )}
            </div>

            {/* Result Card */}
            {shortUrl && (
                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)] mb-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-sm font-bold text-[#20213A] flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            Shortened URL
                        </h2>
                        {apiUsed && (
                            <span className="text-[10px] font-semibold text-[#20213A]/40 uppercase tracking-wider">
                                via {apiUsed}
                            </span>
                        )}
                    </div>

                    <div className="p-4 rounded-xl bg-gradient-to-r from-[#7657F6]/8 to-[#A78BFA]/8 border border-[#7657F6]/20 mb-4">
                        <p className="text-xs font-semibold text-[#20213A]/50 uppercase tracking-wider mb-1">
                            Short URL
                        </p>
                        <p className="text-base sm:text-lg font-bold text-[#7657F6] break-all font-mono">
                            {shortUrl}
                        </p>
                    </div>

                    <div className="mb-4">
                        <p className="text-xs font-semibold text-[#20213A]/50 uppercase tracking-wider mb-1">
                            Original URL
                        </p>
                        <p className="text-sm text-[#20213A]/60 break-all font-mono">
                            {longUrl}
                        </p>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => handleCopy(shortUrl)}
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
                                    Copy Short URL
                                </>
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={() => handleOpen(shortUrl)}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#20213A] text-sm font-semibold border border-[#7657F6]/15 hover:border-[#7657F6]/30 hover:bg-[#F8F7FF] transition-colors"
                        >
                            <ExternalLink className="w-4 h-4" />
                            Open in New Tab
                        </button>

                        <button
                            type="button"
                            onClick={() => setShowQr((v) => !v)}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#20213A] text-sm font-semibold border border-[#7657F6]/15 hover:border-[#7657F6]/30 hover:bg-[#F8F7FF] transition-colors"
                        >
                            <QrCode className="w-4 h-4" />
                            {showQr ? "Hide QR" : "Show QR"}
                        </button>

                        <button
                            type="button"
                            onClick={handleReset}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#20213A] text-sm font-semibold border border-[#7657F6]/15 hover:border-[#7657F6]/30 hover:bg-[#F8F7FF] transition-colors"
                        >
                            <RotateCcw className="w-4 h-4" />
                            New URL
                        </button>
                    </div>

                    {/* QR Preview */}
                    {showQr && (
                        <div className="mt-5 pt-5 border-t border-[#7657F6]/8">
                            <p className="text-xs font-semibold text-[#20213A]/50 uppercase tracking-wider mb-3">
                                QR Code for Short URL
                            </p>
                            <div className="flex items-center justify-center p-4 rounded-xl bg-[#F8F7FF] border border-[#7657F6]/10">
                                {qrDataUrl ? (
                                    <img
                                        src={qrDataUrl}
                                        alt="QR code for short URL"
                                        className="rounded-lg"
                                        style={{ width: 200, height: 200 }}
                                    />
                                ) : (
                                    <Loader2 className="w-8 h-8 text-[#7657F6]/40 animate-spin" />
                                )}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* History */}
            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-sm font-bold text-[#20213A] flex items-center gap-2">
                        <History className="w-4 h-4 text-[#7657F6]" />
                        Recent History
                    </h2>
                    {history.length > 0 && (
                        <button
                            type="button"
                            onClick={handleClearHistory}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-semibold border border-red-200 hover:bg-red-100 transition-colors"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                            Clear All
                        </button>
                    )}
                </div>

                {history.length === 0 ? (
                    <div className="text-center py-10">
                        <History className="w-10 h-10 text-[#7657F6]/30 mx-auto mb-3" />
                        <p className="text-sm font-semibold text-[#20213A]/50">
                            No shortened URLs yet
                        </p>
                        <p className="text-xs text-[#20213A]/35 mt-1">
                            Your shortened links will appear here
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                        {history.map((entry) => (
                            <div
                                key={entry.id}
                                className="p-4 rounded-xl bg-[#F8F7FF] border border-[#7657F6]/10 hover:border-[#7657F6]/25 transition-colors"
                            >
                                <div className="flex items-start justify-between gap-3 mb-2">
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-bold text-[#7657F6] font-mono break-all">
                                            {entry.shortUrl}
                                        </p>
                                        <p className="text-xs text-[#20213A]/50 font-mono break-all mt-1">
                                            {entry.longUrl}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-1.5 shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => handleCopy(entry.shortUrl)}
                                            className="w-8 h-8 rounded-lg bg-white hover:bg-[#7657F6] text-[#7657F6] hover:text-white border border-[#7657F6]/15 flex items-center justify-center transition-colors"
                                            aria-label="Copy short URL"
                                            title="Copy short URL"
                                        >
                                            <Copy className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleOpen(entry.shortUrl)}
                                            className="w-8 h-8 rounded-lg bg-white hover:bg-[#7657F6] text-[#7657F6] hover:text-white border border-[#7657F6]/15 flex items-center justify-center transition-colors"
                                            aria-label="Open short URL"
                                            title="Open short URL"
                                        >
                                            <ExternalLink className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDeleteEntry(entry.id)}
                                            className="w-8 h-8 rounded-lg bg-white hover:bg-red-500 text-red-500 hover:text-white border border-red-200 flex items-center justify-center transition-colors"
                                            aria-label="Delete entry"
                                            title="Delete entry"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 text-[10px] text-[#20213A]/40">
                                    <span>via {entry.api}</span>
                                    <span>·</span>
                                    <span>{new Date(entry.createdAt).toLocaleString()}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Technical Note */}
            <div className="mt-6 flex items-start gap-2 px-4 py-3 rounded-xl bg-[#7657F6]/5 border border-[#7657F6]/15">
                <Info className="w-4 h-4 text-[#7657F6] shrink-0 mt-0.5" />
                <div className="text-xs text-[#20213A]/60 space-y-1">
                    <p>
                        <strong className="text-[#20213A]">How it works:</strong> Short
                        links are created via the free is.gd API (no key required). Rate
                        limit: 200 links/hour per IP. Your history is stored only in your
                        browser's localStorage — it is not a redirect service and does not
                        track clicks.
                    </p>
                    <p>
                        If is.gd is blocked by Cloudflare on your network, the component
                        automatically retries through a public CORS proxy. If all services
                        fail, an honest error is shown — no fake short URLs are generated.
                    </p>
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