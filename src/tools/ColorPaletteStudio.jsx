import React, { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Palette,
    Copy,
    Check,
    Lock,
    Unlock,
    RefreshCw,
    RotateCcw,
    Code2,
    Sparkles,
    Download,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  COLOR UTILITIES                                                    */
/* ------------------------------------------------------------------ */

function hslToHex(h, s, l) {
    s /= 100;
    l /= 100;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;
    let r = 0, g = 0, b = 0;
    if (h >= 0 && h < 60) [r, g, b] = [c, x, 0];
    else if (h >= 60 && h < 120) [r, g, b] = [x, c, 0];
    else if (h >= 120 && h < 180) [r, g, b] = [0, c, x];
    else if (h >= 180 && h < 240) [r, g, b] = [0, x, c];
    else if (h >= 240 && h < 300) [r, g, b] = [x, 0, c];
    else[r, g, b] = [c, 0, x];
    const toHex = (n) => {
        const hex = Math.round((n + m) * 255).toString(16);
        return hex.length === 1 ? "0" + hex : hex;
    };
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateBaseColor() {
    const h = randomInt(0, 360);
    const s = randomInt(55, 85);
    const l = randomInt(45, 65);
    return { h, s, l };
}

function generateHarmony(base, harmony) {
    const { h, s, l } = base;
    const colors = [];

    if (harmony === "random") {
        for (let i = 0; i < 5; i++) {
            colors.push(hslToHex(randomInt(0, 360), randomInt(45, 90), randomInt(35, 75)));
        }
        return colors;
    }

    if (harmony === "complementary") {
        colors.push(hslToHex(h, s, l));
        colors.push(hslToHex((h + 180) % 360, s, l));
        colors.push(hslToHex(h, Math.max(30, s - 25), Math.min(85, l + 15)));
        colors.push(hslToHex((h + 180) % 360, Math.max(30, s - 25), Math.max(20, l - 15)));
        colors.push(hslToHex(h, Math.max(20, s - 40), Math.min(90, l + 25)));
        return colors;
    }

    if (harmony === "analogous") {
        const offsets = [-30, -15, 0, 15, 30];
        offsets.forEach((offset) => {
            colors.push(hslToHex((h + offset + 360) % 360, s, l));
        });
        return colors;
    }

    if (harmony === "monochromatic") {
        const lightnesses = [25, 38, 50, 65, 80];
        lightnesses.forEach((light) => {
            colors.push(hslToHex(h, s, light));
        });
        return colors;
    }

    // fallback
    for (let i = 0; i < 5; i++) {
        colors.push(hslToHex((h + i * 72) % 360, s, l));
    }
    return colors;
}

function getReadableTextColor(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.6 ? "#20213A" : "#FFFFFF";
}

/* ------------------------------------------------------------------ */
/*  HARMONY OPTIONS                                                    */
/* ------------------------------------------------------------------ */

const HARMONIES = [
    { id: "random", label: "Random" },
    { id: "complementary", label: "Complementary" },
    { id: "analogous", label: "Analogous" },
    { id: "monochromatic", label: "Monochromatic" },
];

/* ------------------------------------------------------------------ */
/*  COLOR CARD                                                         */
/* ------------------------------------------------------------------ */

function ColorCard({ color, index, locked, onToggleLock, onCopy, copiedIndex }) {
    const textColor = getReadableTextColor(color);
    const isCopied = copiedIndex === index;

    return (
        <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -6 }}
            className="group relative flex flex-col rounded-2xl overflow-hidden bg-white border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)] hover:shadow-[0_16px_48px_-12px_rgba(118,87,246,0.28)] transition-all duration-300"
        >
            {/* Color swatch */}
            <div
                className="relative h-40 sm:h-48 flex items-end justify-between p-4 transition-all duration-300"
                style={{ backgroundColor: color }}
            >
                {/* Lock button */}
                <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    type="button"
                    onClick={() => onToggleLock(index)}
                    aria-label={locked ? `Unlock color ${color}` : `Lock color ${color}`}
                    className="w-9 h-9 rounded-xl flex items-center justify-center backdrop-blur-sm transition-colors"
                    style={{
                        backgroundColor:
                            textColor === "#FFFFFF"
                                ? "rgba(255,255,255,0.2)"
                                : "rgba(32,33,58,0.08)",
                        color: textColor,
                    }}
                >
                    {locked ? (
                        <Lock className="w-4 h-4" />
                    ) : (
                        <Unlock className="w-4 h-4" />
                    )}
                </motion.button>

                {/* Index badge */}
                <span
                    className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md backdrop-blur-sm"
                    style={{
                        backgroundColor:
                            textColor === "#FFFFFF"
                                ? "rgba(255,255,255,0.2)"
                                : "rgba(32,33,58,0.08)",
                        color: textColor,
                    }}
                >
                    Color {index + 1}
                </span>
            </div>

            {/* Info */}
            <div className="flex-1 flex flex-col p-4">
                <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-bold font-mono text-[#20213A] tracking-wide">
                        {color}
                    </span>
                    {locked && (
                        <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#7657F6]/10 text-[#7657F6]">
                            Locked
                        </span>
                    )}
                </div>

                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={() => onCopy(color, index)}
                    className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${isCopied
                        ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30"
                        : "bg-[#F8F7FF] text-[#7657F6] hover:bg-gradient-to-r hover:from-[#7657F6] hover:to-[#A78BFA] hover:text-white"
                        }`}
                >
                    {isCopied ? (
                        <>
                            <Check className="w-4 h-4" />
                            Copied!
                        </>
                    ) : (
                        <>
                            <Copy className="w-4 h-4" />
                            Copy HEX
                        </>
                    )}
                </motion.button>
            </div>
        </motion.div>
    );
}

/* ------------------------------------------------------------------ */
/*  MAIN COMPONENT                                                     */
/* ------------------------------------------------------------------ */

export default function ColorPaletteStudio() {
    const [harmony, setHarmony] = useState("random");
    const [colors, setColors] = useState(() =>
        generateHarmony(generateBaseColor(), "random")
    );
    const [lockedColors, setLockedColors] = useState([false, false, false, false, false]);
    const [copiedIndex, setCopiedIndex] = useState(-1);
    const [toast, setToast] = useState("");
    const [isGenerating, setIsGenerating] = useState(false);

    const showToast = useCallback((message) => {
        setToast(message);
        setTimeout(() => {
            setToast("");
        }, 2200);
    }, []);

    const handleGenerate = useCallback(() => {
        setIsGenerating(true);
        const base = generateBaseColor();
        const newColors = generateHarmony(base, harmony);
        setColors((prev) =>
            prev.map((oldColor, i) => (lockedColors[i] ? oldColor : newColors[i]))
        );
        setTimeout(() => setIsGenerating(false), 350);
    }, [harmony, lockedColors]);

    const handleToggleLock = useCallback((index) => {
        setLockedColors((prev) =>
            prev.map((locked, i) => (i === index ? !locked : locked))
        );
    }, []);

    const handleCopy = useCallback(
        async (hex, index) => {
            try {
                await navigator.clipboard.writeText(hex);
                setCopiedIndex(index);
                showToast(`${hex} copied to clipboard`);
                setTimeout(() => {
                    setCopiedIndex((prev) => (prev === index ? -1 : prev));
                }, 1500);
            } catch {
                showToast("Failed to copy. Please try manually.");
            }
        },
        [showToast]
    );

    const handleExportCSS = useCallback(async () => {
        const css = `:root {\n${colors
            .map((color, i) => `  --nexora-color-${i + 1}: ${color};`)
            .join("\n")}\n}`;
        try {
            await navigator.clipboard.writeText(css);
            showToast("CSS variables copied to clipboard");
        } catch {
            showToast("Failed to copy CSS. Please try manually.");
        }
    }, [colors, showToast]);

    const handleExportTailwind = useCallback(async () => {
        const tailwind = `module.exports = {\n  theme: {\n    extend: {\n      colors: {\n        nexora: {\n${colors
            .map((color, i) => `          "${i + 1}": "${color}",`)
            .join("\n")}\n        },\n      },\n    },\n  },\n};`;
        try {
            await navigator.clipboard.writeText(tailwind);
            showToast("Tailwind config copied to clipboard");
        } catch {
            showToast("Failed to copy Tailwind config. Please try manually.");
        }
    }, [colors, showToast]);

    const handleReset = useCallback(() => {
        setHarmony("random");
        setLockedColors([false, false, false, false, false]);
        setColors(generateHarmony(generateBaseColor(), "random"));
        setCopiedIndex(-1);
        showToast("Palette reset");
    }, [showToast]);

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
                    <Palette className="w-3.5 h-3.5 text-[#7657F6]" />
                    <span className="text-xs font-semibold text-[#7657F6] uppercase tracking-wider">
                        Color Palette Studio
                    </span>
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#20213A] mb-3">
                    Generate{" "}
                    <span className="bg-gradient-to-r from-[#7657F6] to-[#A78BFA] bg-clip-text text-transparent">
                        harmonious palettes
                    </span>{" "}
                    instantly
                </h1>
                <p className="text-base sm:text-lg text-[#20213A]/55 max-w-2xl mx-auto">
                    Create beautiful, balanced color palettes using color harmony rules.
                    Lock your favorites and export to CSS or Tailwind.
                </p>
            </motion.div>

            {/* Controls bar */}
            <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="bg-white rounded-2xl p-5 sm:p-6 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)] mb-6 lg:mb-8"
            >
                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                    {/* Harmony selector */}
                    <div className="flex-1">
                        <p className="text-xs font-semibold text-[#20213A]/50 uppercase tracking-wider mb-2">
                            Color Harmony
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {HARMONIES.map((h) => {
                                const active = harmony === h.id;
                                return (
                                    <motion.button
                                        key={h.id}
                                        whileHover={{ y: -2 }}
                                        whileTap={{ scale: 0.97 }}
                                        type="button"
                                        onClick={() => setHarmony(h.id)}
                                        className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 border ${active
                                            ? "bg-gradient-to-r from-[#7657F6] to-[#A78BFA] text-white border-transparent shadow-lg shadow-[#7657F6]/30"
                                            : "bg-[#F8F7FF] text-[#20213A]/70 border-[#7657F6]/10 hover:border-[#7657F6]/30 hover:text-[#7657F6]"
                                            }`}
                                    >
                                        {h.label}
                                    </motion.button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-wrap gap-2 lg:justify-end">
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            type="button"
                            onClick={handleGenerate}
                            disabled={isGenerating}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7657F6] to-[#A78BFA] text-white text-sm font-semibold shadow-lg shadow-[#7657F6]/30 hover:shadow-[#7657F6]/50 transition-shadow disabled:opacity-60"
                        >
                            <RefreshCw
                                className={`w-4 h-4 ${isGenerating ? "animate-spin" : ""}`}
                            />
                            Generate New Palette
                        </motion.button>

                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            type="button"
                            onClick={handleExportCSS}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#20213A] text-sm font-semibold border border-[#7657F6]/15 hover:border-[#7657F6]/30 hover:bg-[#F8F7FF] transition-colors"
                        >
                            <Code2 className="w-4 h-4" />
                            Export CSS
                        </motion.button>

                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            type="button"
                            onClick={handleExportTailwind}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#20213A] text-sm font-semibold border border-[#7657F6]/15 hover:border-[#7657F6]/30 hover:bg-[#F8F7FF] transition-colors"
                        >
                            <Download className="w-4 h-4" />
                            Export Tailwind
                        </motion.button>

                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            type="button"
                            onClick={handleReset}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#20213A] text-sm font-semibold border border-[#7657F6]/15 hover:border-[#7657F6]/30 hover:bg-[#F8F7FF] transition-colors"
                        >
                            <RotateCcw className="w-4 h-4" />
                            Reset
                        </motion.button>
                    </div>
                </div>
            </motion.div>

            {/* Palette grid */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={colors.join("-")}
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 lg:gap-5"
                >
                    {colors.map((color, index) => (
                        <ColorCard
                            key={index}
                            color={color}
                            index={index}
                            locked={lockedColors[index]}
                            onToggleLock={handleToggleLock}
                            onCopy={handleCopy}
                            copiedIndex={copiedIndex}
                        />
                    ))}
                </motion.div>
            </AnimatePresence>

            {/* Toast */}
            <AnimatePresence>
                {toast && (
                    <motion.div
                        initial={{ opacity: 0, y: 24, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 24, scale: 0.95 }}
                        transition={{ duration: 0.25 }}
                        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl bg-[#20213A] text-white text-sm font-semibold shadow-2xl shadow-black/20 flex items-center gap-2"
                    >
                        <Sparkles className="w-4 h-4 text-[#A78BFA]" />
                        {toast}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}