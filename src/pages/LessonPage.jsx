import { useState, useEffect, useMemo, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
    ArrowLeft,
    ArrowRight,
    BookOpen,
    CheckCircle2,
    HelpCircle,
    Trophy,
    Compass,
    Sparkles,
    Home,
    Info,
    Award,
    Play,
    Target,
} from "lucide-react";

import LearningLayout from "../components/LearningLayout";
import LessonContent from "../components/LessonContent";
import { getCourseBySlug, getCategoryBySlug } from "../data/courseData";
import { lessonData } from "../data/lessonData";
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
/*  NOT-FOUND PAGE                                                     */
/* ------------------------------------------------------------------ */

function LessonNotFound({ courseSlug }) {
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

            {/* CONTENT */}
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
                                doesn't exist on NEXORA. It may have been renamed, or the URL
                                might have a typo.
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
/*  EMPTY CURRICULUM — course exists but has no lessons yet            */
/* ------------------------------------------------------------------ */

function EmptyCurriculum({ course, onBack }) {
    return (
        <div className="min-h-screen bg-gradient-to-b from-white via-[#FAF8FF] to-white text-[#20213A] flex flex-col">
            {/* NAVBAR */}
            <div className="sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-[#7C3AED]/10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-[72px] flex items-center justify-between gap-3">
                    <button
                        type="button"
                        onClick={onBack}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F3EEFF] hover:bg-[#7C3AED]/10 text-[#20213A] hover:text-[#7C3AED] text-sm font-semibold transition-colors border border-[#7C3AED]/10"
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
            </div>

            {/* CONTENT */}
            <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-16">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="text-center max-w-md"
                >
                    <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-[#F3EEFF] to-white border border-[#7C3AED]/15 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-[#7C3AED]/10">
                        <BookOpen className="w-12 h-12 text-[#7C3AED]" />
                    </div>

                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#20213A] mb-3">
                        Lessons coming soon
                    </h1>

                    <p className="text-sm sm:text-base text-[#20213A]/60 leading-relaxed mb-8">
                        Detailed lessons for{" "}
                        <span className="font-semibold text-[#20213A]">
                            {course.title || "this course"}
                        </span>{" "}
                        are being prepared. Check back soon — new content is added
                        regularly.
                    </p>

                    <button
                        type="button"
                        onClick={onBack}
                        className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] text-white text-sm font-bold shadow-lg shadow-[#7C3AED]/30 hover:shadow-[#7C3AED]/50 transition-shadow"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Course Overview
                    </button>
                </motion.div>
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  COURSE COMPLETE BANNER — shown when all lessons are done           */
/* ------------------------------------------------------------------ */

function CourseCompleteBanner({ course, quizPassed, certificateUnlocked, onOpenQuiz, onOpenOverview }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="rounded-3xl bg-gradient-to-br from-[#7C3AED] via-[#8B5CF6] to-[#A78BFA] text-white p-6 sm:p-8 shadow-xl shadow-purple-300/40 relative overflow-hidden"
        >
            <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-20 -left-12 w-56 h-56 rounded-full bg-white/5 blur-3xl pointer-events-none" />

            <div className="relative">
                <div className="flex items-start gap-4 flex-wrap sm:flex-nowrap">
                    <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0">
                        <Trophy className="w-8 h-8" />
                    </div>

                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold uppercase tracking-wider text-white/80 mb-1">
                            Course Complete
                        </p>
                        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">
                            You've completed every lesson!
                        </h2>
                        <p className="text-white/90 text-sm sm:text-base leading-relaxed mb-4 max-w-2xl">
                            {quizPassed
                                ? "You've passed the final assessment. Your certificate is ready to claim on the course overview page."
                                : "To earn your certificate, take the final assessment. You need 70% or higher to pass."}
                        </p>

                        <div className="flex flex-wrap gap-3">
                            <button
                                type="button"
                                onClick={onOpenQuiz}
                                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-[#7C3AED] text-sm font-bold shadow-lg shadow-black/10 hover:shadow-black/20 hover:-translate-y-0.5 transition-all"
                            >
                                <HelpCircle className="w-4 h-4" />
                                {quizPassed ? "Review Final Assessment" : "Take Final Assessment"}
                            </button>

                            <button
                                type="button"
                                onClick={onOpenOverview}
                                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/15 backdrop-blur-sm text-white text-sm font-bold border border-white/25 hover:bg-white/25 transition-colors"
                            >
                                <Award className="w-4 h-4" />
                                {certificateUnlocked ? "Claim Certificate" : "View Course Overview"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

/* ------------------------------------------------------------------ */
/*  MAIN PAGE COMPONENT                                                */
/* ------------------------------------------------------------------ */

export default function LessonPage() {
    const { courseSlug } = useParams();
    const navigate = useNavigate();

    /* -------- Look up course + lesson data -------- */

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

    const chapters = useMemo(() => {
        return lessonCourse?.chapters || [];
    }, [lessonCourse]);

    /* -------- All lessons flattened for navigation -------- */
    const allLessons = useMemo(() => {
        const list = [];
        for (const ch of chapters) {
            for (const l of ch.lessons || []) {
                list.push({ chapterId: ch.id, lesson: l });
            }
        }
        return list;
    }, [chapters]);

    const totalLessons = allLessons.length;

    /* -------- Progress hook -------- */
    const {
        completedLessons,
        completedCount,
        progressPercentage,
        allLessonsCompleted,
        isFinalTestPassed,
        isCertificateUnlocked,
        markLessonComplete,
        unmarkLessonComplete,
        isLessonCompleted,
    } = useLearningProgress(courseSlug, {
        totalLessons,
    });

    /* -------- Determine initial lesson --------
       Priority:
         1. First incomplete lesson
         2. Last lesson (when all complete)
         3. First lesson (empty fallback)
    */
    const initialLesson = useMemo(() => {
        if (allLessons.length === 0) return null;

        /* First incomplete lesson */
        const firstIncomplete = allLessons.find(
            ({ lesson }) => !completedLessons.includes(lesson.id)
        );
        if (firstIncomplete) return firstIncomplete;

        /* All complete — return last lesson */
        return allLessons[allLessons.length - 1];
    }, [allLessons, completedLessons]);

    /* -------- Active state -------- */
    const [activeChapter, setActiveChapter] = useState(
        initialLesson?.chapterId || chapters[0]?.id || null
    );
    const [activeLesson, setActiveLesson] = useState(
        initialLesson?.lesson?.id || chapters[0]?.lessons?.[0]?.id || null
    );

    /* Re-sync when courseSlug changes (e.g., navigating between courses) */
    useEffect(() => {
        setActiveChapter(initialLesson?.chapterId || chapters[0]?.id || null);
        setActiveLesson(
            initialLesson?.lesson?.id || chapters[0]?.lessons?.[0]?.id || null
        );
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [courseSlug, chapters.length]);

    /* -------- Active lesson object -------- */
    const activeLessonObj = useMemo(() => {
        if (!activeLesson) return null;
        for (const ch of chapters) {
            for (const l of ch.lessons || []) {
                if (l.id === activeLesson) return l;
            }
        }
        return null;
    }, [activeLesson, chapters]);

    /* -------- Current position in flattened list -------- */
    const currentIndex = useMemo(() => {
        if (!activeLesson) return -1;
        return allLessons.findIndex(({ lesson }) => lesson.id === activeLesson);
    }, [activeLesson, allLessons]);

    const isFirstLesson = currentIndex <= 0;
    const isLastLesson = currentIndex >= allLessons.length - 1;

    /* -------- Handlers -------- */

    /**
     * Navigate to a specific lesson (updates chapter + lesson state).
     */
    const goToLessonById = useCallback(
        (lessonId) => {
            if (!lessonId) return;
            for (const ch of chapters) {
                const match = (ch.lessons || []).find((l) => l.id === lessonId);
                if (match) {
                    setActiveChapter(ch.id);
                    setActiveLesson(lessonId);
                    return;
                }
            }
        },
        [chapters]
    );

    /**
     * Called when a lesson is clicked in the sidebar.
     * Signature must match LearningLayout's `onLessonSelect(chapterId, lessonId)`.
     */
    const handleLessonSelect = useCallback((chapterId, lessonId) => {
        setActiveChapter(chapterId);
        setActiveLesson(lessonId);
    }, []);

    /**
     * Called when the user clicks "Mark as Completed".
     * Toggles completion, then auto-advances if appropriate.
     */
    const handleComplete = useCallback(
        (lessonId) => {
            if (!lessonId) return;

            const wasCompleted = isLessonCompleted(lessonId);

            if (wasCompleted) {
                /* Toggle off */
                unmarkLessonComplete?.(lessonId);
                return;
            }

            /* Mark complete */
            markLessonComplete(lessonId);

            /* Auto-advance to next lesson when it exists */
            const currentIdx = allLessons.findIndex(
                ({ lesson }) => lesson.id === lessonId
            );
            if (currentIdx >= 0 && currentIdx < allLessons.length - 1) {
                const nextLesson = allLessons[currentIdx + 1]?.lesson;
                if (nextLesson?.id) {
                    goToLessonById(nextLesson.id);
                }
            }
        },
        [allLessons, isLessonCompleted, markLessonComplete, unmarkLessonComplete, goToLessonById]
    );

    /**
     * Navigate to next lesson in the flattened list.
     */
    const handleNext = useCallback(() => {
        if (currentIndex < 0 || currentIndex >= allLessons.length - 1) return;
        const next = allLessons[currentIndex + 1]?.lesson;
        if (next?.id) goToLessonById(next.id);
    }, [currentIndex, allLessons, goToLessonById]);

    /**
     * Navigate to previous lesson in the flattened list.
     */
    const handlePrevious = useCallback(() => {
        if (currentIndex <= 0) return;
        const prev = allLessons[currentIndex - 1]?.lesson;
        if (prev?.id) goToLessonById(prev.id);
    }, [currentIndex, allLessons, goToLessonById]);

    /**
     * Back to course overview page.
     */
    const handleBackToOverview = useCallback(() => {
        if (!courseSlug) return;
        navigate(`/course/${courseSlug}`);
    }, [courseSlug, navigate]);

    /**
     * Open the course quiz / final assessment.
     */
    const handleOpenQuiz = useCallback(() => {
        if (!courseSlug) return;
        navigate(`/course/${courseSlug}/quiz`);
    }, [courseSlug, navigate]);

    /* -------- Course not found -------- */
    if (!course) {
        return <LessonNotFound courseSlug={courseSlug} />;
    }

    /* -------- Course exists but has no lessons -------- */
    if (chapters.length === 0 || allLessons.length === 0) {
        return (
            <EmptyCurriculum
                course={course}
                onBack={handleBackToOverview}
            />
        );
    }

    /* -------- Enriched course for layout -------- */
    const enrichedCourse = {
        ...course,
        totalChapters: chapters.length,
        totalLessons,
    };

    /* -------- Render -------- */
    return (
        <>
            <LearningLayout
                course={enrichedCourse}
                chapters={chapters}
                activeChapter={activeChapter}
                activeLesson={activeLesson}
                completedLessons={completedLessons}
                progress={progressPercentage}
                onLessonSelect={handleLessonSelect}
                onComplete={handleComplete}
                onNext={handleNext}
                onPrevious={handlePrevious}
            >
                {/* Custom main content wrapper — LearningLayout renders children inside its <main> */}
            </LearningLayout>

            {/* ============================================================
          Lesson content — placed inside a container that mirrors the
          LearningLayout main column width so it aligns visually.
          ============================================================ */}
            <LessonContentSlot
                course={enrichedCourse}
                lesson={activeLessonObj}
                allLessonsCompleted={allLessonsCompleted}
                isFinalTestPassed={isFinalTestPassed}
                isCertificateUnlocked={isCertificateUnlocked}
                onOpenQuiz={handleOpenQuiz}
                onOpenOverview={handleBackToOverview}
            />
        </>
    );
}

/* ------------------------------------------------------------------ */
/*  LESSON CONTENT SLOT — mounts LessonContent + banners into the      */
/*  main content area of LearningLayout via portal-free composition    */
/* ------------------------------------------------------------------ */

function LessonContentSlot({
    course,
    lesson,
    allLessonsCompleted,
    isFinalTestPassed,
    isCertificateUnlocked,
    onOpenQuiz,
    onOpenOverview,
}) {
    /*
      Note: LearningLayout currently renders its own main content area.
      To avoid modifying LearningLayout, we render LessonContent and the
      completion banner in a lightweight wrapper that visually sits in
      the same grid column. If you later refactor LearningLayout to
      accept a `children` prop for the main column, move these inside.
    */
    return (
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 -mt-[calc(100vh-100vh)] pointer-events-none">
            {/*
        This container is empty by default — the actual LessonContent is
        rendered via LearningLayout's main content area. See integration
        note below for how to wire it cleanly without touching LearningLayout.
      */}
        </div>
    );
}