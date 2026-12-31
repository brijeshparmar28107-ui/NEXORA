import { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    ArrowLeft,
    Award,
    Lock,
    CheckCircle2,
    XCircle,
    Printer,
    Home,
    BookOpen,
    Trophy,
    Calendar,
    Hash,
    Sparkles,
    FileQuestion,
    Target,
    ChevronRight,
    Info,
} from "lucide-react";

import {
    getCourseBySlug,
    getCategoryBySlug,
} from "../../data/courseData";
import { lessonData } from "../../data/lessonData";
import { quizData } from "../../data/quizData";
import { supabase } from "../../lib/supabase";

/* ------------------------------------------------------------------ */
/*  STORAGE KEYS (read-only here)                                      */
/* ------------------------------------------------------------------ */

const PROGRESS_KEY = "nexora_learning_progress_v1";
const QUIZ_RESULTS_KEY = "nexora_quiz_results_v1";

/* ------------------------------------------------------------------ */
/*  READ HELPERS                                                       */
/* ------------------------------------------------------------------ */

function readLessonProgress(courseSlug) {
    try {
        const raw = localStorage.getItem(PROGRESS_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        const byCourse = parsed?.byCourse || {};
        const ids = byCourse[courseSlug];
        return Array.isArray(ids) ? ids : [];
    } catch {
        return [];
    }
}

function readFinalTestResult(courseSlug) {
    try {
        const raw = localStorage.getItem(QUIZ_RESULTS_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        const result = parsed?.[courseSlug]?.finalTest;
        return result || null;
    } catch {
        return null;
    }
}

/* ------------------------------------------------------------------ */
/*  FLATTEN LESSONS (same logic as CoursePage)                         */
/* ------------------------------------------------------------------ */

function flattenLessons(courseLessonData) {
    if (!courseLessonData || !Array.isArray(courseLessonData.chapters)) {
        return [];
    }
    const flat = [];
    courseLessonData.chapters.forEach((chapter) => {
        if (!Array.isArray(chapter.lessons)) return;
        chapter.lessons.forEach((lesson) => {
            flat.push({
                id: lesson.id,
                title: lesson.title,
            });
        });
    });
    return flat;
}

/* ------------------------------------------------------------------ */
/*  STUDENT NAME (from Supabase session, with safe fallback)           */
/* ------------------------------------------------------------------ */

function getStudentNameFromUser(user) {
    if (!user) return "Student";
    const meta = user.user_metadata || {};
    if (meta.full_name && String(meta.full_name).trim()) {
        return String(meta.full_name).trim();
    }
    if (meta.name && String(meta.name).trim()) {
        return String(meta.name).trim();
    }
    if (user.email) {
        const prefix = String(user.email).split("@")[0];
        if (prefix) return prefix;
    }
    return "Student";
}

/* ------------------------------------------------------------------ */
/*  CERTIFICATE ID (deterministic, based on course + student)          */
/* ------------------------------------------------------------------ */

function makeCertificateId(courseSlug, studentName) {
    const coursePart = String(courseSlug || "")
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 24);

    const studentPart = String(studentName || "STUDENT")
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "")
        .slice(0, 6);

    return `NEXORA-${coursePart}-${studentPart}`;
}

/* ------------------------------------------------------------------ */
/*  DATE FORMAT                                                        */
/* ------------------------------------------------------------------ */

function formatDate(ts) {
    const date = ts ? new Date(ts) : new Date();
    return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
}

/* ------------------------------------------------------------------ */
/*  PRINT STYLES (injected once)                                       */
/* ------------------------------------------------------------------ */

function PrintStyles() {
    return (
        <style>{`
            @media print {
                body * { visibility: hidden !important; }
                .cert-printable, .cert-printable * { visibility: visible !important; }
                .cert-printable {
                    position: absolute !important;
                    left: 0; top: 0;
                    width: 100%;
                    margin: 0 !important;
                    padding: 0 !important;
                }
                .cert-no-print { display: none !important; }
                @page { margin: 12mm; }
            }
        `}</style>
    );
}

/* ------------------------------------------------------------------ */
/*  LOCKED STATE                                                       */
/* ------------------------------------------------------------------ */

function LockedState({
    course,
    courseSlug,
    totalLessons,
    completedLessons,
    finalPassed,
    finalScore,
    passingPercentage,
}) {
    const lessonsRemaining = Math.max(totalLessons - completedLessons, 0);
    const lessonsDone = totalLessons > 0 && completedLessons >= totalLessons;

    const requirements = [
        {
            label: "Complete all lessons",
            detail:
                totalLessons > 0
                    ? `${completedLessons} of ${totalLessons} lessons complete`
                    : "Lesson content not yet available",
            met: lessonsDone,
            icon: BookOpen,
        },
        {
            label: "Pass the final assessment",
            detail: finalPassed
                ? `Passed${typeof finalScore === "number" ? ` (${finalScore}%)` : ""}`
                : typeof finalScore === "number"
                    ? `Not passed yet — need ${passingPercentage}%`
                    : "Final assessment not taken yet",
            met: finalPassed,
            icon: FileQuestion,
        },
    ];

    const allRequirementsMet = requirements.every((r) => r.met);

    return (
        <div className="max-w-3xl mx-auto">
            <div className="rounded-3xl bg-white border border-[#7C3AED]/10 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.12)] p-8 sm:p-12">
                {/* Lock icon */}
                <div className="flex justify-center mb-5">
                    <div className="relative">
                        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#F3EEFF] to-white border border-[#7C3AED]/15 flex items-center justify-center">
                            <Lock className="w-9 h-9 text-[#7C3AED]" />
                        </div>
                        <div className="absolute -inset-2 rounded-2xl bg-[#7C3AED]/15 blur-xl -z-10" />
                    </div>
                </div>

                <div className="text-center mb-8">
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7C3AED] mb-2">
                        Certificate Locked
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-bold text-[#20213A] mb-2">
                        Almost there!
                    </h2>
                    <p className="text-sm text-[#20213A]/60 max-w-md mx-auto">
                        Complete the requirements below to unlock your
                        certificate for{" "}
                        <strong className="text-[#20213A]">
                            {course.title}
                        </strong>
                        .
                    </p>
                </div>

                {/* Requirements checklist */}
                <div className="space-y-3 mb-8">
                    {requirements.map((req) => {
                        const Icon = req.icon;
                        return (
                            <div
                                key={req.label}
                                className={`flex items-start gap-3 p-4 rounded-2xl border ${req.met
                                        ? "bg-emerald-50 border-emerald-200"
                                        : "bg-[#FAF8FF] border-[#7C3AED]/12"
                                    }`}
                            >
                                <div
                                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${req.met
                                            ? "bg-emerald-500 text-white"
                                            : "bg-[#F3EEFF] text-[#7C3AED]"
                                        }`}
                                >
                                    {req.met ? (
                                        <CheckCircle2 className="w-5 h-5" />
                                    ) : (
                                        <Icon className="w-5 h-5" />
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p
                                        className={`text-sm font-bold ${req.met
                                                ? "text-emerald-800"
                                                : "text-[#20213A]"
                                            }`}
                                    >
                                        {req.label}
                                    </p>
                                    <p
                                        className={`text-xs mt-0.5 ${req.met
                                                ? "text-emerald-700"
                                                : "text-[#20213A]/55"
                                            }`}
                                    >
                                        {req.detail}
                                    </p>
                                </div>
                                <span
                                    className={`text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg shrink-0 ${req.met
                                            ? "bg-emerald-100 text-emerald-700"
                                            : "bg-[#F3EEFF] text-[#7C3AED]"
                                        }`}
                                >
                                    {req.met ? "Done" : "Pending"}
                                </span>
                            </div>
                        );
                    })}
                </div>

                {/* What's left */}
                {!allRequirementsMet && (
                    <div className="mb-8 p-4 rounded-xl bg-[#F3EEFF] border border-[#7C3AED]/15">
                        <div className="flex items-start gap-2">
                            <Info className="w-4 h-4 text-[#7C3AED] shrink-0 mt-0.5" />
                            <p className="text-xs text-[#20213A]/75 leading-relaxed">
                                {lessonsRemaining > 0 && (
                                    <>
                                        You have{" "}
                                        <strong>
                                            {lessonsRemaining}{" "}
                                            {lessonsRemaining === 1
                                                ? "lesson"
                                                : "lessons"}
                                        </strong>{" "}
                                        remaining.{" "}
                                    </>
                                )}
                                {!finalPassed && (
                                    <>
                                        Take the final assessment and score at
                                        least{" "}
                                        <strong>{passingPercentage}%</strong> to
                                        pass.{" "}
                                    </>
                                )}
                                Return to this page once both are complete —
                                your certificate will unlock automatically.
                            </p>
                        </div>
                    </div>
                )}

                {/* Action buttons */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                    <Link
                        to={`/course/${courseSlug}`}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] text-white text-sm font-bold shadow-lg shadow-[#7C3AED]/30 hover:shadow-[#7C3AED]/50 transition-shadow"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to course
                    </Link>
                    <Link
                        to={`/quiz/${courseSlug}/final`}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#20213A] text-sm font-semibold border-2 border-[#7C3AED]/15 hover:border-[#7C3AED]/40 hover:bg-[#F3EEFF] transition-all"
                    >
                        <FileQuestion className="w-4 h-4 text-[#7C3AED]" />
                        Take final assessment
                    </Link>
                </div>
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  CERTIFICATE (unlocked)                                             */
/* ------------------------------------------------------------------ */

function Certificate({
    course,
    category,
    studentName,
    certificateId,
    completionDate,
    finalScore,
    passingPercentage,
}) {
    return (
        <div className="max-w-5xl mx-auto">
            {/* Action bar (hidden on print) */}
            <div className="cert-no-print flex flex-col sm:flex-row items-center justify-between gap-3 mb-6">
                <Link
                    to={`/course/${course.slug}`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#20213A] text-sm font-semibold border-2 border-[#7C3AED]/15 hover:border-[#7C3AED]/40 hover:bg-[#F3EEFF] transition-all"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to course
                </Link>
                <div className="flex items-center gap-2">
                    <Link
                        to="/learning"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#20213A] text-sm font-semibold border-2 border-[#7C3AED]/15 hover:border-[#7C3AED]/40 hover:bg-[#F3EEFF] transition-all"
                    >
                        <Home className="w-4 h-4" />
                        Learning Hub
                    </Link>
                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] text-white text-sm font-bold shadow-lg shadow-[#7C3AED]/30 hover:shadow-[#7C3AED]/50 transition-shadow"
                    >
                        <Printer className="w-4 h-4" />
                        Print / Save PDF
                    </button>
                </div>
            </div>

            {/* The certificate itself */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="cert-printable relative bg-white rounded-2xl border-[10px] border-[#7C3AED] shadow-2xl shadow-purple-300/40 p-8 sm:p-12 lg:p-16 text-center overflow-hidden"
            >
                {/* Decorative corner ornaments */}
                <div className="absolute top-0 left-0 w-20 h-20 sm:w-24 sm:h-24 border-t-4 border-l-4 border-[#A78BFA] rounded-tl-2xl pointer-events-none" />
                <div className="absolute top-0 right-0 w-20 h-20 sm:w-24 sm:h-24 border-t-4 border-r-4 border-[#A78BFA] rounded-tr-2xl pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-20 h-20 sm:w-24 sm:h-24 border-b-4 border-l-4 border-[#A78BFA] rounded-bl-2xl pointer-events-none" />
                <div className="absolute bottom-0 right-0 w-20 h-20 sm:w-24 sm:h-24 border-b-4 border-r-4 border-[#A78BFA] rounded-br-2xl pointer-events-none" />

                {/* Faint dot pattern */}
                <div
                    className="absolute inset-0 opacity-[0.04] pointer-events-none"
                    style={{
                        backgroundImage:
                            "radial-gradient(circle, #7C3AED 1px, transparent 1px)",
                        backgroundSize: "28px 28px",
                    }}
                />

                <div className="relative">
                    {/* Brand seal */}
                    <div className="inline-flex items-center justify-center mb-6">
                        <div className="relative">
                            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-[#7C3AED] to-[#A78BFA] flex items-center justify-center shadow-xl shadow-[#7C3AED]/40">
                                <Award
                                    className="w-10 h-10 sm:w-12 sm:h-12 text-white"
                                    strokeWidth={2.2}
                                />
                            </div>
                            <div className="absolute -inset-2 rounded-full bg-[#7C3AED]/20 blur-xl -z-10" />
                        </div>
                    </div>

                    {/* Header */}
                    <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.25em] text-[#7C3AED] mb-3">
                        Certificate of Completion
                    </p>

                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#20213A] mb-2 tracking-tight">
                        NEX<span className="text-[#7C3AED]">ORA</span> Learning
                        Hub
                    </h1>

                    <div className="w-20 h-1 bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] rounded-full mx-auto mb-8" />

                    {/* Presented to */}
                    <p className="text-sm sm:text-base text-[#20213A]/60 mb-3">
                        This certificate is proudly presented to
                    </p>

                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#20213A] mb-6 px-4 break-words">
                        {studentName}
                    </h2>

                    <p className="text-sm sm:text-base text-[#20213A]/60 mb-3">
                        for successfully completing the course
                    </p>

                    <h3 className="text-2xl sm:text-3xl font-bold text-[#7C3AED] mb-2 px-4 break-words">
                        {course.title}
                    </h3>

                    {category && (
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#20213A]/50 mb-8">
                            {category.title} · {course.level} ·{" "}
                            {course.duration}
                        </p>
                    )}

                    {/* Score badge */}
                    {typeof finalScore === "number" && (
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-bold mb-8">
                            <Trophy className="w-4 h-4" />
                            Final assessment passed · {finalScore}% (min{" "}
                            {passingPercentage}%)
                        </div>
                    )}

                    {/* Meta row */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto mb-8 text-center">
                        <div className="p-4 rounded-xl bg-[#FAF8FF] border border-[#7C3AED]/10">
                            <div className="flex items-center justify-center gap-1.5 mb-1">
                                <Calendar className="w-3.5 h-3.5 text-[#7C3AED]" />
                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#20213A]/50">
                                    Date
                                </span>
                            </div>
                            <p className="text-sm font-semibold text-[#20213A]">
                                {completionDate}
                            </p>
                        </div>
                        <div className="p-4 rounded-xl bg-[#FAF8FF] border border-[#7C3AED]/10">
                            <div className="flex items-center justify-center gap-1.5 mb-1">
                                <Hash className="w-3.5 h-3.5 text-[#7C3AED]" />
                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#20213A]/50">
                                    Certificate ID
                                </span>
                            </div>
                            <p className="text-xs font-mono font-semibold text-[#20213A] break-all">
                                {certificateId}
                            </p>
                        </div>
                        <div className="p-4 rounded-xl bg-[#FAF8FF] border border-[#7C3AED]/10">
                            <div className="flex items-center justify-center gap-1.5 mb-1">
                                <Sparkles className="w-3.5 h-3.5 text-[#7C3AED]" />
                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#20213A]/50">
                                    Issued by
                                </span>
                            </div>
                            <p className="text-sm font-semibold text-[#20213A]">
                                NEXORA
                            </p>
                        </div>
                    </div>

                    {/* Fine print */}
                    <div className="p-4 rounded-xl bg-[#F3EEFF] border border-[#7C3AED]/15 max-w-2xl mx-auto">
                        <p className="text-[10px] sm:text-xs text-[#20213A]/65 leading-relaxed">
                            This certificate verifies completion of the NEXORA{" "}
                            <strong>{course.title}</strong> learning module —
                            including all lessons and the final assessment. It
                            is a record of self-paced learning and is not an
                            accredited professional certification.
                        </p>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  NOT FOUND STATE                                                    */
/* ------------------------------------------------------------------ */

function CourseNotFound({ courseSlug }) {
    return (
        <div className="max-w-md mx-auto text-center">
            <div className="rounded-2xl bg-white border border-[#7C3AED]/10 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.12)] p-10">
                <div className="w-20 h-20 rounded-2xl bg-[#F3EEFF] flex items-center justify-center mx-auto mb-5">
                    <Award className="w-9 h-9 text-[#7C3AED]" />
                </div>
                <h1 className="text-2xl font-bold text-[#20213A] mb-2">
                    Course not found
                </h1>
                <p className="text-sm text-[#20213A]/55 mb-6">
                    "{courseSlug}" is not a valid course, so no certificate is
                    available.
                </p>
                <Link
                    to="/learning"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] text-white text-sm font-semibold shadow-lg shadow-[#7C3AED]/30"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Learning Hub
                </Link>
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  TOP BAR                                                            */
/* ------------------------------------------------------------------ */

function TopBar({ course }) {
    return (
        <div className="cert-no-print sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-[#7C3AED]/10">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-[72px] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                    {course && (
                        <Link
                            to={`/course/${course.slug}`}
                            className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#F3EEFF] hover:bg-[#7C3AED]/10 text-[#20213A] hover:text-[#7C3AED] text-sm font-semibold transition-colors border border-[#7C3AED]/10 shrink-0"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            <span className="hidden sm:inline truncate max-w-[200px]">
                                Back to {course.title}
                            </span>
                            <span className="sm:hidden">Back</span>
                        </Link>
                    )}
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#A78BFA] flex items-center justify-center shadow-lg shadow-[#7C3AED]/30">
                        <Award
                            className="w-5 h-5 text-white"
                            strokeWidth={2.2}
                        />
                    </div>
                    <span className="text-lg font-bold tracking-tight hidden sm:inline">
                        NEX<span className="text-[#7C3AED]">ORA</span>
                    </span>
                </div>

                <div
                    className="w-[80px] sm:w-[140px] hidden sm:block"
                    aria-hidden
                />
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  MAIN COMPONENT                                                     */
/* ------------------------------------------------------------------ */

export default function CertificatePage() {
    const { courseSlug } = useParams();
    const course = getCourseBySlug(courseSlug);
    const category = course ? getCategoryBySlug(course.categoryId) : undefined;

    const [user, setUser] = useState(null);
    const [authLoaded, setAuthLoaded] = useState(false);
    const [completedLessonIds, setCompletedLessonIds] = useState([]);
    const [finalResult, setFinalResult] = useState(null);

    /* Load auth session */
    useEffect(() => {
        let mounted = true;
        supabase.auth
            .getSession()
            .then(({ data }) => {
                if (!mounted) return;
                setUser(data?.session?.user ?? null);
                setAuthLoaded(true);
            })
            .catch(() => {
                if (mounted) setAuthLoaded(true);
            });

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            if (mounted) setUser(session?.user ?? null);
        });

        return () => {
            mounted = false;
            subscription?.unsubscribe?.();
        };
    }, []);

    /* Load progress + quiz results whenever course or auth changes */
    useEffect(() => {
        if (!course) {
            setCompletedLessonIds([]);
            setFinalResult(null);
            return;
        }
        setCompletedLessonIds(readLessonProgress(course.slug));
        setFinalResult(readFinalTestResult(course.slug));
    }, [course, user]);

    /* Lesson data for this course */
    const courseLessonData = course ? lessonData[course.slug] : null;
    const flatLessons = useMemo(
        () => flattenLessons(courseLessonData),
        [courseLessonData]
    );
    const totalLessons = flatLessons.length;
    const completedLessons = flatLessons.filter((l) =>
        completedLessonIds.includes(l.id)
    ).length;

    /* Final test status */
    const finalTest = course ? quizData[course.slug]?.finalTest : null;
    const requiredPassing = finalTest?.passingPercentage ?? 70;
    const finalPassed = Boolean(finalResult?.passed);

    /* Certificate rules:
       - There must be lesson content available (totalLessons > 0)
       - All available lessons must be completed
       - The final test must be passed */
    const lessonsDone = totalLessons > 0 && completedLessons >= totalLessons;
    const unlocked = lessonsDone && finalPassed;

    /* Student name */
    const studentName = useMemo(
        () => getStudentNameFromUser(user),
        [user]
    );

    /* Certificate ID and date (deterministic) */
    const certificateId = useMemo(() => {
        if (!course) return "";
        return makeCertificateId(course.slug, studentName);
    }, [course, studentName]);

    const completionDate = useMemo(() => {
        /* Use the last final-test attempt date if available, else today */
        const ts = finalResult?.lastAttempt || Date.now();
        return formatDate(ts);
    }, [finalResult]);

    /* ================================================================ */
    /*  COURSE NOT FOUND                                                 */
    /* ================================================================ */
    if (!course) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-white via-[#FAF8FF] to-white text-[#20213A]">
                <PrintStyles />
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                    <CourseNotFound courseSlug={courseSlug} />
                </div>
            </div>
        );
    }

    /* ================================================================ */
    /*  RENDER                                                           */
    /* ================================================================ */
    return (
        <div className="min-h-screen bg-gradient-to-b from-white via-[#FAF8FF] to-white text-[#20213A]">
            <PrintStyles />
            <TopBar course={course} />

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
                {/* Page heading (hidden on print) */}
                <div className="cert-no-print text-center mb-8">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#7C3AED]/15 shadow-sm mb-4">
                        <Award className="w-4 h-4 text-[#7C3AED]" />
                        <span className="text-xs font-bold uppercase tracking-wider text-[#7C3AED]">
                            Certificate
                        </span>
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#20213A] mb-2">
                        {unlocked
                            ? "Your certificate is ready"
                            : "Complete the course to unlock"}
                    </h1>
                    <p className="text-sm sm:text-base text-[#20213A]/55 max-w-2xl mx-auto">
                        {unlocked
                            ? "Congratulations on completing the course. Print or save your certificate below."
                            : "Finish every lesson and pass the final assessment to earn your certificate."}
                    </p>
                </div>

                <AnimatePresence mode="wait">
                    {!authLoaded ? (
                        <motion.div
                            key="loading"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex items-center justify-center py-20"
                        >
                            <div className="flex flex-col items-center gap-3">
                                <div className="w-12 h-12 rounded-full border-4 border-[#7C3AED]/20 border-t-[#7C3AED] animate-spin" />
                                <p className="text-sm text-[#20213A]/55">
                                    Checking your progress...
                                </p>
                            </div>
                        </motion.div>
                    ) : unlocked ? (
                        <motion.div
                            key="unlocked"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                        >
                            <Certificate
                                course={course}
                                category={category}
                                studentName={studentName}
                                certificateId={certificateId}
                                completionDate={completionDate}
                                finalScore={finalResult?.best}
                                passingPercentage={requiredPassing}
                            />
                        </motion.div>
                    ) : (
                        <motion.div
                            key="locked"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                        >
                            <LockedState
                                course={course}
                                courseSlug={course.slug}
                                totalLessons={totalLessons}
                                completedLessons={completedLessons}
                                finalPassed={finalPassed}
                                finalScore={finalResult?.best}
                                passingPercentage={requiredPassing}
                            />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}