import React, { useState, useCallback, useRef, useEffect } from "react";
import {
    Video,
    Upload,
    Play,
    Pause,
    Clock,
    HardDrive,
    AlertCircle,
    CheckCircle2,
    Sparkles,
    Loader2,
    Info,
    Film,
    Wand2,
    Lock,
    Monitor,
    RectangleHorizontal,
    RectangleVertical,
    Square,
    RefreshCw,
    Trash2,
    ArrowRight,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  CONSTANTS                                                          */
/* ------------------------------------------------------------------ */

const ACCEPTED_TYPES = ["video/mp4", "video/webm", "video/quicktime"];
const ACCEPTED_EXTENSIONS = [".mp4", ".webm", ".mov"];

const DURATION_OPTIONS = [
    { id: 30, label: "30 seconds", description: "Quick reel" },
    { id: 60, label: "60 seconds", description: "Standard reel" },
    { id: 90, label: "90 seconds", description: "Extended reel" },
];

const ASPECT_RATIOS = [
    {
        id: "9:16",
        label: "9:16",
        sublabel: "Reels / Shorts / TikTok",
        icon: RectangleVertical,
    },
    {
        id: "1:1",
        label: "1:1",
        description: "Square",
        sublabel: "Feed posts",
        icon: Square,
    },
    {
        id: "16:9",
        label: "16:9",
        sublabel: "YouTube / Landscape",
        icon: RectangleHorizontal,
    },
];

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
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (h > 0) {
        return `${h}:${m.toString().padStart(2, "0")}:${s
            .toString()
            .padStart(2, "0")}`;
    }
    return `${m}:${s.toString().padStart(2, "0")}`;
}

function getExtension(name) {
    const match = (name || "").match(/\.[^.]+$/);
    return match ? match[0].toLowerCase() : "";
}

function isValidVideoFile(file) {
    if (!file) return false;
    if (ACCEPTED_TYPES.includes(file.type)) return true;
    return ACCEPTED_EXTENSIONS.includes(getExtension(file.name));
}

/* ------------------------------------------------------------------ */
/*  MAIN COMPONENT                                                     */
/* ------------------------------------------------------------------ */

export default function AIReelMaker() {
    const [videoFile, setVideoFile] = useState(null);
    const [videoUrl, setVideoUrl] = useState("");
    const [duration, setDuration] = useState(0);
    const [fileSize, setFileSize] = useState(0);
    const [resolution, setResolution] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);

    const [reelDuration, setReelDuration] = useState(60);
    const [aspectRatio, setAspectRatio] = useState("9:16");

    const [isDragging, setIsDragging] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadResult, setUploadResult] = useState(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatedReel, setGeneratedReel] = useState(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisResult, setAnalysisResult] = useState(null);
    const [selectedScenes, setSelectedScenes] = useState([]);
    const [selectionMode, setSelectionMode] = useState("auto");

    const videoRef = useRef(null);
    const fileInputRef = useRef(null);
    const messageTimeoutRef = useRef(null);

    /* ---------------- Toast helper ---------------- */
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
        };
    }, [videoUrl]);

    /* ---------------- Reset ---------------- */
    const resetAll = useCallback(() => {
        if (videoUrl) URL.revokeObjectURL(videoUrl);
        setVideoFile(null);
        setVideoUrl("");
        setDuration(0);
        setFileSize(0);
        setResolution(null);
        setIsPlaying(false);
        setCurrentTime(0);
        setError("");
        if (fileInputRef.current) fileInputRef.current.value = "";
    }, [videoUrl]);

    /* ---------------- Handle file ---------------- */
    const handleFile = useCallback(
        async (file) => {
            setError("");
            if (!file) return;

            if (!isValidVideoFile(file)) {
                setError(
                    "Invalid file type. Please upload an MP4, MOV or WebM video."
                );
                return;
            }

            try {
                if (videoUrl) URL.revokeObjectURL(videoUrl);

                const objectUrl = URL.createObjectURL(file);
                setVideoFile(file);
                setVideoUrl(objectUrl);
                setFileSize(file.size);
                setDuration(0);
                setResolution(null);
                setIsPlaying(false);
                setCurrentTime(0);

                // Read metadata via hidden video element
                const tempVideo = document.createElement("video");
                tempVideo.preload = "metadata";
                tempVideo.onloadedmetadata = () => {
                    setDuration(tempVideo.duration || 0);
                    setResolution({
                        width: tempVideo.videoWidth,
                        height: tempVideo.videoHeight,
                    });
                    URL.revokeObjectURL(tempVideo.src);
                };
                tempVideo.onerror = () => {
                    setError(
                        "Failed to read video metadata. The file may be corrupted or use an unsupported codec."
                    );
                    URL.revokeObjectURL(tempVideo.src);
                };
                tempVideo.src = objectUrl;

                showMessage("success", "Video loaded. Choose reel options below.");
            } catch (err) {
                console.error(err);
                setError("Failed to load the video file.");
                resetAll();
            }
        },
        [videoUrl, showMessage, resetAll]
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

    /* ---------------- Playback ---------------- */
    const handleTogglePlay = useCallback(() => {
        const v = videoRef.current;
        if (!v) return;
        if (v.paused) {
            v.play();
            setIsPlaying(true);
        } else {
            v.pause();
            setIsPlaying(false);
        }
    }, []);

    const handleTimeUpdate = useCallback(() => {
        const v = videoRef.current;
        if (v) setCurrentTime(v.currentTime);
    }, []);

    const handleSeek = useCallback((e) => {
        const v = videoRef.current;
        if (!v) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const ratio = (e.clientX - rect.left) / rect.width;
        const newTime = Math.max(0, Math.min(duration, ratio * duration));
        v.currentTime = newTime;
        setCurrentTime(newTime);
    }, [duration]);

    /* ---------------- Remove ---------------- */
    const handleRemove = useCallback(() => {
        resetAll();
        showMessage("success", "Video removed.");
    }, [resetAll, showMessage]);

    /* ---------------- Reset options ---------------- */
    const handleResetOptions = useCallback(() => {
        setReelDuration(60);
        setAspectRatio("9:16");
        showMessage("success", "Options reset to defaults.");
    }, [showMessage]);

    /* ---------------- Upload video to backend ---------------- */
    const handleUpload = useCallback(async () => {
        if (!videoFile) {
            setError("Please select a video first.");
            return;
        }

        setIsUploading(true);
        setError("");
        setUploadResult(null);

        try {
            const formData = new FormData();
            formData.append("video", videoFile);

            const response = await fetch(
                "http://localhost:5000/api/reels/upload",
                {
                    method: "POST",
                    body: formData,
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || data.error || "Video upload failed."
                );
            }

            setUploadResult(data);
            showMessage("success", "Video uploaded and metadata extracted!");
        } catch (err) {
            console.error("Upload error:", err);
            setError(err.message || "Unable to connect to NEXORA backend.");
        } finally {
            setIsUploading(false);
        }
    }, [videoFile, showMessage]);
    /* ---------------- Generate Reel using FFmpeg ---------------- */
    const handleGenerateReel = useCallback(async () => {
        if (!videoFile) {
            setError("Please select a video first.");
            return;
        }
        if (!analysisResult || selectedScenes.length === 0) {
            setError("Please analyze the video first.");
            return;
        }

        const clips = selectedScenes
            .filter(scene => scene.selected)
            .map(scene => ({
                start: scene.clipStart,
                end: scene.clipEnd
            }));

        if (clips.length === 0) {
            setError("Please select at least one clip.");
            return;
        }
        if (duration < 1) {
            setError("Please wait until video metadata is loaded.");
            return;
        }

        setIsGenerating(true);
        setError("");
        setGeneratedReel(null);

        try {
            const formData = new FormData();

            formData.append("video", videoFile);
            formData.append("duration", String(reelDuration));
            formData.append("aspectRatio", aspectRatio);
            formData.append("clips", JSON.stringify(clips));

            const response = await fetch(
                "http://localhost:5000/api/reels/generate",
                {
                    method: "POST",
                    body: formData,
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.error || "Reel generation failed.");
            }

            setGeneratedReel({
                ...data.reel,
                videoUrl: `http://localhost:5000${data.reel.videoUrl}`,
                downloadUrl: `http://localhost:5000${data.reel.downloadUrl}`,
            });

            showMessage("success", "Your Reel has been generated!");
        } catch (err) {
            console.error("Reel generation error:", err);
            setError(err.message || "Unable to generate reel.");
        } finally {
            setIsGenerating(false);
        }
    }, [videoFile, duration, reelDuration, aspectRatio, showMessage]);

    /* ---------------- AI Scene Detection ---------------- */
    const handleAIClick = useCallback(async () => {
        if (!videoFile) {
            setError("Please select a video first.");
            return;
        }

        setIsAnalyzing(true);
        setError("");
        setAnalysisResult(null);

        try {
            const formData = new FormData();
            formData.append("video", videoFile);

            const response = await fetch(
                "http://localhost:5000/api/reels/analyze",
                {
                    method: "POST",
                    body: formData,
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.error || "Video analysis failed.");
            }

            setAnalysisResult(data);
            // Automatically select clips across the entire video

            const targetDuration = reelDuration;
            const autoSelected = [];

            const sourceDuration = data.scenes[data.scenes.length - 1]?.end || 0;

            const clipLength = 5;
            const clipCount = Math.ceil(targetDuration / clipLength);

            const interval = sourceDuration / clipCount;

            for (let i = 0; i < clipCount; i++) {
                const clipStart = i * interval;

                const clipEnd = Math.min(
                    clipStart + clipLength,
                    sourceDuration
                );

                if (clipEnd > clipStart) {
                    autoSelected.push({
                        scene: i + 1,
                        start: clipStart,
                        end: clipEnd,
                        duration: clipEnd - clipStart,
                        clipStart,
                        clipEnd,
                        selected: true
                    });
                }
            }

            setSelectedScenes(autoSelected);
            setSelectionMode("auto");
            showMessage(
                "success",
                `${data.totalScenes} scenes detected successfully!`
            );

        } catch (err) {
            console.error("Scene analysis error:", err);
            setError(err.message || "Unable to analyze video.");
        } finally {
            setIsAnalyzing(false);
        }
    }, [videoFile, showMessage]);


    const isLoaded = !!videoFile;

    return (
        <div className="w-full">
            {/* ---------------- Header ---------------- */}
            <div className="text-center mb-8 lg:mb-12">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#7657F6]/8 border border-[#7657F6]/15 mb-4">
                    <Wand2 className="w-3.5 h-3.5 text-[#7657F6]" />
                    <span className="text-xs font-semibold text-[#7657F6] uppercase tracking-wider">
                        AI Auto Reel Maker
                    </span>
                    <span className="ml-1 px-1.5 py-0.5 rounded-md bg-[#7657F6] text-white text-[9px] font-bold uppercase tracking-wider">
                        Beta
                    </span>
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#20213A] mb-3">
                    Turn long videos into{" "}
                    <span className="bg-gradient-to-r from-[#7657F6] to-[#A78BFA] bg-clip-text text-transparent">
                        viral-ready reels
                    </span>
                </h1>
                <p className="text-base sm:text-lg text-[#20213A]/55 max-w-2xl mx-auto">
                    Upload a long video and let AI find the best moments for social
                    media. Built for creators — from 10-minute podcasts to 30-minute
                    gameplay.
                </p>
            </div>

            {/* ---------------- Upload / Drag & Drop ---------------- */}
            {!isLoaded && (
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
                                ? "Drop your video here"
                                : "Drag & drop a long video, or click to browse"}
                        </p>
                        <p className="text-sm text-[#20213A]/50 mt-1">
                            Supports MP4, MOV and WebM · 10 min, 30 min, or longer
                        </p>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[#20213A]/40">
                        <Lock className="w-3.5 h-3.5" />
                        <span>Your video is sent to your local NEXORA development server when you upload.</span>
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

            {/* ---------------- Error ---------------- */}
            {error && (
                <div className="mt-4 flex items-start gap-2 px-4 py-3 rounded-xl bg-red-50 border border-red-200">
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <p className="text-sm text-red-800 font-medium">{error}</p>
                </div>
            )}

            {/* ---------------- Workspace ---------------- */}
            {isLoaded && (
                <div className="mt-6 lg:mt-8 space-y-6">
                    {/* Video Info Stats */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
                        <div className="bg-white rounded-2xl p-4 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]">
                            <div className="flex items-center gap-2 mb-1">
                                <Film className="w-3.5 h-3.5 text-[#7657F6]" />
                                <p className="text-[10px] font-semibold text-[#20213A]/45 uppercase tracking-wider">
                                    Video
                                </p>
                            </div>
                            <p className="text-sm font-bold text-[#20213A] truncate">
                                {videoFile.name}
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
                    </div>

                    {/* Video Preview */}
                    <div className="bg-white rounded-2xl p-5 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-sm font-bold text-[#20213A] flex items-center gap-2">
                                <Video className="w-4 h-4 text-[#7657F6]" />
                                Video Preview
                            </h2>
                            <button
                                type="button"
                                onClick={handleRemove}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-semibold border border-red-200 hover:bg-red-100 transition-colors"
                            >
                                <Trash2 className="w-3.5 h-3.5" />
                                Remove
                            </button>
                        </div>

                        <div className="relative rounded-xl bg-[#20213A] overflow-hidden">
                            <video
                                ref={videoRef}
                                src={videoUrl}
                                controls={false}
                                onTimeUpdate={handleTimeUpdate}
                                onPlay={() => setIsPlaying(true)}
                                onPause={() => setIsPlaying(false)}
                                onEnded={() => setIsPlaying(false)}
                                className="w-full max-h-[420px] mx-auto"
                                style={{ display: "block" }}
                            />

                            {/* Custom play overlay */}
                            {!isPlaying && (
                                <button
                                    type="button"
                                    onClick={handleTogglePlay}
                                    className="absolute inset-0 flex items-center justify-center bg-black/30 hover:bg-black/40 transition-colors group"
                                    aria-label="Play video"
                                >
                                    <span className="w-16 h-16 rounded-full bg-white/95 flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
                                        <Play className="w-7 h-7 text-[#7657F6] ml-1" />
                                    </span>
                                </button>
                            )}
                        </div>

                        {/* Custom controls */}
                        <div className="mt-4 space-y-3">
                            {/* Progress bar */}
                            <div
                                onClick={handleSeek}
                                className="relative h-2 rounded-full bg-[#F8F7FF] cursor-pointer group"
                            >
                                <div
                                    className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#7657F6] to-[#A78BFA] transition-all"
                                    style={{
                                        width: duration > 0 ? `${(currentTime / duration) * 100}%` : "0%",
                                    }}
                                />
                                <div
                                    className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-2 border-[#7657F6] shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
                                    style={{
                                        left:
                                            duration > 0
                                                ? `calc(${(currentTime / duration) * 100}% - 8px)`
                                                : "-8px",
                                    }}
                                />
                            </div>

                            {/* Controls row */}
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={handleTogglePlay}
                                        className="w-10 h-10 rounded-xl bg-gradient-to-r from-[#7657F6] to-[#A78BFA] text-white flex items-center justify-center shadow-lg shadow-[#7657F6]/30 hover:shadow-[#7657F6]/50 transition-shadow"
                                        aria-label={isPlaying ? "Pause" : "Play"}
                                    >
                                        {isPlaying ? (
                                            <Pause className="w-4 h-4" />
                                        ) : (
                                            <Play className="w-4 h-4 ml-0.5" />
                                        )}
                                    </button>
                                    <span className="text-xs font-mono font-semibold text-[#20213A]/70">
                                        {formatDuration(currentTime)} / {formatDuration(duration)}
                                    </span>
                                </div>
                                <span className="text-[10px] font-semibold text-[#20213A]/40 uppercase tracking-wider">
                                    Click timeline to seek
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Reel Options */}
                    <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]">
                        <div className="flex items-center gap-2 mb-5">
                            <Sparkles className="w-4 h-4 text-[#7657F6]" />
                            <h2 className="text-sm font-bold text-[#20213A] uppercase tracking-wider">
                                Reel Options
                            </h2>
                        </div>

                        {/* Duration */}
                        <div className="mb-6">
                            <label className="block text-xs font-semibold text-[#20213A]/50 uppercase tracking-wider mb-2">
                                Reel Duration
                            </label>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                {DURATION_OPTIONS.map((opt) => {
                                    const active = reelDuration === opt.id;
                                    return (
                                        <button
                                            key={opt.id}
                                            type="button"
                                            onClick={() => setReelDuration(opt.id)}
                                            className={`px-4 py-3 rounded-xl text-left transition-all duration-200 border ${active
                                                ? "bg-gradient-to-r from-[#7657F6] to-[#A78BFA] text-white border-transparent shadow-lg shadow-[#7657F6]/30"
                                                : "bg-[#F8F7FF] text-[#20213A] border-[#7657F6]/10 hover:border-[#7657F6]/30 hover:bg-white"
                                                }`}
                                        >
                                            <div
                                                className={`text-sm font-bold ${active ? "text-white" : "text-[#20213A]"
                                                    }`}
                                            >
                                                {opt.label}
                                            </div>
                                            <div
                                                className={`text-xs mt-0.5 ${active ? "text-white/75" : "text-[#20213A]/50"
                                                    }`}
                                            >
                                                {opt.description}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Aspect Ratio */}
                        <div className="mb-6">
                            <label className="block text-xs font-semibold text-[#20213A]/50 uppercase tracking-wider mb-2">
                                Aspect Ratio
                            </label>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                {ASPECT_RATIOS.map((opt) => {
                                    const Icon = opt.icon;
                                    const active = aspectRatio === opt.id;
                                    return (
                                        <button
                                            key={opt.id}
                                            type="button"
                                            onClick={() => setAspectRatio(opt.id)}
                                            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 border ${active
                                                ? "bg-gradient-to-r from-[#7657F6] to-[#A78BFA] text-white border-transparent shadow-lg shadow-[#7657F6]/30"
                                                : "bg-[#F8F7FF] text-[#20213A] border-[#7657F6]/10 hover:border-[#7657F6]/30 hover:bg-white"
                                                }`}
                                        >
                                            <div
                                                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${active
                                                    ? "bg-white/20 text-white"
                                                    : "bg-[#7657F6]/10 text-[#7657F6]"
                                                    }`}
                                            >
                                                <Icon className="w-4 h-4" />
                                            </div>
                                            <div className="min-w-0">
                                                <div
                                                    className={`text-sm font-bold ${active ? "text-white" : "text-[#20213A]"
                                                        }`}
                                                >
                                                    {opt.label}
                                                </div>
                                                <div
                                                    className={`text-xs truncate ${active ? "text-white/75" : "text-[#20213A]/50"
                                                        }`}
                                                >
                                                    {opt.sublabel}
                                                </div>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Summary */}
                        <div className="p-4 rounded-xl bg-gradient-to-r from-[#7657F6]/8 to-[#A78BFA]/8 border border-[#7657F6]/15 mb-5">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center sm:text-left">
                                <div>
                                    <p className="text-[10px] font-semibold text-[#20213A]/45 uppercase tracking-wider mb-0.5">
                                        Source
                                    </p>
                                    <p className="text-sm font-bold text-[#20213A]">
                                        {formatDuration(duration)} video
                                    </p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-semibold text-[#20213A]/45 uppercase tracking-wider mb-0.5">
                                        Reel Length
                                    </p>
                                    <p className="text-sm font-bold text-[#7657F6]">
                                        {reelDuration} seconds
                                    </p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-semibold text-[#20213A]/45 uppercase tracking-wider mb-0.5">
                                        Aspect Ratio
                                    </p>
                                    <p className="text-sm font-bold text-[#7657F6]">
                                        {aspectRatio}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <button
                            type="button"
                            onClick={handleGenerateReel}
                            disabled={isGenerating || isUploading || !videoFile}
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#7657F6] to-[#A78BFA] text-white text-sm font-bold shadow-lg disabled:opacity-50"
                        >
                            {isGenerating ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <Film className="w-4 h-4" />
                            )}

                            {isGenerating ? "Generating Reel..." : "Generate Reel"}
                        </button>

                        {analysisResult && (

                            <div className="mt-5 p-5 rounded-xl bg-purple-50 border border-purple-200">
                                <div className="flex items-center gap-2 mb-4">
                                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                                    <h3 className="font-bold text-[#20213A]">
                                        Video Scene Analysis Complete!
                                    </h3>
                                </div>

                                <p className="text-sm text-[#20213A]/70 mb-4">
                                    Total Scenes Detected: {analysisResult.totalScenes}
                                </p>

                                <div className="space-y-2">
                                    {analysisResult.scenes.map((scene) => (
                                        <div
                                            key={scene.scene}
                                            className="flex flex-wrap justify-between gap-2 p-3 rounded-lg bg-white border border-purple-100"
                                        >
                                            <span className="text-sm font-bold text-[#7657F6]">
                                                Scene {scene.scene}
                                            </span>

                                            <span className="text-sm text-[#20213A]">
                                                {formatDuration(scene.start)} - {formatDuration(scene.end)}
                                            </span>

                                            <span className="text-xs text-[#20213A]/60">
                                                Duration: {scene.duration.toFixed(2)} sec
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                        <div className="flex gap-3 mb-4">
                            <button
                                type="button"
                                onClick={() => setSelectionMode("auto")}
                                className={`px-4 py-2 rounded-lg text-sm font-bold ${selectionMode === "auto"
                                    ? "bg-[#7657F6] text-white"
                                    : "bg-white text-[#20213A] border"
                                    }`}
                            >
                                Auto Select
                            </button>

                            <button
                                type="button"
                                onClick={() => setSelectionMode("manual")}
                                className={`px-4 py-2 rounded-lg text-sm font-bold ${selectionMode === "manual"
                                    ? "bg-[#7657F6] text-white"
                                    : "bg-white text-[#20213A] border"
                                    }`}
                            >
                                Manual Select
                            </button>
                        </div>
                        <div className="mt-4 p-4 bg-white rounded-xl border border-purple-200">
                            <h3 className="font-bold text-[#20213A] mb-3">
                                Select Your Clips
                            </h3>

                            <p className="text-sm text-gray-500 mb-3">
                                Select the clips you want to include in your final reel.
                            </p>

                            {selectedScenes.map((scene, index) => (
                                <label
                                    key={index}
                                    className="flex items-center justify-between gap-3 p-3 mb-2 rounded-lg border border-purple-100 cursor-pointer"
                                >
                                    <div>
                                        <p className="font-semibold text-sm text-[#7657F6]">
                                            Clip {index + 1}
                                        </p>

                                        <p className="text-xs text-gray-600">
                                            {formatDuration(scene.clipStart)} - {formatDuration(scene.clipEnd)}
                                        </p>
                                    </div>

                                    <input
                                        type="checkbox"
                                        checked={scene.selected}
                                        onChange={() => {
                                            setSelectedScenes((previous) =>
                                                previous.map((item, i) =>
                                                    i === index
                                                        ? { ...item, selected: !item.selected }
                                                        : item
                                                )
                                            );
                                        }}
                                        className="w-5 h-5 accent-purple-600"
                                    />
                                </label>
                            ))}

                            <p className="text-sm font-bold text-[#7657F6] mt-3">
                                Selected Clips: {selectedScenes.filter(scene => scene.selected).length}
                            </p>
                        </div>
                        {uploadResult && (
                            <div className="mt-5 p-4 rounded-xl bg-green-50 border border-green-200">
                                <div className="flex items-center gap-2 mb-3">
                                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                                    <h3 className="font-bold text-green-800">
                                        Video Upload Successful!
                                    </h3>
                                </div>

                                <pre className="text-xs text-green-900 overflow-auto whitespace-pre-wrap">
                                    {JSON.stringify(uploadResult, null, 2)}
                                </pre>
                            </div>
                        )}
                        {generatedReel && (
                            <div className="mt-5 p-5 rounded-xl bg-purple-50 border border-purple-200">

                                <div className="flex items-center gap-2 mb-4">
                                    <CheckCircle2 className="w-5 h-5 text-green-600" />

                                    <h3 className="font-bold text-[#20213A]">
                                        Your Reel is Ready!
                                    </h3>
                                </div>

                                <video
                                    src={generatedReel.videoUrl}
                                    controls
                                    className="w-full max-h-[500px] rounded-xl bg-black"
                                />

                                <div className="mt-4 text-sm text-[#20213A] space-y-1">
                                    <p>Duration: {generatedReel.duration} seconds</p>
                                    <p>Resolution: {generatedReel.resolution}</p>
                                    <p>Aspect Ratio: {generatedReel.aspectRatio}</p>
                                </div>

                                <a
                                    href={generatedReel.downloadUrl}
                                    download={generatedReel.filename}
                                    className="inline-flex items-center gap-2 mt-4 px-6 py-3 rounded-xl bg-[#7657F6] text-white text-sm font-bold"
                                >
                                    <Upload className="w-4 h-4" />
                                    Download Reel MP4
                                </a>

                            </div>
                        )}
                        <div className="flex flex-wrap gap-3">

                            <button
                                type="button"
                                onClick={handleUpload}
                                disabled={isUploading}
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#20213A] text-white text-sm font-bold disabled:opacity-50"
                            >
                                {isUploading ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <Upload className="w-4 h-4" />
                                )}

                                {isUploading ? "Uploading..." : "Upload to NEXORA Server"}
                            </button>


                            <button
                                type="button"
                                onClick={handleAIClick}
                                disabled={isAnalyzing || isUploading || isGenerating}
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#7657F6] to-[#A78BFA] text-white text-sm font-bold shadow-lg shadow-[#7657F6]/30 hover:shadow-[#7657F6]/50 transition-shadow disabled:opacity-50"
                            >
                                {isAnalyzing ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <Wand2 className="w-4 h-4" />
                                )}

                                {isAnalyzing ? "Analyzing Video..." : "Find Best Moments"}
                            </button>


                            <button
                                type="button"
                                onClick={handleResetOptions}
                                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white text-[#20213A] text-sm font-semibold border border-[#7657F6]/15 hover:border-[#7657F6]/30 hover:bg-[#F8F7FF] transition-colors"
                            >
                                <RefreshCw className="w-4 h-4" />
                                Reset Options
                            </button>
                        </div>

                        {/* Honest stage notice */}
                        <div className="mt-5 flex items-start gap-2 px-4 py-3 rounded-xl bg-[#7657F6]/5 border border-[#7657F6]/15">
                            <Info className="w-4 h-4 text-[#7657F6] shrink-0 mt-0.5" />
                            <div className="text-xs text-[#20213A]/70 leading-relaxed">
                                <p className="font-bold text-[#20213A] mb-0.5">
                                    AI analysis is coming in the next integration stage
                                </p>
                                <p>
                                    Right now this tool lets you upload a video, preview it, and
                                    choose your reel options. The AI engine that detects the best
                                    moments is not connected yet — clicking the AI button will
                                    not process your video or upload it anywhere.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Future roadmap */}
                    <div className="bg-white rounded-2xl p-5 border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)]">
                        <div className="flex items-center gap-2 mb-4">
                            <Sparkles className="w-4 h-4 text-[#7657F6]" />
                            <h2 className="text-sm font-bold text-[#20213A] uppercase tracking-wider">
                                What's coming next
                            </h2>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {[
                                {
                                    icon: Wand2,
                                    title: "AI moment detection",
                                    description:
                                        "Automatically find the most engaging segments from long videos.",
                                },
                                {
                                    icon: Film,
                                    title: "Auto reframing",
                                    description:
                                        "Smartly crop and reframe for 9:16, 1:1, or 16:9 formats.",
                                },
                                {
                                    icon: Sparkles,
                                    title: "Caption generation",
                                    description:
                                        "Auto-generated subtitles for social media engagement.",
                                },
                                {
                                    icon: ArrowRight,
                                    title: "One-click export",
                                    description:
                                        "Download reels directly, ready to post on any platform.",
                                },
                            ].map((item, i) => {
                                const Icon = item.icon;
                                return (
                                    <div
                                        key={i}
                                        className="flex items-start gap-3 p-3 rounded-xl bg-[#F8F7FF] border border-[#7657F6]/10"
                                    >
                                        <div className="w-9 h-9 rounded-lg bg-[#7657F6]/10 text-[#7657F6] flex items-center justify-center shrink-0">
                                            <Icon className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-[#20213A]">
                                                {item.title}
                                            </p>
                                            <p className="text-xs text-[#20213A]/55 leading-relaxed">
                                                {item.description}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {/* ---------------- Toast ---------------- */}
            {message && (
                <div
                    role="status"
                    aria-live="polite"
                    className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl text-sm font-semibold shadow-2xl flex items-center gap-2 ${message.type === "success"
                        ? "bg-[#20213A] text-white shadow-black/20"
                        : message.type === "error"
                            ? "bg-red-500 text-white shadow-red-500/30"
                            : "bg-[#7657F6] text-white shadow-[#7657F6]/30"
                        }`}
                >
                    {message.type === "success" ? (
                        <CheckCircle2 className="w-4 h-4" />
                    ) : message.type === "error" ? (
                        <AlertCircle className="w-4 h-4" />
                    ) : (
                        <Info className="w-4 h-4" />
                    )}
                    {message.text}
                </div>
            )}
        </div>
    );
}