const ffmpeg = require("fluent-ffmpeg");
ffmpeg.setFfmpegPath("C:\\Users\\sp\\Downloads\\ffmpeg-9.1-essentials_build\\ffmpeg-9.1-essentials_build\\bin\\ffmpeg.exe");

ffmpeg.setFfprobePath("C:\\Users\\sp\\Downloads\\ffmpeg-9.1-essentials_build\\ffmpeg-9.1-essentials_build\\bin\\ffprobe.exe");
const fs = require("fs");

/**
 * Extract video metadata using ffprobe (via fluent-ffmpeg).
 * Returns { duration, width, height, format, bitrate, codec }.
 */
function extractVideoMetadata(filePath) {
    return new Promise((resolve, reject) => {
        ffmpeg.ffprobe(filePath, (err, metadata) => {
            if (err) {
                return reject(new Error(`ffprobe failed: ${err.message}`));
            }

            const videoStream = metadata.streams.find(
                (s) => s.codec_type === "video"
            );

            if (!videoStream) {
                return reject(new Error("No video stream found in the uploaded file"));
            }

            let duration = Number(metadata.format.duration || videoStream.duration || 0);

            // Fallback: calculate duration from frame count and frame rate
            if (!duration && videoStream.nb_frames && videoStream.r_frame_rate) {
                const [num, den] = String(videoStream.r_frame_rate).split("/");
                const fps = den ? parseFloat(num) / parseFloat(den) : parseFloat(num) || 0;
                const frames = parseInt(videoStream.nb_frames, 10);
                if (fps > 0 && frames > 0) {
                    duration = frames / fps;
                }
            }

            resolve({
                duration: Math.round(duration * 100) / 100,
                width: videoStream.width || 0,
                height: videoStream.height || 0,
                format: metadata.format.format_name || "unknown",
                bitrate: Math.floor((Number(metadata.format.bit_rate) || 0) / 1000),
                codec: videoStream.codec_name || "unknown",
                hasAudio: metadata.streams.some((s) => s.codec_type === "audio"),
            });
        });
    });
}

/**
 * Safely delete a temporary file. Never throws.
 */
function safeUnlink(filePath) {
    try {
        if (filePath && fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
    } catch (err) {
        console.warn(`[cleanup] Failed to delete ${filePath}:`, err.message);
    }
}

module.exports = { extractVideoMetadata, safeUnlink };