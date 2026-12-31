const multer = require("multer");
const path = require("path");
const fs = require("fs");

const UPLOAD_DIR = path.join(__dirname, "..", "uploads");

// Ensure uploads directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const ALLOWED_MIME_TYPES = [
    "video/mp4",
    "video/webm",
    "video/quicktime", // .mov
];

const ALLOWED_EXTENSIONS = [".mp4", ".webm", ".mov"];

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, UPLOAD_DIR);
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        const uniqueName = `nexora-${Date.now()}-${Math.round(
            Math.random() * 1e9
        )}${ext}`;
        cb(null, uniqueName);
    },
});

const fileFilter = (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();

    if (ALLOWED_MIME_TYPES.includes(file.mimetype) || ALLOWED_EXTENSIONS.includes(ext)) {
        cb(null, true);
    } else {
        cb(
            new Error(
                `Invalid file type. Allowed: MP4, MOV, WebM. Received: ${file.mimetype || ext}`
            ),
            false
        );
    }
};

const maxSize = parseInt(process.env.MAX_UPLOAD_SIZE || "524288000", 10);

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: maxSize,
        files: 1,
    },
});

module.exports = { upload, UPLOAD_DIR };