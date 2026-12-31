import { useState, useEffect, useCallback, useMemo, useRef } from "react";

/* ------------------------------------------------------------------ */
/*  STORAGE KEYS — match the existing useProgress.js keys so that      */
/*  any progress saved by the old hook is preserved.                   */
/* ------------------------------------------------------------------ */

const LESSONS_KEY = "nexora_learning_progress_v1";
const QUIZ_KEY = "nexora_quiz_results_v1";

/* ------------------------------------------------------------------ */
/*  SAFE LOCALSTORAGE HELPERS                                          */
/* ------------------------------------------------------------------ */

function isBrowser() {
    return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readJSON(key, fallback) {
    if (!isBrowser()) return fallback;
    try {
        const raw = window.localStorage.getItem(key);
        if (!raw) return fallback;
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === "object" ? parsed : fallback;
    } catch (err) {
        console.warn(`[useLearningProgress] Failed to read ${key}:`, err);
        return fallback;
    }
}

function writeJSON(key, value) {
    if (!isBrowser()) return;
    try {
        window.localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
        // Storage may be full, disabled, or in private mode
        console.warn(`[useLearningProgress] Failed to write ${key}:`, err);
    }
}

/**
 * Normalize a stored completed-lessons entry.
 * Accepts either:
 *  - an array of lesson-id strings (legacy format)
 *  - an object map: { [courseSlug]: [lessonId, ...] }
 * Returns an object map.
 */
function normalizeLessonStore(raw) {
    if (!raw || typeof raw !== "object") return {};

    /* Legacy array format: treat as un-scoped — put under "__global__" */
    if (Array.isArray(raw)) {
        return { __global__: raw.filter((x) => typeof x === "string") };
    }

    /* If the stored object has a `completed` array (old hook format) */
    if (Array.isArray(raw.completed)) {
        return { __global__: raw.completed.filter((x) => typeof x === "string") };
    }

    /* New format: { [courseSlug]: string[] } */
    const out = {};
    for (const [key, val] of Object.entries(raw)) {
        if (Array.isArray(val)) {
            out[key] = val.filter((x) => typeof x === "string");
        }
    }
    return out;
}

/**
 * Normalize quiz-result store.
 * Format: { [courseSlug]: { quiz?: {...}, finalTest?: {...} } }
 */
function normalizeQuizStore(raw) {
    if (!raw || typeof raw !== "object") return {};
    const out = {};
    for (const [slug, entry] of Object.entries(raw)) {
        if (entry && typeof entry === "object") {
            out[slug] = { ...entry };
        }
    }
    return out;
}

/* ------------------------------------------------------------------ */
/*  HOOK                                                               */
/* ------------------------------------------------------------------ */

/**
 * useLearningProgress — track per-course lesson completion + quiz results.
 *
 * @param {string} courseSlug  — required to isolate progress per course
 * @param {object} options     — { totalLessons?: number, quizPassingPercentage?: number }
 *
 * @returns {{
 *   completedLessons: string[],
 *   completedCount: number,
 *   totalLessons: number,
 *   remainingLessons: number,
 *   progressPercentage: number,
 *   quizScores: object,
 *   finalTestResult: object | null,
 *   isFinalTestPassed: boolean,
 *   isCertificateUnlocked: boolean,
 *   markLessonComplete: (lessonId: string) => void,
 *   unmarkLessonComplete: (lessonId: string) => void,
 *   isLessonCompleted: (lessonId: string) => boolean,
 *   saveQuizScore: (payload: object) => void,
 *   saveFinalTestResult: (payload: object) => void,
 *   resetCourseProgress: () => void,
 * }}
 */
export default function useLearningProgress(courseSlug, options = {}) {
    const {
        totalLessons: totalLessonsOverride,
        quizPassingPercentage: passingPctOverride,
    } = options;

    /* -------- Load initial state (once per mount) -------- */
    const [lessonStore, setLessonStore] = useState(() =>
        normalizeLessonStore(readJSON(LESSONS_KEY, {}))
    );

    const [quizStore, setQuizStore] = useState(() =>
        normalizeQuizStore(readJSON(QUIZ_KEY, {}))
    );

    /* -------- Persist on change (skip first render to avoid clobbering) -------- */
    const firstLessonWrite = useRef(true);
    const firstQuizWrite = useRef(true);

    useEffect(() => {
        if (firstLessonWrite.current) {
            firstLessonWrite.current = false;
            return;
        }
        writeJSON(LESSONS_KEY, lessonStore);
    }, [lessonStore]);

    useEffect(() => {
        if (firstQuizWrite.current) {
            firstQuizWrite.current = false;
            return;
        }
        writeJSON(QUIZ_KEY, quizStore);
    }, [quizStore]);

    /* -------- Cross-tab sync: re-read when another tab changes storage -------- */
    useEffect(() => {
        if (!isBrowser()) return;
        const onStorage = (e) => {
            if (e.key === LESSONS_KEY) {
                setLessonStore(normalizeLessonStore(readJSON(LESSONS_KEY, {})));
            }
            if (e.key === QUIZ_KEY) {
                setQuizStore(normalizeQuizStore(readJSON(QUIZ_KEY, {})));
            }
        };
        window.addEventListener("storage", onStorage);
        return () => window.removeEventListener("storage", onStorage);
    }, []);

    /* -------- Derived values for the active course -------- */

    /* Lessons completed for THIS course (never falls back to __global__) */
    const completedLessons = useMemo(() => {
        if (!courseSlug) return [];
        const list = lessonStore[courseSlug];
        return Array.isArray(list) ? list : [];
    }, [lessonStore, courseSlug]);

    const completedCount = completedLessons.length;

    /* Total lessons — explicit prop overrides; else 0 until parent provides */
    const totalLessons = useMemo(() => {
        if (typeof totalLessonsOverride === "number" && totalLessonsOverride >= 0) {
            return totalLessonsOverride;
        }
        return 0;
    }, [totalLessonsOverride]);

    const remainingLessons = useMemo(
        () => Math.max(0, totalLessons - completedCount),
        [totalLessons, completedCount]
    );

    const progressPercentage = useMemo(() => {
        if (totalLessons <= 0) return 0;
        return Math.min(100, Math.round((completedCount / totalLessons) * 100));
    }, [completedCount, totalLessons]);

    /* Quiz results for THIS course */
    const courseQuizData = useMemo(() => {
        if (!courseSlug) return {};
        return quizStore[courseSlug] || {};
    }, [quizStore, courseSlug]);

    const quizScores = courseQuizData.quiz || null;
    const finalTestResult = courseQuizData.finalTest || null;

    /* Determine whether the final test was passed. */
    const isFinalTestPassed = useMemo(() => {
        if (!finalTestResult) return false;

        /* Explicit passed flag takes priority */
        if (typeof finalTestResult.passed === "boolean") {
            return finalTestResult.passed;
        }

        /* Otherwise compute from percentage + passingPercentage */
        const pct = Number(finalTestResult.percentage);
        const passMark =
            Number(passingPctOverride) ||
            Number(finalTestResult.passingPercentage) ||
            70;

        if (!isNaN(pct)) return pct >= passMark;
        return false;
    }, [finalTestResult, passingPctOverride]);

    /* All required lessons completed? */
    const allLessonsCompleted = useMemo(() => {
        if (totalLessons <= 0) return false;
        return completedCount >= totalLessons;
    }, [completedCount, totalLessons]);

    /* Certificate unlocks ONLY when lessons are all done AND final test passed */
    const isCertificateUnlocked = useMemo(
        () => allLessonsCompleted && isFinalTestPassed,
        [allLessonsCompleted, isFinalTestPassed]
    );

    /* -------- Mutators -------- */

    const markLessonComplete = useCallback(
        (lessonId) => {
            if (!courseSlug || !lessonId) return;
            setLessonStore((prev) => {
                const existing = Array.isArray(prev[courseSlug]) ? prev[courseSlug] : [];
                if (existing.includes(lessonId)) return prev;
                return { ...prev, [courseSlug]: [...existing, lessonId] };
            });
        },
        [courseSlug]
    );

    const unmarkLessonComplete = useCallback(
        (lessonId) => {
            if (!courseSlug || !lessonId) return;
            setLessonStore((prev) => {
                const existing = Array.isArray(prev[courseSlug]) ? prev[courseSlug] : [];
                if (!existing.includes(lessonId)) return prev;
                return {
                    ...prev,
                    [courseSlug]: existing.filter((id) => id !== lessonId),
                };
            });
        },
        [courseSlug]
    );

    const isLessonCompleted = useCallback(
        (lessonId) => {
            if (!lessonId) return false;
            return completedLessons.includes(lessonId);
        },
        [completedLessons]
    );

    /**
     * Save a regular quiz (not final test) result for this course.
     * payload: { correct, total, percentage, passed, ... any extra fields }
     */
    const saveQuizScore = useCallback(
        (payload) => {
            if (!courseSlug || !payload) return;
            setQuizStore((prev) => {
                const courseEntry = prev[courseSlug] || {};
                return {
                    ...prev,
                    [courseSlug]: {
                        ...courseEntry,
                        quiz: {
                            ...payload,
                            savedAt: Date.now(),
                        },
                    },
                };
            });
        },
        [courseSlug]
    );

    /**
     * Save the final assessment result for this course.
     * payload: { correct, total, percentage, passed, passingPercentage, ... }
     */
    const saveFinalTestResult = useCallback(
        (payload) => {
            if (!courseSlug || !payload) return;
            setQuizStore((prev) => {
                const courseEntry = prev[courseSlug] || {};
                return {
                    ...prev,
                    [courseSlug]: {
                        ...courseEntry,
                        finalTest: {
                            ...payload,
                            savedAt: Date.now(),
                        },
                    },
                };
            });
        },
        [courseSlug]
    );

    /**
     * Clear all saved progress for the current course only.
     * Other courses are untouched.
     */
    const resetCourseProgress = useCallback(() => {
        if (!courseSlug) return;
        setLessonStore((prev) => {
            if (!prev[courseSlug]) return prev;
            const next = { ...prev };
            delete next[courseSlug];
            return next;
        });
        setQuizStore((prev) => {
            if (!prev[courseSlug]) return prev;
            const next = { ...prev };
            delete next[courseSlug];
            return next;
        });
    }, [courseSlug]);

    /* -------- Public API -------- */

    return {
        /* Lesson state */
        completedLessons,
        completedCount,
        totalLessons,
        remainingLessons,
        progressPercentage,
        allLessonsCompleted,

        /* Quiz / final test state */
        quizScores,
        finalTestResult,
        isFinalTestPassed,

        /* Certificate */
        isCertificateUnlocked,

        /* Mutators */
        markLessonComplete,
        unmarkLessonComplete,
        isLessonCompleted,
        saveQuizScore,
        saveFinalTestResult,
        resetCourseProgress,
    };
}