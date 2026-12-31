import React, { useState, useCallback, useMemo } from "react";
import {
    Calculator,
    ArrowLeftRight,
    Copy,
    Check,
    RotateCcw,
    Ruler,
    Weight,
    Thermometer,
    Droplet,
    Square,
    HardDrive,
    AlertCircle,
    Sparkles,
    Info,
    ArrowRight,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  UNIT DEFINITIONS                                                   */
/* ------------------------------------------------------------------ */

/**
 * Each category has:
 * - id: internal identifier
 * - name: displayed name
 * - icon: lucide icon
 * - units: array of { id, label, toBase, fromBase? }
 *   For linear units, `factor` = how many base units 1 of this unit equals.
 *   Temperature is special (non-linear) and uses custom toBase/fromBase.
 */

const CATEGORIES = [
    {
        id: "length",
        name: "Length",
        icon: Ruler,
        units: [
            { id: "mm", label: "Millimeter (mm)", factor: 0.001 },
            { id: "cm", label: "Centimeter (cm)", factor: 0.01 },
            { id: "m", label: "Meter (m)", factor: 1 },
            { id: "km", label: "Kilometer (km)", factor: 1000 },
            { id: "in", label: "Inch (in)", factor: 0.0254 },
            { id: "ft", label: "Feet (ft)", factor: 0.3048 },
            { id: "mi", label: "Mile (mi)", factor: 1609.344 },
        ],
        base: "m",
    },
    {
        id: "weight",
        name: "Weight",
        icon: Weight,
        units: [
            { id: "mg", label: "Milligram (mg)", factor: 0.000001 },
            { id: "g", label: "Gram (g)", factor: 0.001 },
            { id: "kg", label: "Kilogram (kg)", factor: 1 },
            { id: "lb", label: "Pound (lb)", factor: 0.45359237 },
            { id: "oz", label: "Ounce (oz)", factor: 0.028349523125 },
        ],
        base: "kg",
    },
    {
        id: "temperature",
        name: "Temperature",
        icon: Thermometer,
        units: [
            {
                id: "c",
                label: "Celsius (°C)",
                toBase: (v) => v,
                fromBase: (v) => v,
            },
            {
                id: "f",
                label: "Fahrenheit (°F)",
                toBase: (v) => (v - 32) * (5 / 9),
                fromBase: (v) => v * (9 / 5) + 32,
            },
            {
                id: "k",
                label: "Kelvin (K)",
                toBase: (v) => v - 273.15,
                fromBase: (v) => v + 273.15,
            },
        ],
        base: "c",
    },
    {
        id: "volume",
        name: "Volume",
        icon: Droplet,
        units: [
            { id: "ml", label: "Milliliter (mL)", factor: 0.001 },
            { id: "l", label: "Liter (L)", factor: 1 },
            { id: "gal", label: "Gallon (US gal)", factor: 3.785411784 },
        ],
        base: "l",
    },
    {
        id: "area",
        name: "Area",
        icon: Square,
        units: [
            { id: "sqm", label: "Square Meter (m²)", factor: 1 },
            { id: "sqkm", label: "Square Kilometer (km²)", factor: 1000000 },
            { id: "sqft", label: "Square Feet (ft²)", factor: 0.09290304 },
            { id: "acre", label: "Acre", factor: 4046.8564224 },
        ],
        base: "sqm",
    },
    {
        id: "data",
        name: "Data Storage",
        icon: HardDrive,
        units: [
            { id: "byte", label: "Byte (B)", factor: 1 },
            { id: "kb", label: "Kilobyte (KB)", factor: 1024 },
            { id: "mb", label: "Megabyte (MB)", factor: 1024 ** 2 },
            { id: "gb", label: "Gigabyte (GB)", factor: 1024 ** 3 },
            { id: "tb", label: "Terabyte (TB)", factor: 1024 ** 4 },
        ],
        base: "byte",
    },
];

/* ------------------------------------------------------------------ */
/*  CONVERSION LOGIC                                                   */
/* ------------------------------------------------------------------ */

function convertValue(category, fromId, toId, value) {
    const fromUnit = category.units.find((u) => u.id === fromId);
    const toUnit = category.units.find((u) => u.id === toId);

    if (!fromUnit || !toUnit) return NaN;

    // Temperature (non-linear)
    if (category.id === "temperature") {
        const baseValue = fromUnit.toBase(value);
        return toUnit.fromBase(baseValue);
    }

    // Linear units
    const baseValue = value * fromUnit.factor;
    return baseValue / toUnit.factor;
}

function formatNumber(num) {
    if (!isFinite(num) || isNaN(num)) return "—";
    if (num === 0) return "0";

    const abs = Math.abs(num);

    if (abs >= 1e15 || abs < 1e-9) {
        return num.toExponential(6).replace(/\.?0+e/, "e");
    }

    // Use up to 6 significant digits
    const formatted = parseFloat(num.toPrecision(8));

    if (abs >= 1e6) {
        return formatted.toLocaleString("en-US", {
            maximumFractionDigits: 4,
        });
    }

    return formatted.toLocaleString("en-US", {
        maximumFractionDigits: 8,
    });
}

function getFormula(category, fromId, toId) {
    const fromUnit = category.units.find((u) => u.id === fromId);
    const toUnit = category.units.find((u) => u.id === toId);
    if (!fromUnit || !toUnit) return "";

    if (category.id === "temperature") {
        if (fromId === toId) return `°C = °C`;
        if (fromId === "c" && toId === "f") return "°F = (°C × 9/5) + 32";
        if (fromId === "c" && toId === "k") return "K = °C + 273.15";
        if (fromId === "f" && toId === "c") return "°C = (°F − 32) × 5/9";
        if (fromId === "f" && toId === "k") return "K = (°F − 32) × 5/9 + 273.15";
        if (fromId === "k" && toId === "c") return "°C = K − 273.15";
        if (fromId === "k" && toId === "f") return "°F = (K − 273.15) × 9/5 + 32";
        return "";
    }

    // Linear
    if (fromId === toId) return "1 : 1";

    // Use "X unit = Y unit" style for large/small numbers
    const oneFromInTo = convertValue(category, fromId, toId, 1);
    const oneToInFrom = convertValue(category, toId, fromId, 1);

    // Pick the more readable direction
    const fromShort = fromUnit.label.split(" (")[1]?.replace(")", "") || fromUnit.id;
    const toShort = toUnit.label.split(" (")[1]?.replace(")", "") || toUnit.id;

    if (Math.abs(oneFromInTo) >= 0.01 && Math.abs(oneFromInTo) < 1e6) {
        return `1 ${fromShort} = ${formatNumber(oneFromInTo)} ${toShort}`;
    }
    return `1 ${toShort} = ${formatNumber(oneToInFrom)} ${fromShort}`;
}

/* ------------------------------------------------------------------ */
/*  MAIN COMPONENT                                                     */
/* ------------------------------------------------------------------ */

export default function UnitConverter() {
    const [categoryId, setCategoryId] = useState("length");
    const [fromId, setFromId] = useState("m");
    const [toId, setToId] = useState("ft");
    const [inputValue, setInputValue] = useState("1");
    const [copied, setCopied] = useState(false);
    const [message, setMessage] = useState(null);

    const messageTimeoutRef = React.useRef(null);

    const category = useMemo(
        () => CATEGORIES.find((c) => c.id === categoryId) || CATEGORIES[0],
        [categoryId]
    );

    const showMessage = useCallback((type, text) => {
        if (messageTimeoutRef.current) clearTimeout(messageTimeoutRef.current);
        setMessage({ type, text });
        messageTimeoutRef.current = setTimeout(() => {
            setMessage(null);
            messageTimeoutRef.current = null;
        }, 2500);
    }, []);

    /* ---------------- Handle category change ---------------- */
    const handleCategoryChange = useCallback((newCategoryId) => {
        const newCategory = CATEGORIES.find((c) => c.id === newCategoryId);
        if (!newCategory) return;
        setCategoryId(newCategoryId);
        setFromId(newCategory.units[0].id);
        setToId(newCategory.units[1]?.id || newCategory.units[0].id);
        setInputValue("1");
        setCopied(false);
    }, []);

    /* ---------------- Swap ---------------- */
    const handleSwap = useCallback(() => {
        setFromId(toId);
        setToId(fromId);
        setCopied(false);
    }, [fromId, toId]);

    /* ---------------- Reset ---------------- */
    const handleReset = useCallback(() => {
        const firstCat = CATEGORIES[0];
        setCategoryId(firstCat.id);
        setFromId(firstCat.units[0].id);
        setToId(firstCat.units[1].id);
        setInputValue("1");
        setCopied(false);
        showMessage("success", "Reset to defaults");
    }, [showMessage]);

    /* ---------------- Live conversion ---------------- */
    const parsedInput = useMemo(() => {
        if (inputValue.trim() === "") return { value: null, error: null };
        const num = Number(inputValue);
        if (isNaN(num)) return { value: null, error: "Please enter a valid number." };
        return { value: num, error: null };
    }, [inputValue]);

    const result = useMemo(() => {
        if (parsedInput.value === null) return null;
        const converted = convertValue(category, fromId, toId, parsedInput.value);
        if (isNaN(converted)) return null;
        return converted;
    }, [parsedInput, category, fromId, toId]);

    const formula = useMemo(
        () => getFormula(category, fromId, toId),
        [category, fromId, toId]
    );

    const formattedResult = result !== null ? formatNumber(result) : "";

    /* ---------------- Copy result ---------------- */
    const handleCopy = useCallback(async () => {
        if (parsedInput.error) {
            showMessage("error", parsedInput.error);
            return;
        }
        if (result === null || formattedResult === "") {
            showMessage("error", "No result to copy. Enter a value first.");
            return;
        }

        const textToCopy = formattedResult.replace(/,/g, "");

        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(textToCopy);
            } else {
                const textarea = document.createElement("textarea");
                textarea.value = textToCopy;
                textarea.style.position = "fixed";
                textarea.style.opacity = "0";
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand("copy");
                document.body.removeChild(textarea);
            }
            setCopied(true);
            showMessage("success", "Result copied to clipboard!");
            setTimeout(() => setCopied(false), 1800);
        } catch (err) {
            console.error(err);
            showMessage("error", "Failed to copy. Please try manually.");
        }
    }, [parsedInput, result, formattedResult, showMessage]);

    const fromUnit = category.units.find((u) => u.id === fromId);
    const toUnit = category.units.find((u) => u.id === toId);

    return (
        <div className="w-full">
            {/* Header */}
            <div className="text-center mb-8 lg:mb-12">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#7657F6]/8 border border-[#7657F6]/15 mb-4">
                    <Calculator className="w-3.5 h-3.5 text-[#7657F6]" />
                    <span className="text-xs font-semibold text-[#7657F6] uppercase tracking-wider">
                        Unit Converter
                    </span>
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#20213A] mb-3">
                    Convert units{" "}
                    <span className="bg-gradient-to-r from-[#7657F6] to-[#A78BFA] bg-clip-text text-transparent">
                        instantly
                    </span>
                </h1>
                <p className="text-base sm:text-lg text-[#20213A]/55 max-w-2xl mx-auto">
                    Convert between length, weight, temperature, volume, area and data
                    storage units with accurate formulas.
                </p>
            </div>

            {/* Category Tabs */}
            <div className="mb-6">
                <div className="flex flex-wrap gap-2 justify-center">
                    {CATEGORIES.map((cat) => {
                        const Icon = cat.icon;
                        const active = categoryId === cat.id;
                        return (
                            <button
                                key={cat.id}
                                type="button"
                                onClick={() => handleCategoryChange(cat.id)}
                                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 border ${active
                                        ? "bg-gradient-to-r from-[#7657F6] to-[#A78BFA] text-white border-transparent shadow-lg shadow-[#7657F6]/30"
                                        : "bg-white text-[#20213A]/70 border-[#7657F6]/10 hover:border-[#7657F6]/30 hover:text-[#7657F6] hover:shadow-md hover:shadow-[#7657F6]/10"
                                    }`}
                            >
                                <Icon
                                    className="w-4 h-4"
                                    style={{ color: active ? "#fff" : "#7657F6" }}
                                />
                                {cat.name}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Converter Card */}
            <div className="bg-white rounded-2xl p-5 sm:p-6 lg:p-8 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]">
                {/* Input and Output rows */}
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-4 items-start">
                    {/* FROM side */}
                    <div>
                        <label
                            htmlFor="from-value"
                            className="block text-xs font-semibold text-[#20213A]/50 uppercase tracking-wider mb-2"
                        >
                            From
                        </label>
                        <div className="space-y-3">
                            <input
                                id="from-value"
                                type="number"
                                inputMode="decimal"
                                value={inputValue}
                                onChange={(e) => {
                                    setInputValue(e.target.value);
                                    setCopied(false);
                                }}
                                placeholder="Enter value"
                                className="w-full rounded-xl border border-[#7657F6]/15 bg-[#F8F7FF] px-4 py-3 text-base font-semibold text-[#20213A] outline-none focus:border-[#7657F6]/40 focus:bg-white transition-colors"
                            />
                            <select
                                id="from-unit"
                                value={fromId}
                                onChange={(e) => {
                                    setFromId(e.target.value);
                                    setCopied(false);
                                }}
                                className="w-full rounded-xl border border-[#7657F6]/15 bg-[#F8F7FF] px-4 py-3 text-sm font-semibold text-[#20213A] outline-none focus:border-[#7657F6]/40 focus:bg-white transition-colors cursor-pointer"
                                aria-label="From unit"
                            >
                                {category.units.map((unit) => (
                                    <option key={unit.id} value={unit.id}>
                                        {unit.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Swap Button */}
                    <div className="flex items-center justify-center lg:pt-8">
                        <button
                            type="button"
                            onClick={handleSwap}
                            aria-label="Swap units"
                            className="w-11 h-11 rounded-xl bg-[#F8F7FF] hover:bg-[#7657F6] text-[#7657F6] hover:text-white border border-[#7657F6]/15 hover:border-transparent flex items-center justify-center transition-all duration-200 shadow-sm hover:shadow-lg hover:shadow-[#7657F6]/30"
                            title="Swap units"
                        >
                            <ArrowLeftRight className="w-5 h-5" />
                        </button>
                    </div>

                    {/* TO side */}
                    <div>
                        <label
                            htmlFor="to-value"
                            className="block text-xs font-semibold text-[#20213A]/50 uppercase tracking-wider mb-2"
                        >
                            To
                        </label>
                        <div className="space-y-3">
                            <div
                                id="to-value"
                                className={`w-full rounded-xl border px-4 py-3 text-base font-semibold transition-colors ${parsedInput.error
                                        ? "border-red-300 bg-red-50 text-red-700"
                                        : "border-[#7657F6]/25 bg-gradient-to-r from-[#7657F6]/8 to-[#A78BFA]/8 text-[#7657F6]"
                                    }`}
                                aria-live="polite"
                            >
                                {parsedInput.error
                                    ? "Invalid input"
                                    : result === null
                                        ? "—"
                                        : formattedResult}
                            </div>
                            <select
                                id="to-unit"
                                value={toId}
                                onChange={(e) => {
                                    setToId(e.target.value);
                                    setCopied(false);
                                }}
                                className="w-full rounded-xl border border-[#7657F6]/15 bg-[#F8F7FF] px-4 py-3 text-sm font-semibold text-[#20213A] outline-none focus:border-[#7657F6]/40 focus:bg-white transition-colors cursor-pointer"
                                aria-label="To unit"
                            >
                                {category.units.map((unit) => (
                                    <option key={unit.id} value={unit.id}>
                                        {unit.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Validation error */}
                {parsedInput.error && (
                    <div className="mt-4 flex items-start gap-2 px-4 py-3 rounded-xl bg-red-50 border border-red-200">
                        <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                        <p className="text-sm text-red-800 font-medium">
                            {parsedInput.error}
                        </p>
                    </div>
                )}

                {/* Result summary */}
                {!parsedInput.error && result !== null && (
                    <div className="mt-5 p-4 rounded-xl bg-[#F8F7FF] border border-[#7657F6]/10">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#20213A]/50 uppercase tracking-wider mb-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-[#7657F6]" />
                            Result
                        </div>
                        <div className="flex flex-wrap items-baseline gap-2 text-base sm:text-lg">
                            <span className="font-semibold text-[#20213A]">
                                {formatNumber(parsedInput.value)} {fromUnit?.label}
                            </span>
                            <ArrowRight className="w-4 h-4 text-[#7657F6] inline" />
                            <span className="font-bold text-[#7657F6]">
                                {formattedResult} {toUnit?.label}
                            </span>
                        </div>
                    </div>
                )}

                {/* Formula / rate */}
                {formula && (
                    <div className="mt-4 flex items-start gap-2 px-4 py-3 rounded-xl bg-[#7657F6]/5 border border-[#7657F6]/15">
                        <Info className="w-4 h-4 text-[#7657F6] shrink-0 mt-0.5" />
                        <div>
                            <p className="text-xs font-semibold text-[#20213A]/50 uppercase tracking-wider mb-0.5">
                                Conversion rate / formula
                            </p>
                            <p className="text-sm font-semibold text-[#20213A] font-mono">
                                {formula}
                            </p>
                        </div>
                    </div>
                )}

                {/* Action buttons */}
                <div className="mt-6 flex flex-wrap gap-3">
                    <button
                        type="button"
                        onClick={handleCopy}
                        disabled={result === null || !!parsedInput.error}
                        className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed ${copied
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
                                Copy Result
                            </>
                        )}
                    </button>

                    <button
                        type="button"
                        onClick={handleReset}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white text-[#20213A] text-sm font-semibold border border-[#7657F6]/15 hover:border-[#7657F6]/30 hover:bg-[#F8F7FF] transition-colors"
                    >
                        <RotateCcw className="w-4 h-4" />
                        Reset
                    </button>
                </div>
            </div>

            {/* Quick reference for the active category */}
            <div className="mt-6 bg-white rounded-2xl p-5 sm:p-6 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]">
                <div className="flex items-center gap-2 mb-4">
                    {category.icon && (
                        <category.icon className="w-4 h-4 text-[#7657F6]" />
                    )}
                    <h2 className="text-sm font-bold text-[#20213A] uppercase tracking-wider">
                        {category.name} Units
                    </h2>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                    {category.units.map((unit) => {
                        const isFrom = unit.id === fromId;
                        const isTo = unit.id === toId;
                        return (
                            <div
                                key={unit.id}
                                className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${isFrom && isTo
                                        ? "bg-[#7657F6] text-white border-transparent"
                                        : isFrom
                                            ? "bg-[#7657F6]/10 text-[#7657F6] border-[#7657F6]/25"
                                            : isTo
                                                ? "bg-[#A78BFA]/10 text-[#7657F6] border-[#A78BFA]/25"
                                                : "bg-[#F8F7FF] text-[#20213A]/70 border-[#7657F6]/8"
                                    }`}
                            >
                                {unit.label}
                            </div>
                        );
                    })}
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