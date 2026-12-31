/* ------------------------------------------------------------------ */
/*  NEXORA CERTIFICATE UTILITIES                                       */
/*  Pure JavaScript — no React hooks, no UI rendering, no side effects */
/*  Generates IDs, formats dates, validates eligibility, packages data */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/*  CONSTANTS                                                          */
/* ------------------------------------------------------------------ */

/** Current certificate format version — bump when structure changes */
const CERTIFICATE_VERSION = "1.0";

/** Passing percentage required for the final assessment */
const DEFAULT_PASSING_PERCENTAGE = 70;

/* ------------------------------------------------------------------ */
/*  INTERNAL HELPERS                                                   */
/* ------------------------------------------------------------------ */

function asString(value) {
    if (value === null || value === undefined) return "";
    return String(value);
}

function asNumber(value, fallback = 0) {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
}

/**
 * Cheap, deterministic string hash → 8 uppercase alphanumeric chars.
 * Uses a variant of the djb2 hash — good enough for uniqueness at
 * human scale (millions of combinations) and requires no dependencies.
 *
 * @param {string} input
 * @returns {string}
 */
function hash8(input) {
    const str = asString(input) || "nexora";
    let h = 5381;
    for (let i = 0; i < str.length; i++) {
        h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
    }
    /* Produce 8 chars from two 32-bit passes to widen the spread */
    const part1 = (h >>> 0).toString(36).toUpperCase().padStart(5, "0");
    let h2 = 2166136261;
    for (let i = str.length - 1; i >= 0; i--) {
        h2 ^= str.charCodeAt(i);
        h2 = Math.imul(h2, 16777619) >>> 0;
    }
    const part2 = (h2 >>> 0).toString(36).toUpperCase().padStart(5, "0");
    return (part1 + part2).slice(0, 8);
}

/**
 * Normalize a course slug for use inside the certificate ID.
 * Uppercase, alphanumeric only, truncated to 6 characters.
 *
 * @param {string} courseSlug
 * @returns {string}
 */
function normalizeCourseSlug(courseSlug) {
    const cleaned = asString(courseSlug)
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "")
        .slice(0, 6);
    return cleaned || "COURSE";
}

/* ------------------------------------------------------------------ */
/*  1. GENERATE CERTIFICATE ID                                         */
/* ------------------------------------------------------------------ */

/**
 * Generate a unique, professional certificate ID.
 *
 * Format: NXR-<COURSE>-<XXXXXXXX>
 *   - NXR: fixed prefix (NEXORA issued certificate)
 *   - COURSE: up to 6 chars from the course slug, uppercase
 *   - XXXXXXXX: 8-char deterministic hash of (courseSlug + issuedAt)
 *
 * Determinism: the same (courseSlug + issuedAt) pair always produces
 * the same ID — so if a certificate is re-rendered without changing
 * the issue date, the ID stays the same (avoids re-issuing a new
 * certificate on every render).
 *
 * @param {string} courseSlug
 * @param {Date|number|string} [issuedAt]  — optional; defaults to now
 * @returns {string}
 */
export function generateCertificateId(courseSlug, issuedAt) {
    const course = normalizeCourseSlug(courseSlug);

    /* Resolve issuedAt — Date | number (timestamp) | string | undefined */
    let stamp;
    if (issuedAt instanceof Date && !isNaN(issuedAt.getTime())) {
        stamp = issuedAt.getTime();
    } else if (typeof issuedAt === "number" && Number.isFinite(issuedAt)) {
        stamp = issuedAt;
    } else if (typeof issuedAt === "string" && issuedAt.trim()) {
        const parsed = new Date(issuedAt);
        stamp = !isNaN(parsed.getTime()) ? parsed.getTime() : Date.now();
    } else {
        stamp = Date.now();
    }

    const seed = `${course}|${stamp}`;
    const hash = hash8(seed);

    return `NXR-${course}-${hash}`;
}

/**
 * Validate that a certificate ID matches the expected format.
 * Useful for input validation on verification pages.
 *
 * @param {string} id
 * @returns {boolean}
 */
export function isValidCertificateId(id) {
    if (typeof id !== "string") return false;
    return /^NXR-[A-Z0-9]{1,6}-[A-Z0-9]{8}$/.test(id);
}

/**
 * Parse a certificate ID into its parts.
 * Returns null if the format is invalid.
 *
 * @param {string} id
 * @returns {{ prefix: string, course: string, hash: string } | null}
 */
export function parseCertificateId(id) {
    if (!isValidCertificateId(id)) return null;
    const parts = id.split("-");
    return {
        prefix: parts[0],
        course: parts[1],
        hash: parts[2],
    };
}

/* ------------------------------------------------------------------ */
/*  2. FORMAT COMPLETION DATE                                          */
/* ------------------------------------------------------------------ */

const INDIAN_MONTHS = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
];

/**
 * Format a completion date in a readable Indian English format:
 *   "15 August 2026"
 *
 * Accepts Date, number (timestamp), ISO string, or nothing.
 * Returns a safe fallback ("—") if the date is invalid.
 *
 * @param {Date|number|string} date
 * @returns {string}
 */
export function formatCompletionDate(date) {
    let d;

    if (date instanceof Date) {
        d = date;
    } else if (typeof date === "number" && Number.isFinite(date)) {
        d = new Date(date);
    } else if (typeof date === "string" && date.trim()) {
        d = new Date(date);
    } else {
        return "—";
    }

    if (isNaN(d.getTime())) return "—";

    const day = d.getDate();
    const month = INDIAN_MONTHS[d.getMonth()];
    const year = d.getFullYear();

    if (!day || !month || !year) return "—";

    return `${day} ${month} ${year}`;
}

/* ------------------------------------------------------------------ */
/*  3. VALIDATE CERTIFICATE ELIGIBILITY                                */
/* ------------------------------------------------------------------ */

/**
 * Determine whether a student is eligible for a certificate.
 *
 * Eligibility rules (strict — no shortcuts):
 *   1. All required lessons must be completed.
 *   2. The final assessment must be passed.
 *
 * Matches the exact shape returned by `useLearningProgress.js`:
 *   { completedLessons, completedCount, totalLessons, remainingLessons,
 *     progressPercentage, allLessonsCompleted, isFinalTestPassed,
 *     isCertificateUnlocked, finalTestResult, ... }
 *
 * Returns false for null, undefined, or any partial/malformed progress.
 *
 * @param {object|null} progress
 * @returns {boolean}
 */
export function validateCertificateEligibility(progress) {
    if (!progress || typeof progress !== "object") return false;

    /* Both flags must be explicitly true — no "truthy" coercion */
    const allLessons =
        progress.allLessonsCompleted === true ||
        /* Fallback: recompute from counts if the flag is missing */
        (typeof progress.completedCount === "number" &&
            typeof progress.totalLessons === "number" &&
            progress.totalLessons > 0 &&
            progress.completedCount >= progress.totalLessons);

    const finalPassed = progress.isFinalTestPassed === true;

    /* Also refuse if the hook said it's not unlocked — belt-and-suspenders */
    if (progress.isCertificateUnlocked === false) return false;

    return Boolean(allLessons && finalPassed);
}

/* ------------------------------------------------------------------ */
/*  4. GET CERTIFICATE DATA                                            */
/* ------------------------------------------------------------------ */

/**
 * Build the complete certificate data package for rendering.
 *
 * Returns null if:
 *   - the course is missing / not an object
 *   - the student name is empty
 *   - eligibility requirements are not met
 *   - required progress fields are missing
 *
 * Return shape (consumed by CertificatePage / Certificate.jsx):
 *   {
 *     courseName: string,
 *     courseSlug: string,
 *     courseLevel: string,
 *     courseCategory: string,
 *     studentName: string,
 *     certificateId: string,
 *     completionDate: string,        // formatted "15 August 2026"
 *     completionDateRaw: Date,       // raw Date for further use
 *     issuedAt: number,              // timestamp — used to derive the ID
 *     version: string,               // certificate format version
 *     disclaimer: string,            // "not accredited" notice
 *     isValid: true,                 // marker for the caller
 *   }
 *
 * @param {object|null} course
 * @param {string} studentName
 * @param {object|null} progress
 * @returns {object|null}
 */
export function getCertificateData(course, studentName, progress) {
    /* Guard: course must be a valid object with a title */
    if (!course || typeof course !== "object") return null;
    const courseName = asString(course.title || course.name).trim();
    if (!courseName) return null;

    /* Guard: student name must be non-empty */
    const cleanName = asString(studentName).trim();
    if (!cleanName) return null;

    /* Guard: strict eligibility check */
    if (!validateCertificateEligibility(progress)) return null;

    /* Resolve course slug — prefer course.slug, then derive from title */
    const courseSlug = asString(
        course.slug ||
        courseName
            .toLowerCase()
            .replace(/\+\+/g, "-plus-plus")
            .replace(/\.js/g, "")
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "")
    );

    /* Resolve issued-at timestamp — use final test submission if available */
    let issuedAt;
    if (progress?.finalTestResult?.savedAt) {
        issuedAt = asNumber(progress.finalTestResult.savedAt, 0);
        if (issuedAt <= 0) issuedAt = Date.now();
    } else {
        issuedAt = Date.now();
    }

    const completionDateRaw = new Date(issuedAt);
    const completionDate = formatCompletionDate(completionDateRaw);

    /* Certificate ID — deterministic from (courseSlug, issuedAt) so
       re-rendering the certificate doesn't change its ID */
    const certificateId = generateCertificateId(courseSlug, issuedAt);

    /* Format level and category for the certificate footer */
    const courseLevel = asString(course.level).trim() || "Beginner";
    const courseCategory =
        asString(course.categoryName || course.categoryId).trim() || "";

    /* Honest disclaimer — matches Certificate.jsx's wording */
    const disclaimer =
        "This certificate verifies completion of a NEXORA learning module. " +
        "It is not an accredited professional certification and is not " +
        "recognized by any accreditation body.";

    return {
        courseName,
        courseSlug,
        courseLevel,
        courseCategory,
        studentName: cleanName,
        certificateId,
        completionDate,
        completionDateRaw,
        issuedAt,
        version: CERTIFICATE_VERSION,
        disclaimer,
        isValid: true,
    };
}

/* ------------------------------------------------------------------ */
/*  OPTIONAL HELPERS                                                   */
/* ------------------------------------------------------------------ */

/**
 * Return a human-readable reason why a certificate is not available.
 * Useful for rendering a helpful locked screen.
 *
 * @param {object|null} progress
 * @returns {string}
 */
export function getCertificateLockReason(progress) {
    if (!progress || typeof progress !== "object") {
        return "Progress data is not available.";
    }

    const total = asNumber(progress.totalLessons, 0);
    const completed = asNumber(progress.completedCount, 0);
    const remaining = Math.max(0, total - completed);
    const finalPassed = progress.isFinalTestPassed === true;

    if (total === 0) {
        return "No lessons are available for this course yet.";
    }

    const reasons = [];

    if (completed < total) {
        reasons.push(
            `${remaining} lesson${remaining === 1 ? "" : "s"} still to complete`
        );
    }

    if (!finalPassed) {
        reasons.push("final assessment not passed yet");
    }

    if (reasons.length === 0) {
        return ""; // eligible
    }

    return `Complete ${reasons.join(" and ")} to unlock your certificate.`;
}

/**
 * Verify that a certificate's ID was derived from a given course + date.
 * Useful for a verification page (does NOT claim official accreditation —
 * only checks internal consistency).
 *
 * @param {string} certificateId
 * @param {string} courseSlug
 * @param {Date|number|string} issuedAt
 * @returns {boolean}
 */
export function verifyCertificateId(certificateId, courseSlug, issuedAt) {
    if (!isValidCertificateId(certificateId)) return false;
    const expected = generateCertificateId(courseSlug, issuedAt);
    return certificateId === expected;
}

export default {
    generateCertificateId,
    isValidCertificateId,
    parseCertificateId,
    formatCompletionDate,
    validateCertificateEligibility,
    getCertificateData,
    getCertificateLockReason,
    verifyCertificateId,
};