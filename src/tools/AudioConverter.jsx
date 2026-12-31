import React, { useState, useCallback, useRef, useEffect } from "react";
import {
    Music,
    Upload,
    Download,
    RotateCcw,
    Trash2,
    Play,
    AlertCircle,
    CheckCircle2,
    Loader2,
    Sparkles,
    Clock,
    HardDrive,
    FileAudio,
    Info,
    Volume2,
} from "lucide-react";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile, toBlobURL } from "@ffmpeg/util";

/* ------------------------------------------------------------------ */
/*  CONSTANTS                                                          */
/* ------------------------------------------------------------------ */

const ACCEPTED_TYPES = [
    "audio/mpeg",
    "audio/wav",
    "audio/ogg",
    "audio/mp4",
    "audio/x-m4a",
    "audio/webm",
];

const ACCEPTED_EXTENSIONS = [".mp3", ".wav", ".ogg", ".m4a", ".webm"];

const OUTPUT_FORMATS = [
    { id: "wav", label: "WAV", mime: "audio/wav", ext: ".wav" },
    { id: "mp3", label: "MP3", mime: "audio/mpeg", ext: ".mp3" },
    { id: "ogg", label: "OGG", mime: "audio/ogg", ext: ".ogg" },
];

// Use ESM distribution for Vite compatibility
const FFMPEG_CORE_BASE =
    "https://unpkg.com/@ffmpeg/core@0.12.10/dist/esm";

/* ------------------------------------------------------------------ */
/*  HELPERS                                                            */
/* ------------------------------------------------------------------ */

function formatBytes(bytes) {
    if (!bytes && bytes !== 0) return "—";
    if (bytes === 0) return "0 B";
    const units = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

function formatDuration(seconds) {
    if (!isFinite(seconds) || seconds < 0) return "—";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
}

function getExtension(name) {
    const match = (name || "").match(/\.[^.]+$/);
    return match ? match[0].toLowerCase() : "";
}

function getFormatLabel(file) {
    const ext = getExtension(file.name);
    if (ext) return ext.replace(".", "").toUpperCase();
    if (file.type === "audio/mpeg") return "MP3";
    if (file.type === "audio/wav") return "WAV";
    if (file.type === "audio/ogg") return "OGG";
    if (file.type === "audio/mp4" || file.type === "audio/x-m4a") return "M4A";
    if (file.type === "audio/webm") return "WEBM";
    return "Unknown";
}

function isValidAudioFile(file) {
    if (!file) return false;
    if (ACCEPTED_TYPES.includes(file.type)) return true;
    const ext = getExtension(file.name);
    return ACCEPTED_EXTENSIONS.includes(ext);
}

/* ------------------------------------------------------------------ */
/*  MAIN COMPONENT                                                     */
/* ------------------------------------------------------------------ */

export default function AudioConverter() {
    const [audioFile, setAudioFile] = useState(null);
    const [audioUrl, setAudioUrl] = useState("");
    const [duration, setDuration] = useState(0);
    const [fileSize, setFileSize] = useState(0);

    const [outputFormat, setOutputFormat] = useState("mp3");
    const [isDragging, setIsDragging] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [progress, setProgress] = useState(0);
    const [error, setError] = useState("");
    const [message, setMessage] = useState(null);
    const [convertedUrl, setConvertedUrl] = useState("");
    const [convertedSize, setConvertedSize] = useState(0);
    const [convertedBlob, setConvertedBlob] = useState(null);

    const [ffmpegLoaded, setFfmpegLoaded] = useState(false);
    const [ffmpegLoading, setFfmpegLoading] = useState(false);

    const audioRef = useRef(null);
    const fileInputRef = useRef(null);
    const ffmpegRef = useRef(null);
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

    /* ---------------- Cleanup ---------------- */
    useEffect(() => {
        return () => {
            if (audioUrl) URL.revokeObjectURL(audioUrl);
            if (convertedUrl) URL.revokeObjectURL(convertedUrl);
        };
    }, [audioUrl, convertedUrl]);

    /* ---------------- Load FFmpeg ---------------- */
    const loadFFmpeg = useCallback(async () => {
        if (ffmpegLoaded || ffmpegLoading) return;
        setFfmpegLoading(true);
        setError("");

        try {
            const ffmpeg = new FFmpeg();
            ffmpegRef.current = ffmpeg;

            ffmpeg.on("log", ({ message: logMsg }) => {
                if (logMsg.includes("Error") || logMsg.includes("error")) {
                    console.warn("[ffmpeg]", logMsg);
                }
            });

            ffmpeg.on("progress", ({ progress: p }) => {
                if (isFinite(p) && p >= 0) {
                    setProgress(Math.min(100, Math.round(p * 100)));
                }
            });

            await ffmpeg.load({
                coreURL: await toBlobURL(
                    `${FFMPEG_CORE_BASE}/ffmpeg-core.js`,
                    "text/javascript"
                ),
                wasmURL: await toBlobURL(
                    `${FFMPEG_CORE_BASE}/ffmpeg-core.wasm`,
                    "application/wasm"
                ),
            });

            setFfmpegLoaded(true);
            showMessage("success", "Audio engine loaded (~31 MB)");
        } catch (err) {
            console.error("FFmpeg load error:", err);
            setError(
                "Failed to load the audio processing engine. Check your internet connection and try again."
            );
        } finally {
            setFfmpegLoading(false);
        }
    }, [ffmpegLoaded, ffmpegLoading, showMessage]);

    /* ---------------- Handle file ---------------- */
    const handleFile = useCallback(
        async (file) => {
            setError("");
            if (!file) return;

            if (!isValidAudioFile(file)) {
                setError(
                    "Invalid file type. Please upload an MP3, WAV, OGG, M4A or WebM audio file."
                );
                return;
            }

            try {
                if (audioUrl) URL.revokeObjectURL(audioUrl);
                if (convertedUrl) URL.revokeObjectURL(convertedUrl);

                const objectUrl = URL.createObjectURL(file);
                setAudioFile(file);
                setAudioUrl(objectUrl);
                setFileSize(file.size);
                setConvertedUrl("");
                setConvertedBlob(null);
                setConvertedSize(0);
                setProgress(0);

                const tempAudio = document.createElement("audio");
                tempAudio.preload = "metadata";
                tempAudio.onloadedmetadata = () => {
                    setDuration(tempAudio.duration || 0);
                    URL.revokeObjectURL(tempAudio.src);
                };
                tempAudio.onerror = () => {
                    setDuration(0);
                    URL.revokeObjectURL(tempAudio.src);
                };
                tempAudio.src = objectUrl;

                showMessage("success", "Audio loaded. Select output format and convert.");
            } catch (err) {
                console.error(err);
                setError("Failed to load the audio file.");
            }
        },
        [audioUrl, convertedUrl, showMessage]
    );

    /* ---------------- File input ---------------- */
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

    /* ---------------- Convert ---------------- */
    const handleConvert = useCallback(async () => {
        if (!audioFile) {
            setError("Please upload an audio file first.");
            return;
        }

        if (!ffmpegLoaded) {
            setError("Audio engine is not loaded yet. Click 'Load Engine' first.");
            return;
        }

        setError("");
        setIsProcessing(true);
        setProgress(0);

        const ffmpeg = ffmpegRef.current;
        const inputExt = getExtension(audioFile.name) || ".mp3";
        const inputName = `input${inputExt}`;
        const format = OUTPUT_FORMATS.find((f) => f.id === outputFormat);
        const outputName = `output${format.ext}`;

        try {
            await ffmpeg.writeFile(inputName, await fetchFile(audioFile));

            let args;

            if (outputFormat === "mp3") {
                args = [
                    "-i",
                    inputName,
                    "-codec:a",
                    "libmp3lame",
                    "-q:a",
                    "2",
                    outputName,
                ];
            } else if (outputFormat === "wav") {
                args = [
                    "-i",
                    inputName,
                    "-codec:a",
                    "pcm_s16le",
                    outputName,
                ];
            } else if (outputFormat === "ogg") {
                args = [
                    "-i",
                    inputName,
                    "-codec:a",
                    "libvorbis",
                    "-q:a",
                    "4",
                    outputName,
                ];
            } else {
                throw new Error("Unsupported output format.");
            }

            await ffmpeg.exec(args);

            const data = await ffmpeg.readFile(outputName);
            const blob = new Blob([data.buffer], { type: format.mime });

            if (convertedUrl) URL.revokeObjectURL(convertedUrl);
            const url = URL.createObjectURL(blob);
            setConvertedUrl(url);
            setConvertedBlob(blob);
            setConvertedSize(blob.size);

            showMessage(
                "success",
                `Converted to ${format.label} successfully!`
            );
        } catch (err) {
            console.error("Conversion error:", err);
            setError(
                `Failed to convert to ${format.label}. The codec may be unsupported or the file may be corrupted.`
            );
        } finally {
            setIsProcessing(false);
            setProgress(0);

            try {
                await ffmpeg.deleteFile(inputName);
                await ffmpeg.deleteFile(outputName);
            } catch {
                // ignore cleanup errors
            }
        }
    }, [
        audioFile,
        outputFormat,
        ffmpegLoaded,
        convertedUrl,
        showMessage,
    ]);

    /* ---------------- Download ---------------- */
    const handleDownload = useCallback(() => {
        if (!convertedUrl || !convertedBlob) {
            setError("No converted audio to download. Convert a file first.");
            return;
        }

        try {
            const format = OUTPUT_FORMATS.find((f) => f.id === outputFormat);
            const baseName = (audioFile?.name || "audio").replace(/\.[^.]+$/, "");
            const link = document.createElement("a");
            link.href = convertedUrl;
            link.download = `${baseName}-converted${format.ext}`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            showMessage("success", "Converted audio downloaded.");
        } catch (err) {
            console.error(err);
            setError("Failed to download. Please try again.");
        }
    }, [convertedUrl, convertedBlob, audioFile, outputFormat, showMessage]);

    /* ---------------- Reset ---------------- */
    const handleReset = useCallback(() => {
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        if (convertedUrl) URL.revokeObjectURL(convertedUrl);
        setAudioFile(null);
        setAudioUrl("");
        setDuration(0);
        setFileSize(0);
        setConvertedUrl("");
        setConvertedBlob(null);
        setConvertedSize(0);
        setError("");
        setProgress(0);
        setOutputFormat("mp3");
        if (fileInputRef.current) fileInputRef.current.value = "";
        showMessage("success", "Reset complete.");
    }, [audioUrl, convertedUrl, showMessage]);

    /* ---------------- Remove ---------------- */
    const handleRemove = useCallback(() => {
        handleReset();
        showMessage("success", "Audio removed.");
    }, [handleReset, showMessage]);

    return (
        <div className="w-full">
            {/* Header */}
            <div className="text-center mb-8 lg:mb-12">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#7657F6]/8 border border-[#7657F6]/15 mb-4">
                    <Music className="w-3.5 h-3.5 text-[#7657F6]" />
                    <span className="text-xs font-semibold text-[#7657F6] uppercase tracking-wider">
                        Audio Converter
                    </span>
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#20213A] mb-3">
                    Convert audio{" "}
                    <span className="bg-gradient-to-r from-[#7657F6] to-[#A78BFA] bg-clip-text text-transparent">
                        between formats
                    </span>
                </h1>
                <p className="text-base sm:text-lg text-[#20213A]/55 max-w-2xl mx-auto">
                    Upload an audio file and convert it to WAV, MP3 or OGG. Everything
                    runs locally in your browser — your audio never leaves your device.
                </p>
            </div>

            {/* FFmpeg Engine Status */}
            <div className="mb-6 bg-white rounded-2xl p-4 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center ${ffmpegLoaded
                                    ? "bg-emerald-100 text-emerald-600"
                                    : "bg-[#7657F6]/10 text-[#7657F6]"
                                }`}
                        >
                            {ffmpegLoading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : ffmpegLoaded ? (
                                <CheckCircle2 className="w-5 h-5" />
                            ) : (
                                <Volume2 className="w-5 h-5" />
                            )}
                        </div>
                        <div>
                            <p className="text-sm font-bold text-[#20213A]">
                                {ffmpegLoaded
                                    ? "Audio Engine Ready"
                                    : ffmpegLoading
                                        ? "Loading Audio Engine..."
                                        : "Audio Engine Not Loaded"}
                            </p>
                            <p className="text-xs text-[#20213A]/50">
                                {ffmpegLoaded
                                    ? "Ready to convert audio locally"
                                    : ffmpegLoading
                                        ? "Downloading ~31 MB core (first time only)"
                                        : "Required for MP3/OGG encoding. Click to load."}
                            </p>
                        </div>
                    </div>
                    {!ffmpegLoaded && !ffmpegLoading && (
                        <button
                            type="button"
                            onClick={loadFFmpeg}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#7657F6] to-[#A78BFA] text-white text-sm font-semibold shadow-lg shadow-[#7657F6]/30 hover:shadow-[#7657F6]/50 transition-shadow"
                        >
                            <Volume2 className="w-4 h-4" />
                            Load Engine
                        </button>
                    )}
                </div>
            </div>

            {/* Upload Zone */}
            {!audioFile && (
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
                                ? "Drop your audio here"
                                : "Drag & drop an audio file, or click to browse"}
                        </p>
                        <p className="text-sm text-[#20213A]/50 mt-1">
                            Supports MP3, WAV, OGG, M4A and WebM
                        </p>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[#20213A]/40">
                        <Info className="w-3.5 h-3.5" />
                        <span>Audio is processed locally — never uploaded</span>
                    </div>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="audio/mpeg,audio/wav,audio/ogg,audio/mp4,audio/x-m4a,audio/webm,.mp3,.wav,.ogg,.m4a,.webm"
                        onChange={handleFileInputChange}
                        className="hidden"
                        aria-label="Upload audio"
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
            {audioFile && (
                <div className="mt-6 lg:mt-8 space-y-6">
                    {/* Audio Info Stats */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
                        <div className="bg-white rounded-2xl p-4 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]">
                            <div className="flex items-center gap-2 mb-1">
                                <FileAudio className="w-3.5 h-3.5 text-[#7657F6]" />
                                <p className="text-[10px] font-semibold text-[#20213A]/45 uppercase tracking-wider">
                                    Format
                                </p>
                            </div>
                            <p className="text-lg font-bold text-[#20213A]">
                                {getFormatLabel(audioFile)}
                            </p>
                        </div>
                        <div className="bg-white rounded-2xl p-4 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]">
                            <div className="flex items-center gap-2 mb-1">
                                <HardDrive className="w-3.5 h-3.5 text-[#7657F6]" />
                                <p className="text-[10px] font-semibold text-[#20213A]/45 uppercase tracking-wider">
                                    File Size
                                </p>
                            </div>
                            <p className="text-lg font-bold text-[#20213A]">
                                {formatBytes(fileSize)}
                            </p>
                        </div>
                        <div className="bg-white rounded-2xl p-4 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]">
                            <div className="flex items-center gap-2 mb-1">
                                <Clock className="w-3.5 h-3.5 text-[#7657F6]" />
                                <p className="text-[10px] font-semibold text-[#20213A]/45 uppercase tracking-wider">
                                    Duration
                                </p>
                            </div>
                            <p className="text-lg font-bold text-[#20213A]">
                                {formatDuration(duration)}
                            </p>
                        </div>
                        <div className="bg-white rounded-2xl p-4 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]">
                            <div className="flex items-center gap-2 mb-1">
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#7657F6]" />
                                <p className="text-[10px] font-semibold text-[#20213A]/45 uppercase tracking-wider">
                                    Converted
                                </p>
                            </div>
                            <p className="text-lg font-bold text-[#7657F6]">
                                {convertedSize ? formatBytes(convertedSize) : "—"}
                            </p>
                        </div>
                    </div>

                    {/* Audio Preview */}
                    <div className="bg-white rounded-2xl p-5 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-sm font-bold text-[#20213A] flex items-center gap-2">
                                <Play className="w-4 h-4 text-[#7657F6]" />
                                Audio Preview
                            </h2>
                            <span className="text-xs font-semibold text-[#20213A]/50 truncate max-w-[200px]">
                                {audioFile.name}
                            </span>
                        </div>
                        <div className="rounded-xl bg-[#F8F7FF] border border-[#7657F6]/10 p-4">
                            <audio
                                ref={audioRef}
                                src={audioUrl}
                                controls
                                className="w-full"
                                style={{ display: "block" }}
                            />
                        </div>
                    </div>

                    {/* Conversion Controls */}
                    <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]">
                        <div className="flex items-center gap-2 mb-5">
                            <Volume2 className="w-4 h-4 text-[#7657F6]" />
                            <h2 className="text-sm font-bold text-[#20213A] uppercase tracking-wider">
                                Conversion Settings
                            </h2>
                        </div>

                        {/* Output Format Selector */}
                        <div className="mb-5">
                            <p className="text-xs font-semibold text-[#20213A]/50 uppercase tracking-wider mb-2">
                                Output Format
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {OUTPUT_FORMATS.map((fmt) => {
                                    const active = outputFormat === fmt.id;
                                    return (
                                        <button
                                            key={fmt.id}
                                            type="button"
                                            onClick={() => setOutputFormat(fmt.id)}
                                            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 border ${active
                                                    ? "bg-gradient-to-r from-[#7657F6] to-[#A78BFA] text-white border-transparent shadow-lg shadow-[#7657F6]/30"
                                                    : "bg-[#F8F7FF] text-[#20213A]/70 border-[#7657F6]/10 hover:border-[#7657F6]/30 hover:text-[#7657F6]"
                                                }`}
                                        >
                                            {fmt.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Action buttons */}
                        <div className="flex flex-wrap gap-3">
                            <button
                                type="button"
                                onClick={handleConvert}
                                disabled={!ffmpegLoaded || isProcessing}
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7657F6] to-[#A78BFA] text-white text-sm font-semibold shadow-lg shadow-[#7657F6]/30 hover:shadow-[#7657F6]/50 transition-shadow disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                {isProcessing ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        Converting... {progress}%
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="w-4 h-4" />
                                        Convert Audio
                                    </>
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={handleDownload}
                                disabled={!convertedUrl || isProcessing}
                                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#20213A] text-sm font-semibold border border-[#7657F6]/15 hover:border-[#7657F6]/30 hover:bg-[#F8F7FF] transition-colors disabled:opacity-40"
                            >
                                <Download className="w-4 h-4" />
                                Download
                            </button>

                            <button
                                type="button"
                                onClick={handleReset}
                                disabled={isProcessing}
                                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#20213A] text-sm font-semibold border border-[#7657F6]/15 hover:border-[#7657F6]/30 hover:bg-[#F8F7FF] transition-colors disabled:opacity-40"
                            >
                                <RotateCcw className="w-4 h-4" />
                                Reset
                            </button>

                            <button
                                type="button"
                                onClick={handleRemove}
                                disabled={isProcessing}
                                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-red-600 text-sm font-semibold border border-red-200 hover:border-red-400 hover:bg-red-50 transition-colors disabled:opacity-40"
                            >
                                <Trash2 className="w-4 h-4" />
                                Remove
                            </button>
                        </div>

                        {/* Progress bar */}
                        {isProcessing && (
                            <div className="mt-4">
                                <div className="w-full h-2 rounded-full bg-[#F8F7FF] overflow-hidden">
                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-[#7657F6] to-[#A78BFA] transition-all duration-300"
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>
                                <p className="text-xs text-[#20213A]/50 mt-2 text-center">
                                    Processing audio... This may take a few moments.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Converted Result Preview */}
                    {convertedUrl && (
                        <div className="bg-white rounded-2xl p-5 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-sm font-bold text-[#20213A] flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                    Converted Result
                                </h2>
                                <button
                                    type="button"
                                    onClick={handleDownload}
                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#7657F6] to-[#A78BFA] text-white text-xs font-semibold shadow-lg shadow-[#7657F6]/30"
                                >
                                    <Download className="w-3.5 h-3.5" />
                                    Download Converted
                                </button>
                            </div>
                            <div className="rounded-xl bg-[#F8F7FF] border border-[#7657F6]/10 p-4">
                                <audio
                                    src={convertedUrl}
                                    controls
                                    className="w-full"
                                    style={{ display: "block" }}
                                />
                            </div>
                            <p className="mt-3 text-xs text-[#20213A]/50 text-center">
                                {formatBytes(convertedSize)} · {OUTPUT_FORMATS.find((f) => f.id === outputFormat)?.label}
                            </p>
                        </div>
                    )}

                    {/* Technical note */}
                    <div className="flex items-start gap-2 px-4 py-3 rounded-xl bg-[#7657F6]/5 border border-[#7657F6]/15">
                        <Info className="w-4 h-4 text-[#7657F6] shrink-0 mt-0.5" />
                        <div className="text-xs text-[#20213A]/60 space-y-1">
                            <p>
                                <strong className="text-[#20213A]">Note:</strong> MP3 and OGG
                                encoding use FFmpeg.wasm with libmp3lame/libvorbis. WAV uses
                                PCM encoding. All processing happens locally in your browser.
                            </p>
                            <p>
                                Some codecs (e.g., ALAC in M4A) may not be supported by the
                                browser or FFmpeg WASM. If conversion fails, try a different
                                input file.
                            </p>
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