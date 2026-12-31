/* ------------------------------------------------------------------ */
/*  NEXORA PROGRESS UTILITIES                                          */
/*  Pure JavaScript — no React hooks, no side effects.                 */
/*  Matches lessonData.js structure:                                   */
/*    chapters = [                                                     */
/*      { id, title, description, lessons: [{ id, title, ... }] }      */
/*    ]                                                                */
/*  completedLessons = string[]  (lesson IDs)                          */
/* ------------------------------------------------------------------ */

/**
 * Safely coerce a value to an array.
 * Returns [] for null/undefined/non-arrays.
 * @param {any} value
 * @returns {any[]}
 */
function toArray(value) {
    return Array.isArray(value) ? value : [];
}

/**
 * Safely normalize a value to a string (used for ID comparisons).
 * Returns "" for null/undefined.
 * @param {any} value
 * @returns {string}
 */
function asString(value) {
    if (value === null || value === undefined) return "";
    return String(value);
}

/**
 * Safely coerce a value to a finite number.
 * @param {any} value
 * @param {number} fallback
 * @returns {number}
 */
function asNumber(value, fallback = 0) {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
}

/**
 * Collect every valid lesson from a chapters array.
 * Deduplicates by lesson id so a malformed dataset can never
 * cause the same lesson to be counted twice.
 *
 * @param {Array} chapters
 * @returns {Array<{ id: string, chapterId: string, chapterIndex: number, lesson: object }>}
 */
export function flattenLessons(chapters) {
    const safeChapters = toArray(chapters);
    const seenIds = new Set();
    const flat = [];

    for (let ci = 0; ci < safeChapters.length; ci++) {
        const ch = safeChapters[ci];
        if (!ch || typeof ch !== "object") continue;

        const lessons = toArray(ch.lessons);
        for (const lesson of lessons) {
            if (!lesson || typeof lesson !== "object") continue;

            const id = asString(lesson.id);
            if (!id) continue; // lessons without an id are skipped

            if (seenIds.has(id)) continue; // dedupe
            seenIds.add(id);

            flat.push({
                id,
                chapterId: asString(ch.id),
                chapterIndex: ci,
                lesson,
            });
        }
    }

    return flat;
}

/**
 * Build a Set of completed lesson IDs from the raw completedLessons array.
 * Normalizes to strings, drops empties, deduplicates.
 *
 * @param {string[]} completedLessons
 * @returns {Set<string>}
 */
function toCompletedSet(completedLessons) {
    const set = new Set();
    for (const raw of toArray(completedLessons)) {
        const id = asString(raw);
        if (id) set.add(id);
    }
    return set;
}

/* ------------------------------------------------------------------ */
/*  REQUIRED EXPORTS                                                   */
/* ------------------------------------------------------------------ */

/**
 * 1. Calculate total lessons across all chapters.
 * Counts only lessons with a valid `id` — deduplicates by id.
 *
 * @param {Array} chapters  — chapters[] from lessonData[slug].chapters
 * @returns {number}
 */
export function calculateTotalLessons(chapters) {
    return flattenLessons(chapters).length;
}

/**
 * 2. Count completed lessons across all chapters.
 * Only counts lessons that actually exist in the given chapters —
 * stale IDs in completedLessons (from an old version of the course)
 * are ignored.
 *
 * @param {Array} chapters
 * @param {string[]} completedLessons
 * @returns {number}
 */
export function calculateCompletedLessons(chapters, completedLessons) {
    const validLessons = flattenLessons(chapters);
    if (validLessons.length === 0) return 0;

    const completedSet = toCompletedSet(completedLessons);
    if (completedSet.size === 0) return 0;

    let count = 0;
    for (const { id } of validLessons) {
        if (completedSet.has(id)) count++;
    }
    return count;
}

/**
 * 3. Calculate progress percentage.
 * Returns an integer between 0 and 100. Returns 0 if total is 0
 * or negative (avoids NaN / Infinity from invalid input).
 *
 * @param {number} totalLessons
 * @param {number} completedCount
 * @returns {number}
 */
export function calculateProgressPercentage(totalLessons, completedCount) {
    const total = asNumber(totalLessons, 0);
    const completed = asNumber(completedCount, 0);

    if (total <= 0) return 0;

    /* Clamp completed to [0, total] so progress never goes below 0
       or above 100 even if the caller passes bad data */
    const clamped = Math.max(0, Math.min(total, completed));

    return Math.round((clamped / total) * 100);
}

/**
 * 4. Check whether a lesson is completed.
 * Tolerates null/undefined inputs and ID type mismatches.
 *
 * @param {string} lessonId
 * @param {string[]} completedLessons
 * @returns {boolean}
 */
export function isLessonCompleted(lessonId, completedLessons) {
    const id = asString(lessonId);
    if (!id) return false;

    const set = toCompletedSet(completedLessons);
    return set.has(id);
}

/**
 * 5. Return the first incomplete lesson.
 * Returns null when every lesson is complete, when the chapters
 * array is empty, or when the input is invalid.
 *
 * Return value: { chapterId, lesson, index } — where `index` is the
 * flattened position (matches the order used in navigation).
 *
 * @param {Array} chapters
 * @param {string[]} completedLessons
 * @returns {{ chapterId: string, lesson: object, index: number } | null}
 */
export function getNextIncompleteLesson(chapters, completedLessons) {
    const validLessons = flattenLessons(chapters);
    if (validLessons.length === 0) return null;

    const completedSet = toCompletedSet(completedLessons);

    for (let i = 0; i < validLessons.length; i++) {
        const entry = validLessons[i];
        if (!completedSet.has(entry.id)) {
            return {
                chapterId: entry.chapterId,
                lesson: entry.lesson,
                index: i,
            };
        }
    }

    /* All lessons complete */
    return null;
}

/**
 * 6. Return true only when all required lessons are complete.
 * Returns false for empty/invalid chapters (cannot be "all done"
 * if there is nothing to complete).
 *
 * @param {Array} chapters
 * @param {string[]} completedLessons
 * @returns {boolean}
 */
export function areAllLessonsCompleted(chapters, completedLessons) {
    const total = calculateTotalLessons(chapters);
    if (total === 0) return false;

    const completed = calculateCompletedLessons(chapters, completedLessons);
    return completed >= total;
}

/**
 * 7. Return a full progress summary for a course.
 *
 * @param {Array} chapters
 * @param {string[]} completedLessons
 * @returns {{
 *   totalLessons: number,
 *   completedLessons: number,
 *   remainingLessons: number,
 *   percentage: number,
 *   allCompleted: boolean,
 * }}
 */
export function getCourseProgress(chapters, completedLessons) {
    const total = calculateTotalLessons(chapters);
    const completed = calculateCompletedLessons(chapters, completedLessons);
    const remaining = Math.max(0, total - completed);
    const percentage = calculateProgressPercentage(total, completed);
    const allCompleted = total > 0 && completed >= total;

    return {
        totalLessons: total,
        completedLessons: completed,
        remainingLessons: remaining,
        percentage,
        allCompleted,
    };
}

/* ------------------------------------------------------------------ */
/*  OPTIONAL HELPERS — useful for pages that need more context         */
/* ------------------------------------------------------------------ */

/**
 * Get the total lesson count from a course object when chapters
 * are not available (fallback to courseData.js metadata).
 *
 * @param {object|null} course
 * @returns {number}
 */
export function getCourseTotalLessonsFallback(course) {
    if (!course || typeof course !== "object") return 0;
    return Math.max(0, asNumber(course.totalLessons, 0));
}

/**
 * Resolve total lessons preferring real chapter data over course metadata.
 *
 * @param {Array} chapters
 * @param {object|null} course
 * @returns {number}
 */
export function resolveTotalLessons(chapters, course) {
    const fromChapters = calculateTotalLessons(chapters);
    if (fromChapters > 0) return fromChapters;
    return getCourseTotalLessonsFallback(course);
}

/**
 * Filter a completedLessons array down to only IDs that actually
 * exist in the given chapters. Useful for cleaning up stale IDs.
 *
 * @param {Array} chapters
 * @param {string[]} completedLessons
 * @returns {string[]}
 */
export function filterValidCompletedLessons(chapters, completedLessons) {
    const validIds = new Set(flattenLessons(chapters).map((l) => l.id));
    const result = [];
    const seen = new Set();

    for (const raw of toArray(completedLessons)) {
        const id = asString(raw);
        if (!id) continue;
        if (!validIds.has(id)) continue;
        if (seen.has(id)) continue;
        seen.add(id);
        result.push(id);
    }

    return result;
}

/**
 * Get a specific lesson by its id along with its chapter context.
 * Returns null if not found.
 *
 * @param {Array} chapters
 * @param {string} lessonId
 * @returns {{ chapterId: string, lesson: object, index: number } | null}
 */
export function getLessonById(chapters, lessonId) {
    const id = asString(lessonId);
    if (!id) return null;

    const flat = flattenLessons(chapters);
    const index = flat.findIndex((entry) => entry.id === id);
    if (index < 0) return null;

    const entry = flat[index];
    return {
        chapterId: entry.chapterId,
        lesson: entry.lesson,
        index,
    };
}

/**
 * Get the next lesson (complete or not) after a given lesson id.
 * Returns null if the given lesson is the last one or not found.
 *
 * @param {Array} chapters
 * @param {string} currentLessonId
 * @returns {{ chapterId: string, lesson: object, index: number } | null}
 */
export function getNextLesson(chapters, currentLessonId) {
    const current = getLessonById(chapters, currentLessonId);
    if (!current) return null;

    const flat = flattenLessons(chapters);
    const nextIndex = current.index + 1;
    if (nextIndex >= flat.length) return null;

    const entry = flat[nextIndex];
    return {
        chapterId: entry.chapterId,
        lesson: entry.lesson,
        index: nextIndex,
    };
}

/**
 * Get the previous lesson before a given lesson id.
 * Returns null if the given lesson is the first one or not found.
 *
 * @param {Array} chapters
 * @param {string} currentLessonId
 * @returns {{ chapterId: string, lesson: object, index: number } | null}
 */
export function getPreviousLesson(chapters, currentLessonId) {
    const current = getLessonById(chapters, currentLessonId);
    if (!current) return null;

    const flat = flattenLessons(chapters);
    const prevIndex = current.index - 1;
    if (prevIndex < 0) return null;

    const entry = flat[prevIndex];
    return {
        chapterId: entry.chapterId,
        lesson: entry.lesson,
        index: prevIndex,
    };
}

export default {
    calculateTotalLessons,
    calculateCompletedLessons,
    calculateProgressPercentage,
    isLessonCompleted,
    getNextIncompleteLesson,
    areAllLessonsCompleted,
    getCourseProgress,
    flattenLessons,
    getCourseTotalLessonsFallback,
    resolveTotalLessons,
    filterValidCompletedLessons,
    getLessonById,
    getNextLesson,
    getPreviousLesson,
};