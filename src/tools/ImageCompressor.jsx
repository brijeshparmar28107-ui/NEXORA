import React, { useState, useRef, useCallback, useEffect } from "react";
import {
    Image as ImageIcon,
    Upload,
    Download,
    RotateCcw,
    Trash2,
    CheckCircle2,
    AlertCircle,
    Loader2,
    Sparkles,
    Sliders,
    FileImage,
    ArrowRight,
    Info,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  HELPERS                                                            */
/* ------------------------------------------------------------------ */

const ACCEPTED_TYPES = [
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/webp",
];

const ACCEPTED_EXTENSIONS = [".png", ".jpg", ".jpeg", ".webp"];

function formatBytes(bytes) {
    if (!bytes && bytes !== 0) return "—";
    if (bytes === 0) return "0 B";
    const units = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    const value = bytes / Math.pow(1024, i);
    return `${value.toFixed(value >= 10 || i === 0 ? 0 : 1)} ${units[i]}`;
}

function getExtensionFromType(type) {
    if (type === "image/png") return "png";
    if (type === "image/webp") return "webp";
    return "jpg";
}

function isValidImageFile(file) {
    if (!file) return false;
    if (ACCEPTED_TYPES.includes(file.type)) return true;
    const name = (file.name || "").toLowerCase();
    return ACCEPTED_EXTENSIONS.some((ext) => name.endsWith(ext));
}

function loadImageFromFile(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("Failed to read the file."));
        reader.onload = () => {
            const img = new window.Image();
            img.onerror = () => reject(new Error("Failed to load the image."));
            img.onload = () => resolve(img);
            img.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

async function compressImage(file, quality) {
    const img = await loadImageFromFile(file);

    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth || img.width;
    canvas.height = img.naturalHeight || img.height;

    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable.");

    // Fill white background for transparent images converted to JPEG
    const isJpegOutput =
        file.type === "image/jpeg" ||
        file.type === "image/jpg" ||
        file.type === "";

    if (isJpegOutput) {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const mimeType =
        file.type === "image/png"
            ? "image/png"
            : file.type === "image/webp"
                ? "image/webp"
                : "image/jpeg";

    const dataUrl = canvas.toDataURL(mimeType, quality);

    const blob = await dataUrlToBlob(dataUrl);

    return {
        dataUrl,
        blob,
        width: canvas.width,
        height: canvas.height,
        mimeType,
    };
}

function dataUrlToBlob(dataUrl) {
    return new Promise((resolve, reject) => {
        try {
            const [header, base64] = dataUrl.split(",");
            const mimeMatch = header.match(/data:(.*?);/);
            const mime = mimeMatch ? mimeMatch[1] : "image/png";
            const binary = atob(base64);
            const len = binary.length;
            const buffer = new Uint8Array(len);
            for (let i = 0; i < len; i++) {
                buffer[i] = binary.charCodeAt(i);
            }
            resolve(new Blob([buffer], { type: mime }));
        } catch (err) {
            reject(err);
        }
    });
}

/* ------------------------------------------------------------------ */
/*  MAIN COMPONENT                                                     */
/* ------------------------------------------------------------------ */

export default function ImageCompressor() {
    const [originalFile, setOriginalFile] = useState(null);
    const [originalUrl, setOriginalUrl] = useState("");
    const [originalSize, setOriginalSize] = useState(0);
    const [originalDimensions, setOriginalDimensions] = useState(null);

    const [compressedUrl, setCompressedUrl] = useState("");
    const [compressedBlob, setCompressedBlob] = useState(null);
    const [compressedSize, setCompressedSize] = useState(0);
    const [compressedDimensions, setCompressedDimensions] = useState(null);

    const [quality, setQuality] = useState(80);
    const [isDragging, setIsDragging] = useState(false);
    const [isCompressing, setIsCompressing] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState(null);

    const fileInputRef = useRef(null);
    const messageTimeoutRef = useRef(null);

    /* Cleanup URLs on unmount */
    useEffect(() => {
        return () => {
            if (originalUrl) URL.revokeObjectURL(originalUrl);
            if (compressedUrl && compressedUrl.startsWith("blob:")) {
                URL.revokeObjectURL(compressedUrl);
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const showMessage = useCallback((type, text) => {
        if (messageTimeoutRef.current) clearTimeout(messageTimeoutRef.current);
        setMessage({ type, text });
        messageTimeoutRef.current = setTimeout(() => {
            setMessage(null);
            messageTimeoutRef.current = null;
        }, 2500);
    }, []);

    const resetAll = useCallback(() => {
        if (originalUrl) URL.revokeObjectURL(originalUrl);
        if (compressedUrl && compressedUrl.startsWith("blob:")) {
            URL.revokeObjectURL(compressedUrl);
        }
        setOriginalFile(null);
        setOriginalUrl("");
        setOriginalSize(0);
        setOriginalDimensions(null);
        setCompressedUrl("");
        setCompressedBlob(null);
        setCompressedSize(0);
        setCompressedDimensions(null);
        setError("");
        if (fileInputRef.current) fileInputRef.current.value = "";
    }, [originalUrl, compressedUrl]);

    const handleFile = useCallback(
        async (file) => {
            setError("");
            if (!file) return;

            if (!isValidImageFile(file)) {
                setError(
                    "Invalid file type. Please upload a PNG, JPG, JPEG or WebP image."
                );
                return;
            }

            try {
                // Clean previous URLs
                if (originalUrl) URL.revokeObjectURL(originalUrl);
                if (compressedUrl && compressedUrl.startsWith("blob:")) {
                    URL.revokeObjectURL(compressedUrl);
                }

                const objectUrl = URL.createObjectURL(file);
                setOriginalFile(file);
                setOriginalUrl(objectUrl);
                setOriginalSize(file.size);
                setCompressedUrl("");
                setCompressedBlob(null);
                setCompressedSize(0);
                setCompressedDimensions(null);

                // Get dimensions
                const img = await loadImageFromFile(file);
                setOriginalDimensions({
                    width: img.naturalWidth || img.width,
                    height: img.naturalHeight || img.height,
                });

                showMessage("success", "Image loaded. Adjust quality and compress.");
            } catch (err) {
                console.error(err);
                setError(err?.message || "Failed to load the image.");
                resetAll();
            }
        },
        [originalUrl, compressedUrl, showMessage, resetAll]
    );

    const handleFileInputChange = useCallback(
        (e) => {
            const file = e.target.files?.[0];
            handleFile(file);
        },
        [handleFile]
    );

    /* ---------------- Drag & drop ---------------- */
    const handleDragOver = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback(
        (e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsDragging(false);
            const file = e.dataTransfer?.files?.[0];
            handleFile(file);
        },
        [handleFile]
    );

    /* ---------------- Compress ---------------- */
    const handleCompress = useCallback(async () => {
        if (!originalFile) {
            setError("Please upload an image first.");
            return;
        }

        setError("");
        setIsCompressing(true);

        try {
            const result = await compressImage(originalFile, quality / 100);

            if (compressedUrl && compressedUrl.startsWith("blob:")) {
                URL.revokeObjectURL(compressedUrl);
            }

            setCompressedUrl(result.dataUrl);
            setCompressedBlob(result.blob);
            setCompressedSize(result.blob.size);
            setCompressedDimensions({
                width: result.width,
                height: result.height,
            });

            const saved = originalSize - result.blob.size;
            if (saved > 0) {
                showMessage(
                    "success",
                    `Compressed successfully! Saved ${formatBytes(saved)}.`
                );
            } else {
                showMessage(
                    "success",
                    "Compression complete. Try a lower quality for smaller size."
                );
            }
        } catch (err) {
            console.error(err);
            setError(err?.message || "Failed to compress the image.");
        } finally {
            setIsCompressing(false);
        }
    }, [originalFile, quality, originalSize, compressedUrl, showMessage]);

    /* ---------------- Download ---------------- */
    const handleDownload = useCallback(() => {
        if (!compressedUrl || !compressedBlob) {
            setError("Please compress an image first.");
            return;
        }

        try {
            const ext = getExtensionFromType(
                originalFile?.type || compressedBlob.type || "image/jpeg"
            );
            const baseName = (originalFile?.name || "image").replace(
                /\.[^.]+$/,
                ""
            );
            const link = document.createElement("a");
            link.href = compressedUrl;
            link.download = `${baseName}-compressed.${ext}`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            showMessage("success", "Compressed image downloaded.");
        } catch (err) {
            console.error(err);
            setError("Failed to download. Please try again.");
        }
    }, [compressedUrl, compressedBlob, originalFile, showMessage]);

    /* ---------------- Reset ---------------- */
    const handleReset = useCallback(() => {
        resetAll();
        setQuality(80);
        showMessage("success", "Reset complete.");
    }, [resetAll, showMessage]);

    /* ---------------- Remove image ---------------- */
    const handleRemove = useCallback(() => {
        resetAll();
        showMessage("success", "Image removed.");
    }, [resetAll, showMessage]);

    /* ---------------- Stats ---------------- */
    const savedBytes = originalSize - compressedSize;
    const savedPercent =
        originalSize > 0 && compressedSize > 0
            ? Math.round((savedBytes / originalSize) * 100)
            : 0;

    return (
        <div className="w-full">
            {/* Header */}
            <div className="text-center mb-8 lg:mb-12">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#7657F6]/8 border border-[#7657F6]/15 mb-4">
                    <ImageIcon className="w-3.5 h-3.5 text-[#7657F6]" />
                    <span className="text-xs font-semibold text-[#7657F6] uppercase tracking-wider">
                        Image Compressor
                    </span>
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#20213A] mb-3">
                    Compress images{" "}
                    <span className="bg-gradient-to-r from-[#7657F6] to-[#A78BFA] bg-clip-text text-transparent">
                        without losing quality
                    </span>
                </h1>
                <p className="text-base sm:text-lg text-[#20213A]/55 max-w-2xl mx-auto">
                    Upload PNG, JPG, JPEG or WebP images and compress them locally in your
                    browser. Fast, private, and free.
                </p>
            </div>

            {/* Upload / Drag & Drop Zone */}
            {!originalFile && (
                <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            fileInputRef.current?.click();
                        }
                    }}
                    className={`relative flex flex-col items-center justify-center gap-4 p-10 sm:p-16 rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer text-center ${isDragging
                            ? "border-[#7657F6] bg-[#7657F6]/10 shadow-lg shadow-[#7657F6]/20"
                            : "border-[#7657F6]/25 bg-white hover:border-[#7657F6]/50 hover:bg-[#7657F6]/5"
                        }`}
                >
                    <div
                        className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-300 ${isDragging
                                ? "bg-[#7657F6] text-white scale-110"
                                : "bg-[#7657F6]/10 text-[#7657F6]"
                            }`}
                    >
                        <Upload className="w-8 h-8" />
                    </div>
                    <div>
                        <p className="text-base sm:text-lg font-bold text-[#20213A]">
                            {isDragging
                                ? "Drop your image here"
                                : "Drag & drop an image, or click to browse"}
                        </p>
                        <p className="text-sm text-[#20213A]/50 mt-1">
                            Supports PNG, JPG, JPEG and WebP
                        </p>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[#20213A]/40">
                        <Info className="w-3.5 h-3.5" />
                        <span>Images never leave your device</span>
                    </div>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/jpg,image/webp,.png,.jpg,.jpeg,.webp"
                        onChange={handleFileInputChange}
                        className="hidden"
                        aria-label="Upload image"
                    />
                </div>
            )}

            {/* Error message */}
            {error && (
                <div className="mt-4 flex items-start gap-2 px-4 py-3 rounded-xl bg-red-50 border border-red-200">
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <p className="text-sm text-red-800 font-medium">{error}</p>
                </div>
            )}

            {/* Workspace */}
            {originalFile && (
                <div className="mt-6 lg:mt-8 space-y-6">
                    {/* Controls Card */}
                    <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]">
                        <div className="flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-6">
                            {/* Quality Slider */}
                            <div className="flex-1">
                                <div className="flex items-center justify-between mb-2">
                                    <label
                                        htmlFor="quality-slider"
                                        className="inline-flex items-center gap-2 text-sm font-bold text-[#20213A]"
                                    >
                                        <Sliders className="w-4 h-4 text-[#7657F6]" />
                                        Compression Quality
                                    </label>
                                    <span className="px-2.5 py-1 rounded-lg bg-[#7657F6]/10 text-[#7657F6] text-sm font-bold">
                                        {quality}%
                                    </span>
                                </div>
                                <input
                                    id="quality-slider"
                                    type="range"
                                    min={10}
                                    max={100}
                                    step={1}
                                    value={quality}
                                    onChange={(e) => setQuality(Number(e.target.value))}
                                    className="w-full accent-[#7657F6] cursor-pointer"
                                />
                                <div className="flex items-center justify-between mt-1 text-[10px] font-semibold text-[#20213A]/40 uppercase tracking-wider">
                                    <span>Smaller file</span>
                                    <span>Best quality</span>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex flex-wrap gap-2 lg:justify-end">
                                <button
                                    type="button"
                                    onClick={handleCompress}
                                    disabled={isCompressing}
                                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7657F6] to-[#A78BFA] text-white text-sm font-semibold shadow-lg shadow-[#7657F6]/30 hover:shadow-[#7657F6]/50 transition-shadow disabled:opacity-60 disabled:cursor-not-allowed"
                                >
                                    {isCompressing ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            Compressing...
                                        </>
                                    ) : (
                                        <>
                                            <Sparkles className="w-4 h-4" />
                                            Compress Image
                                        </>
                                    )}
                                </button>

                                <button
                                    type="button"
                                    onClick={handleDownload}
                                    disabled={!compressedBlob || isCompressing}
                                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#20213A] text-sm font-semibold border border-[#7657F6]/15 hover:border-[#7657F6]/30 hover:bg-[#F8F7FF] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    <Download className="w-4 h-4" />
                                    Download
                                </button>

                                <button
                                    type="button"
                                    onClick={handleReset}
                                    disabled={isCompressing}
                                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#20213A] text-sm font-semibold border border-[#7657F6]/15 hover:border-[#7657F6]/30 hover:bg-[#F8F7FF] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    <RotateCcw className="w-4 h-4" />
                                    Reset
                                </button>

                                <button
                                    type="button"
                                    onClick={handleRemove}
                                    disabled={isCompressing}
                                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-red-600 text-sm font-semibold border border-red-200 hover:border-red-400 hover:bg-red-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    <Trash2 className="w-4 h-4" />
                                    Remove
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Stats Bar */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
                        <div className="bg-white rounded-2xl p-4 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]">
                            <p className="text-[10px] font-semibold text-[#20213A]/45 uppercase tracking-wider mb-1">
                                Original Size
                            </p>
                            <p className="text-lg font-bold text-[#20213A]">
                                {formatBytes(originalSize)}
                            </p>
                            {originalDimensions && (
                                <p className="text-xs text-[#20213A]/50 mt-1">
                                    {originalDimensions.width} × {originalDimensions.height}px
                                </p>
                            )}
                        </div>
                        <div className="bg-white rounded-2xl p-4 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]">
                            <p className="text-[10px] font-semibold text-[#20213A]/45 uppercase tracking-wider mb-1">
                                Compressed Size
                            </p>
                            <p className="text-lg font-bold text-[#20213A]">
                                {compressedSize ? formatBytes(compressedSize) : "—"}
                            </p>
                            {compressedDimensions && (
                                <p className="text-xs text-[#20213A]/50 mt-1">
                                    {compressedDimensions.width} × {compressedDimensions.height}px
                                </p>
                            )}
                        </div>
                        <div className="bg-white rounded-2xl p-4 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]">
                            <p className="text-[10px] font-semibold text-[#20213A]/45 uppercase tracking-wider mb-1">
                                Saved
                            </p>
                            <p
                                className={`text-lg font-bold ${savedBytes > 0
                                        ? "text-emerald-600"
                                        : savedBytes < 0
                                            ? "text-red-600"
                                            : "text-[#20213A]"
                                    }`}
                            >
                                {compressedSize
                                    ? savedBytes > 0
                                        ? `-${formatBytes(savedBytes)}`
                                        : savedBytes < 0
                                            ? `+${formatBytes(Math.abs(savedBytes))}`
                                            : formatBytes(0)
                                    : "—"}
                            </p>
                        </div>
                        <div className="bg-white rounded-2xl p-4 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]">
                            <p className="text-[10px] font-semibold text-[#20213A]/45 uppercase tracking-wider mb-1">
                                Savings
                            </p>
                            <p
                                className={`text-lg font-bold ${savedPercent > 0
                                        ? "text-emerald-600"
                                        : savedPercent < 0
                                            ? "text-red-600"
                                            : "text-[#20213A]"
                                    }`}
                            >
                                {compressedSize ? `${savedPercent}%` : "—"}
                            </p>
                        </div>
                    </div>

                    {/* Preview Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Original Preview */}
                        <div className="bg-white rounded-2xl p-5 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-sm font-bold text-[#20213A] flex items-center gap-2">
                                    <FileImage className="w-4 h-4 text-[#7657F6]" />
                                    Original
                                </h2>
                                <span className="text-xs font-semibold text-[#20213A]/50">
                                    {formatBytes(originalSize)}
                                </span>
                            </div>
                            <div className="rounded-xl bg-[#F8F7FF] border border-[#7657F6]/10 p-3 flex items-center justify-center min-h-[240px]">
                                {originalUrl ? (
                                    <img
                                        src={originalUrl}
                                        alt="Original preview"
                                        className="max-h-[300px] max-w-full rounded-lg object-contain"
                                    />
                                ) : (
                                    <p className="text-sm text-[#20213A]/40">No preview</p>
                                )}
                            </div>
                            {originalFile && (
                                <p className="mt-3 text-xs text-[#20213A]/50 truncate">
                                    {originalFile.name}
                                </p>
                            )}
                        </div>

                        {/* Compressed Preview */}
                        <div className="bg-white rounded-2xl p-5 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-sm font-bold text-[#20213A] flex items-center gap-2">
                                    {compressedUrl ? (
                                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                    ) : (
                                        <ArrowRight className="w-4 h-4 text-[#7657F6]" />
                                    )}
                                    Compressed
                                </h2>
                                {compressedSize ? (
                                    <span className="text-xs font-semibold text-emerald-600">
                                        {formatBytes(compressedSize)}
                                    </span>
                                ) : (
                                    <span className="text-xs font-semibold text-[#20213A]/50">
                                        —
                                    </span>
                                )}
                            </div>
                            <div className="rounded-xl bg-[#F8F7FF] border border-[#7657F6]/10 p-3 flex items-center justify-center min-h-[240px]">
                                {compressedUrl ? (
                                    <img
                                        src={compressedUrl}
                                        alt="Compressed preview"
                                        className="max-h-[300px] max-w-full rounded-lg object-contain"
                                    />
                                ) : (
                                    <div className="text-center">
                                        <Loader2
                                            className={`w-8 h-8 text-[#7657F6]/40 mx-auto mb-2 ${isCompressing ? "animate-spin" : ""
                                                }`}
                                        />
                                        <p className="text-sm text-[#20213A]/40">
                                            {isCompressing
                                                ? "Compressing..."
                                                : "Click Compress Image to see the result"}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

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