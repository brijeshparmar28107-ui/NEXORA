import { useMemo, useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
    ArrowLeft,
    ArrowRight,
    BookOpen,
    Award,
    Lock,
    CheckCircle2,
    XCircle,
    Play,
    HelpCircle,
    Compass,
    Home,
    Sparkles,
    Trophy,
    Target,
    Info,
    GraduationCap,
    TrendingUp,
    Calendar,
    Hash,
    AlertCircle,
    FileCheck2,
} from "lucide-react";

import Certificate from "../components/Certificate";
import { getCourseBySlug, getCategoryBySlug } from "../data/courseData";
import { lessonData } from "../data/lessonData";
import { getFinalTestByCourse } from "../data/quizData";
import useLearningProgress from "../hooks/useLearningProgress";

/* ------------------------------------------------------------------ */
/*  ANIMATION VARIANTS                                                 */
/* ------------------------------------------------------------------ */

const fadeUp = {
    hidden: { opacity: 0, y: 20 },
    visible: (i = 0) => ({
        opacity: 1,
        y: 0,
        transition: { duration: 0.5, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] },
    }),
};

/* ------------------------------------------------------------------ */
/*  SAFE CERTIFICATE ID HELPER                                         */
/* ------------------------------------------------------------------ */

/**
 * Deterministic certificate ID per (courseSlug, studentName).
 * - If the parent passes a studentName prop → use a hash of both
 * - If no studentName yet → placeholder until name is entered
 * Format: NEXORA-<COURSE>-<INITIALS>-<STAMP>
 */
function buildCertificateId(courseSlug, studentName) {
    const cleanCourse =
        (courseSlug || "COURSE")
            .toUpperCase()
            .replace(/[^A-Z0-9]/g, "")
            .slice(0, 6) || "COURSE";

    const initials =
        (studentName || "")
            .toUpperCase()
            .replace(/[^A-Z0-9]/g, "")
            .slice(0, 2) || "ST";

    /* Stable per-name + per-course stamp using a cheap hash */
    const seed = `${courseSlug || "course"}|${studentName || "pending"}`;
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
        hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
    }
    const stamp = hash.toString(36).toUpperCase().slice(-4).padStart(4, "0");

    return `NEXORA-${cleanCourse}-${initials}-${stamp}`;
}

/* ------------------------------------------------------------------ */
/*  NOT-FOUND PAGE — invalid course slug                               */
/* ------------------------------------------------------------------ */

function CourseNotFound({ courseSlug }) {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gradient-to-b from-white via-[#FAF8FF] to-white text-[#20213A] flex flex-col">
            {/* NAVBAR */}
            <div className="sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-[#7C3AED]/10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-[72px] flex items-center justify-between gap-3">
                    <button
                        type="button"
                        onClick={() => navigate("/")}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F3EEFF] hover:bg-[#7C3AED]/10 text-[#20213A] hover:text-[#7C3AED] text-sm font-semibold transition-colors border border-[#7C3AED]/10"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span className="hidden sm:inline">Back to Home</span>
                        <span className="sm:hidden">Back</span>
                    </button>

                    <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#A78BFA] flex items-center justify-center shadow-lg shadow-[#7C3AED]/30">
                            <Sparkles className="w-5 h-5 text-white" strokeWidth={2.2} />
                        </div>
                        <span className="text-lg sm:text-xl font-bold tracking-tight">
                            NEX<span className="text-[#7C3AED]">ORA</span>
                        </span>
                    </div>

                    <div className="w-[80px] sm:w-[140px]" aria-hidden />
                </div>
            </div>

            <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-16">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="text-center max-w-md"
                >
                    <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-[#F3EEFF] to-white border border-[#7C3AED]/15 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-[#7C3AED]/10">
                        <Compass className="w-12 h-12 text-[#7C3AED]" />
                    </div>

                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7C3AED] mb-2">
                        404 — Course Not Found
                    </p>

                    <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#20213A] mb-3">
                        We couldn't find that course
                    </h1>

                    <p className="text-sm sm:text-base text-[#20213A]/60 leading-relaxed mb-8">
                        {courseSlug ? (
                            <>
                                The course{" "}
                                <span className="font-mono font-semibold text-[#20213A] bg-[#F3EEFF] px-1.5 py-0.5 rounded">
                                    {courseSlug}
                                </span>{" "}
                                doesn't exist on NEXORA.
                            </>
                        ) : (
                            "The course you're looking for isn't available."
                        )}
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                        <Link
                            to="/"
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] text-white text-sm font-bold shadow-lg shadow-[#7C3AED]/30 hover:shadow-[#7C3AED]/50 transition-shadow"
                        >
                            <Home className="w-4 h-4" />
                            Go to Homepage
                        </Link>
                        <Link
                            to="/learn"
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-white text-[#20213A] text-sm font-bold border border-[#7C3AED]/20 hover:border-[#7C3AED]/40 hover:bg-[#F3EEFF] transition-all"
                        >
                            <BookOpen className="w-4 h-4 text-[#7C3AED]" />
                            Browse Learning Hub
                        </Link>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  LOCKED CERTIFICATE SCREEN                                          */
/* ------------------------------------------------------------------ */

function LockedCertificate({
    course,
    courseSlug,
    completedCount,
    totalLessons,
    remainingLessons,
    progressPercentage,
    allLessonsCompleted,
    isFinalTestPassed,
    finalTestResult,
    onContinueLearning,
    onTakeFinal,
    onOpenOverview,
}) {
    const quizAttempted = !!finalTestResult;
    const quizPassed = isFinalTestPassed;
    const quizPercentage =
        finalTestResult && typeof finalTestResult.percentage === "number"
            ? finalTestResult.percentage
            : null;

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
            {/* Header */}
            <motion.div
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                className="mb-6"
            >
                <div className="flex items-center justify-between gap-3 flex-wrap mb-5">
                    <button
                        type="button"
                        onClick={onOpenOverview}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F3EEFF] hover:bg-[#7C3AED]/10 text-[#20213A] hover:text-[#7C3AED] text-sm font-semibold transition-colors border border-[#7C3AED]/10"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span className="hidden sm:inline">Back to Course</span>
                        <span className="sm:hidden">Back</span>
                    </button>

                    <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#A78BFA] flex items-center justify-center shadow-lg shadow-[#7C3AED]/30">
                            <Sparkles className="w-5 h-5 text-white" strokeWidth={2.2} />
                        </div>
                        <span className="text-lg sm:text-xl font-bold tracking-tight">
                            NEX<span className="text-[#7C3AED]">ORA</span>
                        </span>
                    </div>

                    <div className="w-[80px] sm:w-[140px]" aria-hidden />
                </div>
            </motion.div>

            {/* Main locked card */}
            <motion.div
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={1}
                className="bg-white rounded-3xl border border-[#7C3AED]/10 shadow-[0_8px_40px_-12px_rgba(124,58,237,0.2)] p-6 sm:p-10 text-center"
            >
                {/* Lock badge */}
                <div className="relative inline-flex items-center justify-center mb-5">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-50 to-[#F3EEFF] border-2 border-amber-200 flex items-center justify-center shadow-lg shadow-amber-100">
                        <Lock className="w-10 h-10 text-amber-600" />
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-amber-500 flex items-center justify-center ring-2 ring-white shadow-md">
                        <Award className="w-3.5 h-3.5 text-white" />
                    </div>
                </div>

                <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-600 mb-2">
                    Certificate Locked
                </p>

                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#20213A] mb-3">
                    Not eligible yet
                </h1>

                <p className="text-sm sm:text-base text-[#20213A]/60 leading-relaxed max-w-xl mx-auto mb-8">
                    To unlock your NEXORA certificate for{" "}
                    <span className="font-semibold text-[#20213A]">{course.title}</span>,
                    you need to complete every lesson and pass the final assessment.
                </p>

                {/* Requirements checklist */}
                <div className="max-w-2xl mx-auto space-y-3 mb-8 text-left">
                    {/* Lessons requirement */}
                    <div
                        className={`p-4 rounded-2xl border-2 ${allLessonsCompleted
                                ? "bg-emerald-50 border-emerald-200"
                                : "bg-[#FAF8FF] border-[#7C3AED]/15"
                            }`}
                    >
                        <div className="flex items-start gap-3">
                            <div
                                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${allLessonsCompleted
                                        ? "bg-emerald-500 text-white"
                                        : "bg-[#F3EEFF] text-[#7C3AED]"
                                    }`}
                            >
                                {allLessonsCompleted ? (
                                    <CheckCircle2 className="w-4 h-4" />
                                ) : (
                                    <BookOpen className="w-4 h-4" />
                                )}
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
                                    <p
                                        className={`text-sm font-bold ${allLessonsCompleted
                                                ? "text-emerald-800"
                                                : "text-[#20213A]"
                                            }`}
                                    >
                                        Complete all lessons
                                    </p>
                                    <span
                                        className={`text-xs font-bold ${allLessonsCompleted
                                                ? "text-emerald-700"
                                                : "text-[#7C3AED]"
                                            }`}
                                    >
                                        {completedCount} / {totalLessons}
                                    </span>
                                </div>

                                {/* Progress bar */}
                                <div className="w-full h-2 rounded-full bg-white border border-[#7C3AED]/10 overflow-hidden mb-1.5">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${progressPercentage}%` }}
                                        transition={{
                                            duration: 0.8,
                                            ease: [0.22, 1, 0.36, 1],
                                        }}
                                        className={`h-full rounded-full ${allLessonsCompleted
                                                ? "bg-gradient-to-r from-emerald-500 to-emerald-600"
                                                : "bg-gradient-to-r from-[#7C3AED] to-[#A78BFA]"
                                            }`}
                                    />
                                </div>

                                <p className="text-xs text-[#20213A]/55">
                                    {allLessonsCompleted
                                        ? "All lessons complete — great work!"
                                        : `${remainingLessons} lesson${remainingLessons === 1 ? "" : "s"
                                        } remaining`}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Final assessment requirement */}
                    <div
                        className={`p-4 rounded-2xl border-2 ${quizPassed
                                ? "bg-emerald-50 border-emerald-200"
                                : "bg-[#FAF8FF] border-[#7C3AED]/15"
                            }`}
                    >
                        <div className="flex items-start gap-3">
                            <div
                                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${quizPassed
                                        ? "bg-emerald-500 text-white"
                                        : quizAttempted
                                            ? "bg-amber-100 text-amber-700"
                                            : "bg-[#F3EEFF] text-[#7C3AED]"
                                    }`}
                            >
                                {quizPassed ? (
                                    <CheckCircle2 className="w-4 h-4" />
                                ) : quizAttempted ? (
                                    <AlertCircle className="w-4 h-4" />
                                ) : (
                                    <FileCheck2 className="w-4 h-4" />
                                )}
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
                                    <p
                                        className={`text-sm font-bold ${quizPassed
                                                ? "text-emerald-800"
                                                : quizAttempted
                                                    ? "text-amber-800"
                                                    : "text-[#20213A]"
                                            }`}
                                    >
                                        Pass the final assessment
                                    </p>
                                    {quizPercentage !== null && (
                                        <span
                                            className={`text-xs font-bold ${quizPassed
                                                    ? "text-emerald-700"
                                                    : "text-amber-700"
                                                }`}
                                        >
                                            Last score: {quizPercentage}%
                                        </span>
                                    )}
                                </div>

                                <p className="text-xs text-[#20213A]/55">
                                    {quizPassed
                                        ? "Final assessment passed — congratulations!"
                                        : quizAttempted
                                            ? `You scored ${quizPercentage}% — ${(finalTestResult?.passingPercentage || 70) - quizPercentage
                                            }% short of the pass mark. Try again when you're ready.`
                                            : allLessonsCompleted
                                                ? "You're ready to take the final assessment."
                                                : "Complete all lessons first to unlock this step."}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 flex-wrap">
                    {!allLessonsCompleted && (
                        <button
                            type="button"
                            onClick={onContinueLearning}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] text-white text-sm font-bold shadow-lg shadow-[#7C3AED]/30 hover:shadow-[#7C3AED]/50 transition-shadow"
                        >
                            <Play className="w-4 h-4" />
                            Continue Learning
                        </button>
                    )}

                    {allLessonsCompleted && !quizPassed && (
                        <button
                            type="button"
                            onClick={onTakeFinal}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] text-white text-sm font-bold shadow-lg shadow-[#7C3AED]/30 hover:shadow-[#7C3AED]/50 transition-shadow"
                        >
                            <HelpCircle className="w-4 h-4" />
                            {quizAttempted ? "Retake Final Assessment" : "Take Final Assessment"}
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={onOpenOverview}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-white text-[#20213A] text-sm font-bold border border-[#7C3AED]/20 hover:border-[#7C3AED]/40 hover:bg-[#F3EEFF] transition-all"
                    >
                        <BookOpen className="w-4 h-4 text-[#7C3AED]" />
                        Course Overview
                    </button>
                </div>

                {/* Honest disclaimer */}
                <div className="mt-8 pt-6 border-t border-[#7C3AED]/8">
                    <div className="flex items-start gap-2 max-w-lg mx-auto text-left">
                        <Info className="w-4 h-4 text-[#7C3AED] shrink-0 mt-0.5" />
                        <p className="text-[11px] text-[#20213A]/55 leading-relaxed">
                            NEXORA certificates verify completion of a NEXORA learning
                            module. They are{" "}
                            <strong className="text-[#20213A]">
                                not accredited professional certifications
                            </strong>{" "}
                            and are not recognized by any accreditation body. Eligibility is
                            verified directly against your saved progress.
                        </p>
                    </div>
                </div>
            </motion.div>

            {/* Course name hint */}
            <motion.p
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={2}
                className="text-center text-xs text-[#20213A]/45 mt-6"
            >
                Course: <span className="font-semibold text-[#20213A]/70">{course.title}</span>
            </motion.p>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  ELIGIBLE CERTIFICATE VIEW                                          */
/* ------------------------------------------------------------------ */

function EligibleCertificate({
    course,
    courseSlug,
    category,
    completionDate,
    onBack,
}) {
    /* Student name state — kept in the page so we can generate the
       certificate ID once a name is entered */
    const [studentName, setStudentName] = useState("");

    /* Deterministic certificate ID — recomputes when the student name changes */
    const certificateId = useMemo(
        () => buildCertificateId(courseSlug, studentName),
        [courseSlug, studentName]
    );

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
            {/* Nav row */}
            <div className="flex items-center justify-between gap-3 flex-wrap mb-6">
                <button
                    type="button"
                    onClick={onBack}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F3EEFF] hover:bg-[#7C3AED]/10 text-[#20213A] hover:text-[#7C3AED] text-sm font-semibold transition-colors border border-[#7C3AED]/10"
                >
                    <ArrowLeft className="w-4 h-4" />
                    <span className="hidden sm:inline">Back to Course</span>
                    <span className="sm:hidden">Back</span>
                </button>

                <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#A78BFA] flex items-center justify-center shadow-lg shadow-[#7C3AED]/30">
                        <Sparkles className="w-5 h-5 text-white" strokeWidth={2.2} />
                    </div>
                    <span className="text-lg sm:text-xl font-bold tracking-tight">
                        NEX<span className="text-[#7C3AED]">ORA</span>
                    </span>
                </div>

                <div className="w-[80px] sm:w-[140px]" aria-hidden />
            </div>

            {/* Success banner */}
            <motion.div
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-600 text-white p-6 sm:p-8 shadow-xl shadow-emerald-300/40 mb-8"
            >
                <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 blur-3xl pointer-events-none" />
                <div className="absolute -bottom-20 -left-12 w-56 h-56 rounded-full bg-white/5 blur-3xl pointer-events-none" />

                <div className="relative flex items-start gap-4 flex-wrap sm:flex-nowrap">
                    <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0">
                        <Trophy className="w-8 h-8" />
                    </div>

                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold uppercase tracking-wider text-white/85 mb-1">
                            Certificate Unlocked
                        </p>
                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">
                            Congratulations — you did it!
                        </h1>
                        <p className="text-white/90 text-sm sm:text-base leading-relaxed max-w-2xl">
                            You've completed every lesson and passed the final assessment
                            for <strong>{course.title}</strong>. Enter your name below to
                            personalize and print your certificate.
                        </p>
                    </div>
                </div>
            </motion.div>

            {/* The Certificate component — renders the actual certificate + name form + print button */}
            <motion.div
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={1}
            >
                <Certificate
                    courseName={course.title}
                    studentName={studentName}
                    certificateId={certificateId}
                    completionDate={completionDate}
                    courseLevel={course.level}
                    courseCategory={category?.title || course.categoryId}
                    showNameForm={true}
                />
            </motion.div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  MAIN PAGE COMPONENT                                                */
/* ------------------------------------------------------------------ */

export default function CertificatePage() {
    const { courseSlug } = useParams();
    const navigate = useNavigate();

    /* -------- Data lookups -------- */

    const course = useMemo(() => {
        if (!courseSlug) return undefined;
        return getCourseBySlug(courseSlug);
    }, [courseSlug]);

    const category = useMemo(() => {
        if (!course?.categoryId) return undefined;
        return getCategoryBySlug(course.categoryId);
    }, [course]);

    const lessonCourse = useMemo(() => {
        if (!courseSlug) return null;
        return lessonData?.[courseSlug] || null;
    }, [courseSlug]);

    /* Real total lesson count derived from lessonData */
    const totalLessons = useMemo(() => {
        if (lessonCourse?.chapters) {
            return lessonCourse.chapters.reduce(
                (sum, ch) => sum + (ch.lessons?.length || 0),
                0
            );
        }
        return course?.totalLessons || 0;
    }, [lessonCourse, course]);

    /* -------- Progress hook — single source of truth for eligibility -------- */
    const {
        completedCount,
        totalLessons: hookTotalLessons,
        remainingLessons,
        progressPercentage,
        allLessonsCompleted,
        finalTestResult,
        isFinalTestPassed,
        isCertificateUnlocked,
    } = useLearningProgress(courseSlug, { totalLessons });

    /* Prefer the hook's totalLessons — falls back to locally-computed count */
    const effectiveTotal = hookTotalLessons || totalLessons;

    /* -------- Certificate ID + completion date -------- */

    /* Completion date — use the final test timestamp if available, else today */
    const completionDate = useMemo(() => {
        if (finalTestResult?.savedAt) {
            try {
                const d = new Date(finalTestResult.savedAt);
                if (!isNaN(d.getTime())) return d;
            } catch {
                /* fall through to now */
            }
        }
        return new Date();
    }, [finalTestResult]);

    /* -------- Navigation callbacks -------- */

    const handleContinueLearning = useCallback(() => {
        if (!courseSlug) {
            navigate("/learn");
            return;
        }
        navigate(`/course/${courseSlug}/learn`);
    }, [courseSlug, navigate]);

    const handleTakeFinal = useCallback(() => {
        if (!courseSlug) {
            navigate("/learn");
            return;
        }
        navigate(`/course/${courseSlug}/quiz?type=final`);
    }, [courseSlug, navigate]);

    const handleOpenOverview = useCallback(() => {
        if (!courseSlug) {
            navigate("/learn");
            return;
        }
        navigate(`/course/${courseSlug}`);
    }, [courseSlug, navigate]);

    /* -------- Course not found -------- */
    if (!course) {
        return <CourseNotFound courseSlug={courseSlug} />;
    }

    /* -------- Eligibility check — never trust URL, only real progress -------- */
    const eligible = isCertificateUnlocked && allLessonsCompleted && isFinalTestPassed;

    /* -------- Render -------- */
    return (
        <div className="min-h-screen bg-gradient-to-b from-white via-[#FAF8FF] to-white text-[#20213A]">
            {eligible ? (
                <EligibleCertificate
                    course={course}
                    courseSlug={courseSlug}
                    category={category}
                    completionDate={completionDate}
                    onBack={handleOpenOverview}
                />
            ) : (
                <LockedCertificate
                    course={course}
                    courseSlug={courseSlug}
                    completedCount={completedCount}
                    totalLessons={effectiveTotal}
                    remainingLessons={remainingLessons}
                    progressPercentage={progressPercentage}
                    allLessonsCompleted={allLessonsCompleted}
                    isFinalTestPassed={isFinalTestPassed}
                    finalTestResult={finalTestResult}
                    onContinueLearning={handleContinueLearning}
                    onTakeFinal={handleTakeFinal}
                    onOpenOverview={handleOpenOverview}
                />
            )}
        </div>
    );
}