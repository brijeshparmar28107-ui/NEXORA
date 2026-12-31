import React, { useState, useCallback, useRef, useEffect } from "react";
import {
    Video,
    Upload,
    Download,
    RotateCcw,
    Trash2,
    Play,
    Scissors,
    AlertCircle,
    CheckCircle2,
    Loader2,
    Sparkles,
    Clock,
    HardDrive,
    Monitor,
    Info,
} from "lucide-react";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile, toBlobURL } from "@ffmpeg/util";

/* ------------------------------------------------------------------ */
/*  CONSTANTS                                                          */
/* ------------------------------------------------------------------ */

const ACCEPTED_TYPES = ["video/mp4", "video/webm", "video/quicktime"];
const ACCEPTED_EXTENSIONS = [".mp4", ".webm", ".mov"];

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

function formatTime(seconds) {
    if (!isFinite(seconds) || seconds < 0) return "0:00";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 100);
    return `${m}:${s.toString().padStart(2, "0")}.${ms.toString().padStart(2, "0")}`;
}

function parseTimeInput(value) {
    // Accept "MM:SS" or "SS" or "HH:MM:SS"
    if (typeof value === "number") return value;
    const str = String(value).trim();
    if (!str) return NaN;
    const parts = str.split(":").map(Number);
    if (parts.some(isNaN)) return NaN;
    if (parts.length === 1) return parts[0];
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    return NaN;
}

function isValidVideoFile(file) {
    if (!file) return false;
    if (ACCEPTED_TYPES.includes(file.type)) return true;
    const name = (file.name || "").toLowerCase();
    return ACCEPTED_EXTENSIONS.some((ext) => name.endsWith(ext));
}

/* ------------------------------------------------------------------ */
/*  MAIN COMPONENT                                                     */
/* ------------------------------------------------------------------ */

export default function VideoTrimmer() {
    const [videoFile, setVideoFile] = useState(null);
    const [videoUrl, setVideoUrl] = useState("");
    const [duration, setDuration] = useState(0);
    const [resolution, setResolution] = useState(null);
    const [fileSize, setFileSize] = useState(0);

    const [startTime, setStartTime] = useState(0);
    const [endTime, setEndTime] = useState(0);

    const [isDragging, setIsDragging] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [progress, setProgress] = useState(0);
    const [error, setError] = useState("");
    const [message, setMessage] = useState(null);
    const [trimmedUrl, setTrimmedUrl] = useState("");
    const [ffmpegLoaded, setFfmpegLoaded] = useState(false);
    const [ffmpegLoading, setFfmpegLoading] = useState(false);

    const videoRef = useRef(null);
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
            if (videoUrl) URL.revokeObjectURL(videoUrl);
            if (trimmedUrl) URL.revokeObjectURL(trimmedUrl);
        };
    }, [videoUrl, trimmedUrl]);

    /* ---------------- Load FFmpeg ---------------- */
    const loadFFmpeg = useCallback(async () => {
        if (ffmpegLoaded || ffmpegLoading) return;
        setFfmpegLoading(true);
        setError("");

        try {
            const ffmpeg = new FFmpeg();
            ffmpegRef.current = ffmpeg;

            ffmpeg.on("log", ({ message: logMsg }) => {
                // Only log warnings/errors to reduce noise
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
            showMessage("success", "FFmpeg engine loaded (~31 MB)");
        } catch (err) {
            console.error("FFmpeg load error:", err);
            setError(
                "Failed to load the video processing engine. Check your internet connection and try again."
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

            if (!isValidVideoFile(file)) {
                setError(
                    "Invalid file type. Please upload an MP4, WebM, or MOV video."
                );
                return;
            }

            try {
                if (videoUrl) URL.revokeObjectURL(videoUrl);
                if (trimmedUrl) URL.revokeObjectURL(trimmedUrl);

                const objectUrl = URL.createObjectURL(file);
                setVideoFile(file);
                setVideoUrl(objectUrl);
                setFileSize(file.size);
                setTrimmedUrl("");
                setStartTime(0);
                setEndTime(0);
                setProgress(0);

                // Get metadata via a hidden video element
                const tempVideo = document.createElement("video");
                tempVideo.preload = "metadata";
                tempVideo.onloadedmetadata = () => {
                    setDuration(tempVideo.duration || 0);
                    setEndTime(tempVideo.duration || 0);
                    setResolution({
                        width: tempVideo.videoWidth,
                        height: tempVideo.videoHeight,
                    });
                    URL.revokeObjectURL(tempVideo.src);
                };
                tempVideo.onerror = () => {
                    setError("Failed to read video metadata. The file may be corrupted.");
                    URL.revokeObjectURL(tempVideo.src);
                };
                tempVideo.src = objectUrl;
            } catch (err) {
                console.error(err);
                setError("Failed to load the video.");
            }
        },
        [videoUrl, trimmedUrl]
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

    /* ---------------- Preview segment ---------------- */
    const handlePreviewSegment = useCallback(() => {
        const video = videoRef.current;
        if (!video || !duration) return;

        video.currentTime = startTime;
        video.play();

        const stopAt = endTime;
        const onTimeUpdate = () => {
            if (video.currentTime >= stopAt) {
                video.pause();
                video.removeEventListener("timeupdate", onTimeUpdate);
            }
        };
        video.addEventListener("timeupdate", onTimeUpdate);
    }, [startTime, endTime, duration]);

    /* ---------------- Validate trim range ---------------- */
    const validateRange = useCallback(() => {
        if (!videoFile) return "Please upload a video first.";
        if (endTime <= startTime) {
            return "End time must be greater than start time.";
        }
        if (startTime < 0 || endTime > duration) {
            return "Start and end times must be within the video duration.";
        }
        if (endTime - startTime < 0.1) {
            return "Selected segment is too short (minimum 0.1 seconds).";
        }
        return null;
    }, [videoFile, startTime, endTime, duration]);

    /* ---------------- Trim & export ---------------- */
    const handleTrim = useCallback(async () => {
        const validationError = validateRange();
        if (validationError) {
            setError(validationError);
            return;
        }

        if (!ffmpegLoaded) {
            setError("FFmpeg engine is not loaded yet. Click 'Load Engine' first.");
            return;
        }

        setError("");
        setIsProcessing(true);
        setProgress(0);

        const ffmpeg = ffmpegRef.current;
        const inputName = "input" + (videoFile.name.match(/\.[^.]+$/) || [".mp4"])[0];
        const outputName = "output" + (videoFile.name.match(/\.[^.]+$/) || [".mp4"])[0];

        try {
            await ffmpeg.writeFile(inputName, await fetchFile(videoFile));

            const trimDuration = endTime - startTime;

            // Use -c copy for fast, lossless trimming (cuts at keyframes)
            // For frame-accurate cuts, remove '-c', 'copy' and accept slower re-encode
            await ffmpeg.exec([
                "-ss",
                String(startTime),
                "-i",
                inputName,
                "-t",
                String(trimDuration),
                "-c",
                "copy",
                outputName,
            ]);

            const data = await ffmpeg.readFile(outputName);
            const blob = new Blob([data.buffer], {
                type: videoFile.type || "video/mp4",
            });

            if (trimmedUrl) URL.revokeObjectURL(trimmedUrl);
            const url = URL.createObjectURL(blob);
            setTrimmedUrl(url);

            showMessage("success", "Video trimmed successfully!");
        } catch (err) {
            console.error("Trim error:", err);
            setError(
                "Failed to trim the video. The codec may be unsupported or the file may be corrupted."
            );
        } finally {
            setIsProcessing(false);
            setProgress(0);

            // Clean up virtual files
            try {
                await ffmpeg.deleteFile(inputName);
                await ffmpeg.deleteFile(outputName);
            } catch {
                // ignore cleanup errors
            }
        }
    }, [videoFile, startTime, endTime, ffmpegLoaded, trimmedUrl, showMessage, validateRange]);

    /* ---------------- Download ---------------- */
    const handleDownload = useCallback(() => {
        if (!trimmedUrl) {
            setError("No trimmed video to download. Trim a video first.");
            return;
        }

        try {
            const ext = (videoFile?.name.match(/\.[^.]+$/) || [".mp4"])[0];
            const baseName = (videoFile?.name || "video").replace(/\.[^.]+$/, "");
            const link = document.createElement("a");
            link.href = trimmedUrl;
            link.download = `${baseName}-trimmed${ext}`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            showMessage("success", "Trimmed video downloaded.");
        } catch (err) {
            console.error(err);
            setError("Failed to download. Please try again.");
        }
    }, [trimmedUrl, videoFile, showMessage]);

    /* ---------------- Reset ---------------- */
    const handleReset = useCallback(() => {
        if (videoUrl) URL.revokeObjectURL(videoUrl);
        if (trimmedUrl) URL.revokeObjectURL(trimmedUrl);
        setVideoFile(null);
        setVideoUrl("");
        setDuration(0);
        setResolution(null);
        setFileSize(0);
        setStartTime(0);
        setEndTime(0);
        setTrimmedUrl("");
        setError("");
        setProgress(0);
        if (fileInputRef.current) fileInputRef.current.value = "";
        showMessage("success", "Reset complete.");
    }, [videoUrl, trimmedUrl, showMessage]);

    /* ---------------- Remove ---------------- */
    const handleRemove = useCallback(() => {
        handleReset();
        showMessage("success", "Video removed.");
    }, [handleReset, showMessage]);

    const clipDuration = Math.max(0, endTime - startTime);

    return (
        <div className="w-full">
            {/* Header */}
            <div className="text-center mb-8 lg:mb-12">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#7657F6]/8 border border-[#7657F6]/15 mb-4">
                    <Scissors className="w-3.5 h-3.5 text-[#7657F6]" />
                    <span className="text-xs font-semibold text-[#7657F6] uppercase tracking-wider">
                        Video Trimmer
                    </span>
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#20213A] mb-3">
                    Trim videos{" "}
                    <span className="bg-gradient-to-r from-[#7657F6] to-[#A78BFA] bg-clip-text text-transparent">
                        in your browser
                    </span>
                </h1>
                <p className="text-base sm:text-lg text-[#20213A]/55 max-w-2xl mx-auto">
                    Upload a video, select a segment, and download the trimmed clip.
                    Everything runs locally — your video never leaves your device.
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
                                <Scissors className="w-5 h-5" />
                            )}
                        </div>
                        <div>
                            <p className="text-sm font-bold text-[#20213A]">
                                {ffmpegLoaded
                                    ? "FFmpeg Engine Ready"
                                    : ffmpegLoading
                                        ? "Loading FFmpeg Engine..."
                                        : "FFmpeg Engine Not Loaded"}
                            </p>
                            <p className="text-xs text-[#20213A]/50">
                                {ffmpegLoaded
                                    ? "Ready to trim videos locally"
                                    : ffmpegLoading
                                        ? "Downloading ~31 MB core (first time only)"
                                        : "Required for trimming. Click to load."}
                            </p>
                        </div>
                    </div>
                    {!ffmpegLoaded && !ffmpegLoading && (
                        <button
                            type="button"
                            onClick={loadFFmpeg}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#7657F6] to-[#A78BFA] text-white text-sm font-semibold shadow-lg shadow-[#7657F6]/30 hover:shadow-[#7657F6]/50 transition-shadow"
                        >
                            <Scissors className="w-4 h-4" />
                            Load Engine
                        </button>
                    )}
                </div>
            </div>

            {/* Upload Zone */}
            {!videoFile && (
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
                        <Video className="w-8 h-8" />
                    </div>
                    <div>
                        <p className="text-base sm:text-lg font-bold text-[#20213A]">
                            {isDragging
                                ? "Drop your video here"
                                : "Drag & drop a video, or click to browse"}
                        </p>
                        <p className="text-sm text-[#20213A]/50 mt-1">
                            Supports MP4, WebM and MOV (browser-compatible codecs)
                        </p>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[#20213A]/40">
                        <Info className="w-3.5 h-3.5" />
                        <span>Videos are processed locally — never uploaded</span>
                    </div>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
                        onChange={handleFileInputChange}
                        className="hidden"
                        aria-label="Upload video"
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
            {videoFile && (
                <div className="mt-6 lg:mt-8 space-y-6">
                    {/* Video Info Stats */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
                        <div className="bg-white rounded-2xl p-4 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]">
                            <div className="flex items-center gap-2 mb-1">
                                <Clock className="w-3.5 h-3.5 text-[#7657F6]" />
                                <p className="text-[10px] font-semibold text-[#20213A]/45 uppercase tracking-wider">
                                    Duration
                                </p>
                            </div>
                            <p className="text-lg font-bold text-[#20213A]">
                                {formatTime(duration)}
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
                                <Monitor className="w-3.5 h-3.5 text-[#7657F6]" />
                                <p className="text-[10px] font-semibold text-[#20213A]/45 uppercase tracking-wider">
                                    Resolution
                                </p>
                            </div>
                            <p className="text-lg font-bold text-[#20213A]">
                                {resolution
                                    ? `${resolution.width}×${resolution.height}`
                                    : "—"}
                            </p>
                        </div>
                        <div className="bg-white rounded-2xl p-4 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]">
                            <div className="flex items-center gap-2 mb-1">
                                <Scissors className="w-3.5 h-3.5 text-[#7657F6]" />
                                <p className="text-[10px] font-semibold text-[#20213A]/45 uppercase tracking-wider">
                                    Clip Length
                                </p>
                            </div>
                            <p className="text-lg font-bold text-[#7657F6]">
                                {formatTime(clipDuration)}
                            </p>
                        </div>
                    </div>

                    {/* Video Preview */}
                    <div className="bg-white rounded-2xl p-5 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-sm font-bold text-[#20213A] flex items-center gap-2">
                                <Play className="w-4 h-4 text-[#7657F6]" />
                                Video Preview
                            </h2>
                            <span className="text-xs font-semibold text-[#20213A]/50 truncate max-w-[200px]">
                                {videoFile.name}
                            </span>
                        </div>
                        <div className="rounded-xl bg-[#20213A] overflow-hidden">
                            <video
                                ref={videoRef}
                                src={videoUrl}
                                controls
                                className="w-full max-h-[400px] mx-auto"
                                style={{ display: "block" }}
                            />
                        </div>
                    </div>

                    {/* Trim Controls */}
                    <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]">
                        <div className="flex items-center gap-2 mb-5">
                            <Scissors className="w-4 h-4 text-[#7657F6]" />
                            <h2 className="text-sm font-bold text-[#20213A] uppercase tracking-wider">
                                Trim Controls
                            </h2>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                            {/* Start Time */}
                            <div>
                                <label
                                    htmlFor="start-time"
                                    className="block text-xs font-semibold text-[#20213A]/50 uppercase tracking-wider mb-2"
                                >
                                    Start Time
                                </label>
                                <div className="flex items-center gap-2">
                                    <input
                                        id="start-time"
                                        type="range"
                                        min={0}
                                        max={duration || 0}
                                        step={0.1}
                                        value={startTime}
                                        onChange={(e) => {
                                            const val = Number(e.target.value);
                                            setStartTime(val);
                                            if (val >= endTime) setEndTime(Math.min(duration, val + 0.1));
                                        }}
                                        className="flex-1 accent-[#7657F6] cursor-pointer"
                                    />
                                    <span className="px-2.5 py-1 rounded-lg bg-[#7657F6]/10 text-[#7657F6] text-xs font-bold font-mono min-w-[70px] text-center">
                                        {formatTime(startTime)}
                                    </span>
                                </div>
                            </div>

                            {/* End Time */}
                            <div>
                                <label
                                    htmlFor="end-time"
                                    className="block text-xs font-semibold text-[#20213A]/50 uppercase tracking-wider mb-2"
                                >
                                    End Time
                                </label>
                                <div className="flex items-center gap-2">
                                    <input
                                        id="end-time"
                                        type="range"
                                        min={0}
                                        max={duration || 0}
                                        step={0.1}
                                        value={endTime}
                                        onChange={(e) => {
                                            const val = Number(e.target.value);
                                            setEndTime(val);
                                            if (val <= startTime) setStartTime(Math.max(0, val - 0.1));
                                        }}
                                        className="flex-1 accent-[#7657F6] cursor-pointer"
                                    />
                                    <span className="px-2.5 py-1 rounded-lg bg-[#7657F6]/10 text-[#7657F6] text-xs font-bold font-mono min-w-[70px] text-center">
                                        {formatTime(endTime)}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Timeline visualization */}
                        <div className="relative h-8 rounded-lg bg-[#F8F7FF] border border-[#7657F6]/10 overflow-hidden mb-4">
                            {duration > 0 && (
                                <>
                                    <div
                                        className="absolute top-0 bottom-0 bg-[#7657F6]/15 border-l-2 border-[#7657F6]"
                                        style={{
                                            left: `${(startTime / duration) * 100}%`,
                                        }}
                                    />
                                    <div
                                        className="absolute top-0 bottom-0 bg-[#7657F6]/30 border-r-2 border-[#7657F6]"
                                        style={{
                                            left: `${(startTime / duration) * 100}%`,
                                            width: `${((endTime - startTime) / duration) * 100}%`,
                                        }}
                                    />
                                </>
                            )}
                        </div>

                        {/* Clip duration display */}
                        <div className="flex items-center justify-between text-xs text-[#20213A]/50 mb-4">
                            <span>
                                Selected clip:{" "}
                                <span className="font-bold text-[#7657F6]">
                                    {formatTime(clipDuration)}
                                </span>
                            </span>
                            <span>
                                Total: <span className="font-bold">{formatTime(duration)}</span>
                            </span>
                        </div>

                        {/* Action buttons */}
                        <div className="flex flex-wrap gap-3">
                            <button
                                type="button"
                                onClick={handlePreviewSegment}
                                disabled={!duration || isProcessing}
                                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#20213A] text-sm font-semibold border border-[#7657F6]/15 hover:border-[#7657F6]/30 hover:bg-[#F8F7FF] transition-colors disabled:opacity-40"
                            >
                                <Play className="w-4 h-4" />
                                Preview Segment
                            </button>

                            <button
                                type="button"
                                onClick={handleTrim}
                                disabled={!ffmpegLoaded || isProcessing || !duration}
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7657F6] to-[#A78BFA] text-white text-sm font-semibold shadow-lg shadow-[#7657F6]/30 hover:shadow-[#7657F6]/50 transition-shadow disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                {isProcessing ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        Trimming... {progress}%
                                    </>
                                ) : (
                                    <>
                                        <Scissors className="w-4 h-4" />
                                        Trim Video
                                    </>
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={handleDownload}
                                disabled={!trimmedUrl || isProcessing}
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
                                    Processing video... This may take a few moments.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Trimmed Result Preview */}
                    {trimmedUrl && (
                        <div className="bg-white rounded-2xl p-5 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-sm font-bold text-[#20213A] flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                    Trimmed Result
                                </h2>
                                <button
                                    type="button"
                                    onClick={handleDownload}
                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#7657F6] to-[#A78BFA] text-white text-xs font-semibold shadow-lg shadow-[#7657F6]/30"
                                >
                                    <Download className="w-3.5 h-3.5" />
                                    Download Trimmed
                                </button>
                            </div>
                            <div className="rounded-xl bg-[#20213A] overflow-hidden">
                                <video
                                    src={trimmedUrl}
                                    controls
                                    className="w-full max-h-[300px] mx-auto"
                                    style={{ display: "block" }}
                                />
                            </div>
                        </div>
                    )}

                    {/* Browser compatibility note */}
                    <div className="flex items-start gap-2 px-4 py-3 rounded-xl bg-[#7657F6]/5 border border-[#7657F6]/15">
                        <Info className="w-4 h-4 text-[#7657F6] shrink-0 mt-0.5" />
                        <div className="text-xs text-[#20213A]/60 space-y-1">
                            <p>
                                <strong className="text-[#20213A]">Note:</strong> Trimming uses
                                stream copy (<code className="text-[#7657F6]">-c copy</code>), which
                                cuts at keyframe boundaries for speed. The output may start at the
                                nearest keyframe before your selected start time.
                            </p>
                            <p>
                                For frame-accurate cuts, re-encoding is required (much slower).
                                Some codecs (e.g., HEVC in MOV) may not be supported by the
                                browser or FFmpeg WASM.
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