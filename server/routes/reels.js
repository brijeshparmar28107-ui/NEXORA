const express = require("express");
const { execFile } = require("child_process");
const path = require("path");
const fs = require("fs");
const ffmpeg = require("fluent-ffmpeg");

const { upload } = require("../middleware/upload");
const { extractVideoMetadata, safeUnlink } = require("../utils/videoMetadata");

const router = express.Router();

const GENERATED_DIR = path.join(__dirname, "..", "generated");

if (!fs.existsSync(GENERATED_DIR)) {
    fs.mkdirSync(GENERATED_DIR, { recursive: true });
}

/**
 * POST /api/reels/upload
 * Accepts a single video file (field name: "video").
 * Extracts metadata via ffprobe, deletes the temp file, returns JSON.
 */
router.post("/upload", (req, res) => {
    upload.single("video")(req, res, async (err) => {
        // --- Multer errors ---
        if (err) {
            if (err.code === "LIMIT_FILE_SIZE") {
                return res.status(413).json({
                    success: false,
                    error: "File is too large.",
                    code: "FILE_TOO_LARGE",
                });
            }
            return res.status(400).json({
                success: false,
                error: err.message || "Upload failed.",
                code: "UPLOAD_ERROR",
            });
        }

        // --- No file provided ---
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: "No video file provided. Use field name 'video'.",
                code: "NO_FILE",
            });
        }

        const filePath = req.file.path;
        const originalName = req.file.originalname;
        const fileSize = req.file.size;

        try {
            // Extract metadata
            const meta = await extractVideoMetadata(filePath);

            // Clean up temp file after successful extraction
            safeUnlink(filePath);

            return res.status(200).json({
                success: true,
                message: "Video uploaded and metadata extracted successfully.",
                video: {
                    originalFilename: originalName,
                    fileSize: fileSize,
                    fileSizeReadable: `${(fileSize / (1024 * 1024)).toFixed(2)} MB`,
                    duration: meta.duration,
                    durationReadable: `${Math.floor(meta.duration / 60)}:${Math.floor(
                        meta.duration % 60
                    )
                        .toString()
                        .padStart(2, "0")}`,
                    width: meta.width,
                    height: meta.height,
                    resolution: `${meta.width}×${meta.height}`,
                    format: meta.format,
                    codec: meta.codec,
                    bitrateKbps: meta.bitrate,
                    hasAudio: meta.hasAudio,
                },
                note: "This endpoint only extracts metadata. AI analysis is not implemented yet.",
            });
        } catch (error) {
            // Clean up on error too
            safeUnlink(filePath);

            console.error("[reels/upload] Metadata extraction error:", error.message);

            return res.status(500).json({
                success: false,
                error: "Failed to process the uploaded video.",
                code: "PROCESSING_ERROR",
                detail:
                    process.env.NODE_ENV === "development" ? error.message : undefined,
            });
        }
    });
});

/**
 * POST /api/reels/analyze
 * Upload video and detect scene boundaries using Python.
 */
router.post("/analyze", (req, res) => {
    upload.single("video")(req, res, (uploadError) => {
        if (uploadError) {
            return res.status(400).json({
                success: false,
                error: uploadError.message
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: "Please upload a video."
            });
        }

        const pythonPath = path.join(
            __dirname, "..", "ai-env", "Scripts", "python.exe"
        );

        const scriptPath = path.join(
            __dirname, "..", "scene_detector.py"
        );

        execFile(
            pythonPath,
            [scriptPath, req.file.path],
            { maxBuffer: 10 * 1024 * 1024 },
            (error, stdout, stderr) => {
                safeUnlink(req.file.path);

                if (error) {
                    console.error("Scene detection error:", stderr || error.message);

                    return res.status(500).json({
                        success: false,
                        error: "Scene detection failed."
                    });
                }

                try {
                    const result = JSON.parse(stdout);

                    return res.status(200).json(result);
                } catch (parseError) {
                    return res.status(500).json({
                        success: false,
                        error: "Invalid Python response."
                    });
                }
            }
        );
    });
});
/**
 * POST /api/reels/generate
 * Creates a basic reel using the first 30, 60 or 90 seconds.
 */

/**
 * POST /api/reels/generate
 * Joins selected video clips into one reel.
 */
router.post("/generate", (req, res) => {
    upload.single("video")(req, res, async (err) => {
        if (err) {
            return res.status(400).json({
                success: false,
                error: err.message || "Upload failed."
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: "Please upload a video."
            });
        }

        const inputPath = req.file.path;
        const tempFiles = [];
        let listPath = null;
        let outputPath = null;

        try {
            const requestedDuration = Number(req.body.duration || 30);
            const aspectRatio = req.body.aspectRatio || "9:16";

            const dimensions = {
                "9:16": { width: 1080, height: 1920 },
                "1:1": { width: 1080, height: 1080 },
                "16:9": { width: 1920, height: 1080 }
            };

            if (![30, 60, 90].includes(requestedDuration)) {
                throw new Error("Duration must be 30, 60 or 90 seconds.");
            }

            if (!dimensions[aspectRatio]) {
                throw new Error("Invalid aspect ratio.");
            }

            let clips;

            try {
                clips = JSON.parse(req.body.clips || "[]");
            } catch {
                throw new Error("Invalid clips data.");
            }

            if (!Array.isArray(clips) || clips.length === 0) {
                throw new Error("Please select video clips first.");
            }

            const metadata = await extractVideoMetadata(inputPath);

            if (!metadata.duration || metadata.duration <= 0) {
                throw new Error("Invalid video duration.");
            }

            // Validate clips
            const validClips = clips.map((clip) => {
                const start = Number(clip.start);
                const end = Number(clip.end);

                if (
                    !Number.isFinite(start) ||
                    !Number.isFinite(end) ||
                    start < 0 ||
                    end <= start ||
                    end > metadata.duration
                ) {
                    throw new Error("Invalid clip time range.");
                }

                return { start, end };
            });

            const totalAvailable = validClips.reduce(
                (total, clip) => total + clip.end - clip.start,
                0
            );

            if (totalAvailable < requestedDuration) {
                throw new Error(
                    `Selected clips contain only ${totalAvailable.toFixed(1)} seconds. Select more clips to make a ${requestedDuration}-second reel.`
                );
            }

            const { width, height } = dimensions[aspectRatio];

            const outputName = `nexora-reel-${Date.now()}.mp4`;
            outputPath = path.join(GENERATED_DIR, outputName);

            let remaining = requestedDuration;
            const selectedClips = [];

            for (const clip of validClips) {
                if (remaining <= 0) break;

                const length = Math.min(
                    clip.end - clip.start,
                    remaining
                );

                selectedClips.push({
                    start: clip.start,
                    duration: length
                });

                remaining -= length;
            }

            // Create individual video segments
            for (let i = 0; i < selectedClips.length; i++) {
                const clip = selectedClips[i];
                const segmentPath = path.join(
                    GENERATED_DIR,
                    `temp-${Date.now()}-${i}.mp4`
                );

                await new Promise((resolve, reject) => {
                    ffmpeg(inputPath)
                        .setStartTime(clip.start)
                        .duration(clip.duration)
                        .videoFilters([
                            `scale=${width}:${height}:force_original_aspect_ratio=increase`,
                            `crop=${width}:${height}`
                        ])
                        .outputOptions([
                            "-c:v libx264",
                            "-preset veryfast",
                            "-crf 23",
                            "-c:a aac",
                            "-b:a 128k",
                            "-pix_fmt yuv420p",
                            "-ar 44100"
                        ])
                        .on("end", resolve)
                        .on("error", reject)
                        .save(segmentPath);
                });

                tempFiles.push(segmentPath);
            }

            // Create FFmpeg concat list
            listPath = path.join(
                GENERATED_DIR,
                `concat-${Date.now()}.txt`
            );

            const concatContent = tempFiles
                .map(file => {
                    const safePath = file.replace(/\\/g, "/");
                    return `file '${safePath.replace(/'/g, "'\\''")}'`;
                })
                .join("\n");

            fs.writeFileSync(listPath, concatContent, "utf8");

            // Join all segments into one reel
            await new Promise((resolve, reject) => {
                ffmpeg()
                    .input(listPath)
                    .inputOptions([
                        "-f concat",
                        "-safe 0"
                    ])
                    .outputOptions([
                        "-c:v libx264",
                        "-preset veryfast",
                        "-crf 23",
                        "-c:a aac",
                        "-b:a 128k",
                        "-pix_fmt yuv420p",
                        "-movflags +faststart"
                    ])
                    .on("end", resolve)
                    .on("error", reject)
                    .save(outputPath);
            });

            return res.status(200).json({
                success: true,
                message: "Your selected clips have been joined!",
                reel: {
                    filename: outputName,
                    duration: requestedDuration,
                    aspectRatio,
                    resolution: `${width}x${height}`,
                    videoUrl: `/generated/${outputName}`,
                    downloadUrl: `/generated/${outputName}`
                }
            });

        } catch (error) {
            console.error("[reels/generate]", error.message);

            if (outputPath) safeUnlink(outputPath);

            return res.status(500).json({
                success: false,
                error: error.message || "Reel generation failed."
            });

        } finally {
            safeUnlink(inputPath);

            tempFiles.forEach(file => safeUnlink(file));

            if (listPath) safeUnlink(listPath);
        }
    });
});
module.exports = router;