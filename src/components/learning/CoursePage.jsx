import { useMemo, useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    ArrowLeft,
    ArrowRight,
    BookOpen,
    CheckCircle2,
    Clock,
    Copy,
    Check,
    ChevronRight,
    ChevronDown,
    Lightbulb,
    Terminal,
    Trophy,
    Info,
    Play,
    Star,
    Layers,
    Home,
    Lock,
    Menu,
    X,
    FileQuestion,
    Award,
    Target,
} from "lucide-react";

import {
    getCourseBySlug,
    getCategoryBySlug,
} from "../../data/courseData";
import { lessonData } from "../../data/lessonData";
import { quizData } from "../../data/quizData";

/* ------------------------------------------------------------------ */
/*  PROGRESS STORAGE (compatible with existing key)                    */
/*                                                                     */
/*  Existing shape in localStorage:                                    */
/*    { completed: [topicName, ...], updatedAt: number }              */
/*                                                                     */
/*  We preserve that shape and ADD a per-course map so different      */
/*  courses don't collide on shared topic titles:                      */
/*    { completed: [...], byCourse: { [slug]: [lessonId, ...] },      */
/*      updatedAt }                                                     */
/*  Existing "completed" entries are untouched.                        */
/* ------------------------------------------------------------------ */

const PROGRESS_KEY = "nexora_learning_progress_v1";

function loadProgressRaw() {
    try {
        const raw = localStorage.getItem(PROGRESS_KEY);
        if (!raw) return { completed: [], byCourse: {} };
        const parsed = JSON.parse(raw);
        const completed =
            parsed && Array.isArray(parsed.completed) ? parsed.completed : [];
        const byCourse =
            parsed && parsed.byCourse && typeof parsed.byCourse === "object"
                ? parsed.byCourse
                : {};
        return { completed, byCourse };
    } catch {
        return { completed: [], byCourse: {} };
    }
}

function saveProgress({ completed, byCourse }) {
    try {
        localStorage.setItem(
            PROGRESS_KEY,
            JSON.stringify({ completed, byCourse, updatedAt: Date.now() })
        );
    } catch {
        /* ignore quota errors */
    }
}

/* ------------------------------------------------------------------ */
/*  CODE BLOCK                                                         */
/* ------------------------------------------------------------------ */

function CodeBlock({ code, fileName = "example" }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(code);
            } else {
                const ta = document.createElement("textarea");
                ta.value = code;
                ta.style.position = "fixed";
                ta.style.opacity = "0";
                document.body.appendChild(ta);
                ta.select();
                document.execCommand("copy");
                document.body.removeChild(ta);
            }
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        } catch (err) {
            console.error(err);
        }
    };

    const lines = code.split("\n");

    return (
        <div className="relative rounded-2xl bg-gradient-to-br from-[#1a1730] to-[#141225] overflow-hidden border border-white/10 shadow-xl shadow-purple-900/20">
            <div className="flex items-center justify-between px-4 py-2.5 bg-[#0f0d1e]/80 border-b border-white/10">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="flex items-center gap-1.5 shrink-0">
                        <div className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]" />
                        <div className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]" />
                        <div className="w-2.5 h-2.5 rounded-full bg-[#28C840]" />
                    </div>
                    <span className="text-xs font-mono text-white/45 truncate">
                        {fileName}
                    </span>
                </div>
                <button
                    type="button"
                    onClick={handleCopy}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all shrink-0 ${copied
                            ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30"
                            : "bg-white/10 text-white/80 hover:bg-white/20 hover:text-white"
                        }`}
                >
                    {copied ? (
                        <>
                            <Check className="w-3.5 h-3.5" /> Copied
                        </>
                    ) : (
                        <>
                            <Copy className="w-3.5 h-3.5" /> Copy
                        </>
                    )}
                </button>
            </div>
            <div className="overflow-x-auto">
                <pre className="p-4 text-sm text-[#E2E8F0] font-mono leading-relaxed">
                    <code>
                        {lines.map((line, i) => (
                            <div key={i} className="flex">
                                <span className="select-none text-white/25 text-right pr-4 min-w-[2.5rem] shrink-0">
                                    {i + 1}
                                </span>
                                <span className="flex-1 whitespace-pre">
                                    {line}
                                </span>
                            </div>
                        ))}
                    </code>
                </pre>
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  PROGRESS RING                                                      */
/* ------------------------------------------------------------------ */

function ProgressRing({ percent, size = 56, stroke = 6 }) {
    const radius = (size - stroke) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (percent / 100) * circumference;

    return (
        <svg width={size} height={size} className="-rotate-90 shrink-0">
            <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke="#EDE9FE"
                strokeWidth={stroke}
                fill="none"
            />
            <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke="#7C3AED"
                strokeWidth={stroke}
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                strokeLinecap="round"
                className="transition-all duration-500"
            />
        </svg>
    );
}

/* ------------------------------------------------------------------ */
/*  FLATTEN LESSONS                                                    */
/*                                                                     */
/*  lessonData[slug].chapters[].lessons[]  →  flat list with:         */
/*    { id, title, duration, content, keyPoints, example,             */
/*      expectedOutput, practiceTask, chapterId, chapterTitle,        */
/*      chapterIndex, lessonIndex }                                   */
/* ------------------------------------------------------------------ */

function flattenLessons(courseLessonData) {
    if (!courseLessonData || !Array.isArray(courseLessonData.chapters)) {
        return [];
    }
    const flat = [];
    courseLessonData.chapters.forEach((chapter, chapterIndex) => {
        if (!Array.isArray(chapter.lessons)) return;
        chapter.lessons.forEach((lesson, lessonIndex) => {
            flat.push({
                ...lesson,
                chapterId: chapter.id,
                chapterTitle: chapter.title,
                chapterIndex,
                lessonIndex,
            });
        });
    });
    return flat;
}

/* ------------------------------------------------------------------ */
/*  SIDEBAR (chapters + lessons)                                       */
/* ------------------------------------------------------------------ */

function LessonSidebar({
    courseLessonData,
    flatLessons,
    activeLessonId,
    completedLessonIds,
    onSelectLesson,
    progress,
    completedCount,
    totalCount,
    open,
    onClose,
}) {
    const [collapsed, setCollapsed] = useState({});

    const toggleChapter = (chapterId) => {
        setCollapsed((prev) => ({
            ...prev,
            [chapterId]: !prev[chapterId],
        }));
    };

    return (
        <>
            {/* Mobile backdrop */}
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-[#20213A]/50 backdrop-blur-sm z-40 lg:hidden"
                        onClick={onClose}
                    />
                )}
            </AnimatePresence>

            <aside
                className={`${open
                        ? "fixed top-0 left-0 bottom-0 z-50 w-[85%] max-w-[340px] bg-white overflow-y-auto shadow-2xl lg:relative lg:inset-auto lg:w-auto lg:max-w-none lg:bg-transparent lg:shadow-none lg:overflow-visible"
                        : "hidden lg:block"
                    }`}
            >
                {/* Mobile header */}
                {open && (
                    <div className="flex items-center justify-between p-4 border-b border-[#7C3AED]/10 lg:hidden">
                        <h3 className="text-base font-bold text-[#20213A]">
                            Course Curriculum
                        </h3>
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close curriculum"
                            className="w-9 h-9 rounded-xl bg-[#F3EEFF] text-[#7C3AED] flex items-center justify-center"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                )}

                <div className="bg-white rounded-2xl border border-[#7C3AED]/10 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.12)] p-5 lg:sticky lg:top-24">
                    {/* Progress card */}
                    <div className="mb-5 p-4 rounded-xl bg-gradient-to-br from-[#F3EEFF] to-white border border-[#7C3AED]/10">
                        <div className="flex items-center justify-between mb-3">
                            <div>
                                <p className="text-xs font-bold text-[#20213A]/60 uppercase tracking-wider mb-1">
                                    Your Progress
                                </p>
                                <p className="text-2xl font-bold text-[#20213A]">
                                    {progress}%
                                </p>
                            </div>
                            <ProgressRing percent={progress} />
                        </div>
                        <div className="w-full h-2 rounded-full bg-white/80 overflow-hidden border border-[#7C3AED]/10">
                            <div
                                className="h-full rounded-full bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] transition-all duration-500"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                        <p className="text-xs text-[#20213A]/55 mt-2">
                            {completedCount} of {totalCount}{" "}
                            {totalCount === 1 ? "lesson" : "lessons"} complete
                        </p>
                    </div>

                    {/* Chapter list */}
                    <h3 className="text-xs font-bold text-[#20213A]/50 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <BookOpen className="w-3.5 h-3.5" />
                        Course Curriculum
                    </h3>

                    <div className="space-y-3">
                        {courseLessonData.chapters.map((chapter) => {
                            const isCollapsed = collapsed[chapter.id];
                            const chapterLessons = chapter.lessons || [];
                            const chapterCompleted = chapterLessons.filter(
                                (l) => completedLessonIds.includes(l.id)
                            ).length;

                            return (
                                <div
                                    key={chapter.id}
                                    className="rounded-xl border border-[#7C3AED]/8 overflow-hidden"
                                >
                                    {/* Chapter header */}
                                    <button
                                        type="button"
                                        onClick={() =>
                                            toggleChapter(chapter.id)
                                        }
                                        className="w-full flex items-center justify-between gap-2 px-3 py-2.5 bg-[#FAF8FF] hover:bg-[#F3EEFF] transition-colors text-left"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <p className="text-xs font-bold text-[#20213A] truncate">
                                                {chapter.title}
                                            </p>
                                            <p className="text-[10px] text-[#20213A]/50 mt-0.5">
                                                {chapterCompleted}/
                                                {chapterLessons.length}{" "}
                                                complete
                                            </p>
                                        </div>
                                        <ChevronDown
                                            className={`w-4 h-4 text-[#7C3AED] shrink-0 transition-transform ${isCollapsed ? "-rotate-90" : ""
                                                }`}
                                        />
                                    </button>

                                    {/* Lessons */}
                                    {!isCollapsed && (
                                        <div className="p-1.5 space-y-1">
                                            {chapterLessons.map(
                                                (lesson, index) => {
                                                    const active =
                                                        lesson.id ===
                                                        activeLessonId;
                                                    const done =
                                                        completedLessonIds.includes(
                                                            lesson.id
                                                        );
                                                    return (
                                                        <button
                                                            key={lesson.id}
                                                            type="button"
                                                            onClick={() => {
                                                                onSelectLesson(
                                                                    lesson.id
                                                                );
                                                                onClose();
                                                            }}
                                                            className={`w-full flex items-start gap-2.5 px-2.5 py-2 rounded-lg text-left text-sm transition-all ${active
                                                                    ? "bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] text-white shadow-lg shadow-[#7C3AED]/25"
                                                                    : done
                                                                        ? "bg-emerald-50 border border-emerald-200 hover:bg-emerald-100"
                                                                        : "hover:bg-[#F3EEFF] border border-transparent"
                                                                }`}
                                                        >
                                                            <span
                                                                className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5 ${done &&
                                                                        !active
                                                                        ? "bg-emerald-500 text-white"
                                                                        : active
                                                                            ? "bg-white/25 text-white"
                                                                            : "bg-[#EDE9FE] text-[#7C3AED]"
                                                                    }`}
                                                            >
                                                                {done &&
                                                                    !active ? (
                                                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                                                ) : (
                                                                    index + 1
                                                                )}
                                                            </span>
                                                            <div className="flex-1 min-w-0">
                                                                <p
                                                                    className={`text-xs leading-snug ${active
                                                                            ? "font-bold"
                                                                            : "font-medium"
                                                                        }`}
                                                                >
                                                                    {
                                                                        lesson.title
                                                                    }
                                                                </p>
                                                                <p
                                                                    className={`text-[10px] mt-0.5 flex items-center gap-1 ${active
                                                                            ? "text-white/75"
                                                                            : "text-[#20213A]/45"
                                                                        }`}
                                                                >
                                                                    <Clock className="w-2.5 h-2.5" />
                                                                    {
                                                                        lesson.duration
                                                                    }
                                                                </p>
                                                            </div>
                                                        </button>
                                                    );
                                                }
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </aside>
        </>
    );
}

/* ------------------------------------------------------------------ */
/*  LESSON VIEW                                                        */
/* ------------------------------------------------------------------ */

function LessonView({
    lesson,
    course,
    isCompleted,
    onToggleComplete,
    isFirst,
    isLast,
    onPrev,
    onNext,
    activeIndex,
    totalLessons,
}) {
    /* Derive a friendly file name for the code block */
    const fileName = useMemo(() => {
        const slug = (course.slug || "").toLowerCase();
        if (slug.includes("html")) return "index.html";
        if (slug.includes("css")) return "styles.css";
        if (slug.includes("typescript")) return "example.ts";
        if (slug.includes("react")) return "Component.jsx";
        if (slug.includes("node")) return "server.js";
        if (slug.includes("express")) return "app.js";
        if (slug.includes("php")) return "index.php";
        if (slug.includes("laravel")) return "Controller.php";
        if (slug.includes("javascript")) return "script.js";
        return "example";
    }, [course.slug]);

    return (
        <div>
            {/* Lesson header */}
            <div className="bg-white rounded-2xl border border-[#7C3AED]/10 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.12)] p-6 mb-6">
                <div className="flex items-start justify-between gap-4 mb-4 flex-wrap">
                    <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-xs text-[#20213A]/50 mb-2 flex-wrap">
                            <span className="font-semibold">
                                {lesson.chapterTitle}
                            </span>
                            <ChevronRight className="w-3.5 h-3.5" />
                            <span className="font-semibold text-[#7C3AED]">
                                Lesson {activeIndex + 1} of {totalLessons}
                            </span>
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#20213A]">
                            {lesson.title}
                        </h2>
                        <div className="flex items-center gap-3 text-xs text-[#20213A]/55 mt-2">
                            <span className="inline-flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" />
                                {lesson.duration}
                            </span>
                            {course.duration && (
                                <span>·</span>
                            )}
                            {course.duration && (
                                <span>{course.duration}</span>
                            )}
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onToggleComplete}
                        className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shrink-0 ${isCompleted
                                ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border border-emerald-200"
                                : "bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] text-white shadow-lg shadow-[#7C3AED]/30 hover:shadow-[#7C3AED]/50"
                            }`}
                    >
                        <CheckCircle2 className="w-4 h-4" />
                        {isCompleted ? "Completed" : "Mark as Completed"}
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="bg-white rounded-2xl border border-[#7C3AED]/10 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.12)] p-6 sm:p-8 mb-6 space-y-6">
                {/* Main content */}
                {lesson.content && (
                    <div>
                        <div className="flex items-center gap-2 mb-4">
                            <div className="w-9 h-9 rounded-xl bg-[#F3EEFF] flex items-center justify-center">
                                <Info className="w-4.5 h-4.5 text-[#7C3AED]" />
                            </div>
                            <h3 className="text-lg font-bold text-[#20213A]">
                                Lesson
                            </h3>
                        </div>
                        <div className="p-5 rounded-xl bg-[#FAF8FF] border border-[#7C3AED]/10">
                            <p className="text-[#20213A]/85 leading-relaxed text-base whitespace-pre-line">
                                {lesson.content}
                            </p>
                        </div>
                    </div>
                )}

                {/* Key Points */}
                {Array.isArray(lesson.keyPoints) &&
                    lesson.keyPoints.length > 0 && (
                        <div>
                            <div className="flex items-center gap-2 mb-4">
                                <div className="w-9 h-9 rounded-xl bg-[#F3EEFF] flex items-center justify-center">
                                    <Lightbulb className="w-4.5 h-4.5 text-[#7C3AED]" />
                                </div>
                                <h3 className="text-lg font-bold text-[#20213A]">
                                    Key Points
                                </h3>
                            </div>
                            <div className="rounded-2xl bg-gradient-to-br from-[#F3EEFF] to-white border border-[#7C3AED]/15 p-5">
                                <ul className="space-y-3">
                                    {lesson.keyPoints.map((point, i) => (
                                        <li
                                            key={i}
                                            className="flex items-start gap-3 text-sm text-[#20213A]/85 leading-relaxed"
                                        >
                                            <span className="w-6 h-6 rounded-lg bg-[#7C3AED]/10 text-[#7C3AED] flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                                                {i + 1}
                                            </span>
                                            <span>{point}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    )}

                {/* Code Example */}
                {lesson.example && (
                    <div>
                        <div className="flex items-center gap-2 mb-4">
                            <div className="w-9 h-9 rounded-xl bg-[#F3EEFF] flex items-center justify-center">
                                <Terminal className="w-4.5 h-4.5 text-[#7C3AED]" />
                            </div>
                            <h3 className="text-lg font-bold text-[#20213A]">
                                Code Example
                            </h3>
                        </div>
                        <CodeBlock
                            code={lesson.example}
                            fileName={fileName}
                        />
                    </div>
                )}

                {/* Expected Output */}
                {lesson.expectedOutput && (
                    <div>
                        <div className="flex items-center gap-2 mb-4">
                            <div className="w-9 h-9 rounded-xl bg-[#F3EEFF] flex items-center justify-center">
                                <Play className="w-4.5 h-4.5 text-[#7C3AED]" />
                            </div>
                            <h3 className="text-lg font-bold text-[#20213A]">
                                Expected Output
                            </h3>
                        </div>
                        <div className="p-5 rounded-xl bg-[#FAF8FF] border border-[#7C3AED]/10">
                            <p className="text-sm text-[#20213A]/75 leading-relaxed">
                                {lesson.expectedOutput}
                            </p>
                        </div>
                    </div>
                )}

                {/* Practice Task */}
                {lesson.practiceTask && (
                    <div>
                        <div className="flex items-center gap-2 mb-4">
                            <div className="w-9 h-9 rounded-xl bg-[#F3EEFF] flex items-center justify-center">
                                <Target className="w-4.5 h-4.5 text-[#7C3AED]" />
                            </div>
                            <h3 className="text-lg font-bold text-[#20213A]">
                                Practice Task
                            </h3>
                        </div>
                        <div className="rounded-2xl bg-gradient-to-br from-[#7C3AED] via-[#8B5CF6] to-[#A78BFA] text-white p-6 shadow-lg shadow-purple-300/30 relative overflow-hidden">
                            <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full bg-white/10 blur-2xl pointer-events-none" />
                            <div className="relative">
                                <p className="text-base sm:text-lg leading-relaxed font-medium">
                                    {lesson.practiceTask}
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Prev / Next */}
            <div className="flex items-center justify-between gap-3 p-2">
                <button
                    type="button"
                    onClick={onPrev}
                    disabled={isFirst}
                    className="inline-flex items-center gap-2 px-4 sm:px-5 py-3 rounded-xl bg-white border-2 border-[#7C3AED]/15 text-[#20213A] text-sm font-semibold hover:border-[#7C3AED]/40 hover:bg-[#F3EEFF] transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:border-[#7C3AED]/15"
                >
                    <ArrowLeft className="w-4 h-4" />
                    <span className="hidden sm:inline">Previous Lesson</span>
                    <span className="sm:hidden">Prev</span>
                </button>

                <div className="hidden sm:flex flex-col items-center gap-1">
                    <span className="text-xs font-semibold text-[#20213A]/50">
                        {activeIndex + 1} / {totalLessons}
                    </span>
                </div>

                <button
                    type="button"
                    onClick={onNext}
                    disabled={isLast}
                    className="inline-flex items-center gap-2 px-4 sm:px-5 py-3 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] text-white text-sm font-semibold shadow-lg shadow-[#7C3AED]/30 hover:shadow-[#7C3AED]/50 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    <span className="hidden sm:inline">Next Lesson</span>
                    <span className="sm:hidden">Next</span>
                    <ArrowRight className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  QUIZ SECTION                                                       */
/* ------------------------------------------------------------------ */

function QuizSection({ course, quiz }) {
    const hasQuiz = !!(quiz && quiz.quiz);
    const hasFinal = !!(quiz && quiz.finalTest);

    const courseQuiz = quiz?.quiz;
    const finalTest = quiz?.finalTest;

    return (
        <section className="mt-8">
            <div className="bg-white rounded-2xl border border-[#7C3AED]/10 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.12)] p-6 sm:p-8">
                <div className="flex items-start gap-4 mb-6">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#A78BFA] flex items-center justify-center shadow-lg shadow-[#7C3AED]/30 shrink-0">
                        <FileQuestion className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h2 className="text-xl sm:text-2xl font-bold text-[#20213A] mb-1">
                            Test your knowledge
                        </h2>
                        <p className="text-sm text-[#20213A]/55">
                            Prove your understanding with a quick course quiz
                            and a comprehensive final assessment.
                        </p>
                    </div>
                </div>

                {hasQuiz || hasFinal ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Course Quiz */}
                        {hasQuiz && (
                            <Link
                                to={`/quiz/${course.slug}`}
                                className="group block rounded-2xl border border-[#7C3AED]/12 bg-gradient-to-br from-[#F3EEFF] to-white p-6 hover:border-[#7C3AED]/40 hover:shadow-[0_12px_36px_-12px_rgba(124,58,237,0.3)] transition-all duration-300"
                            >
                                <div className="flex items-start justify-between gap-3 mb-3">
                                    <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center border border-[#7C3AED]/15">
                                        <FileQuestion className="w-5 h-5 text-[#7C3AED]" />
                                    </div>
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/80 text-[10px] font-bold uppercase tracking-wider text-[#7C3AED] border border-[#7C3AED]/15">
                                        {courseQuiz.questions?.length || 0}{" "}
                                        questions
                                    </span>
                                </div>
                                <h3 className="text-lg font-bold text-[#20213A] mb-1 group-hover:text-[#7C3AED] transition-colors">
                                    {courseQuiz.title || "Course Quiz"}
                                </h3>
                                <p className="text-sm text-[#20213A]/60 leading-relaxed mb-4 line-clamp-2">
                                    {courseQuiz.description ||
                                        "A quick check of what you learned."}
                                </p>
                                <div className="flex items-center justify-between pt-4 border-t border-[#7C3AED]/10">
                                    <span className="text-xs font-semibold text-[#20213A]/50">
                                        Passing:{" "}
                                        {courseQuiz.passingPercentage || 70}%
                                    </span>
                                    <span className="inline-flex items-center gap-1 text-sm font-bold text-[#7C3AED]">
                                        Start quiz
                                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                                    </span>
                                </div>
                            </Link>
                        )}

                        {/* Final Test */}
                        {hasFinal && (
                            <Link
                                to={`/quiz/${course.slug}/final`}
                                className="group block rounded-2xl border border-[#7C3AED]/20 bg-gradient-to-br from-[#7C3AED] via-[#8B5CF6] to-[#A78BFA] text-white p-6 hover:shadow-[0_16px_48px_-12px_rgba(124,58,237,0.5)] transition-all duration-300 relative overflow-hidden"
                            >
                                <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-white/10 blur-2xl pointer-events-none" />
                                <div className="relative">
                                    <div className="flex items-start justify-between gap-3 mb-3">
                                        <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/25">
                                            <Award className="w-5 h-5 text-white" />
                                        </div>
                                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/20 backdrop-blur-sm text-[10px] font-bold uppercase tracking-wider text-white border border-white/25">
                                            {finalTest.questions?.length || 0}{" "}
                                            questions
                                        </span>
                                    </div>
                                    <h3 className="text-lg font-bold mb-1">
                                        {finalTest.title ||
                                            "Final Assessment"}
                                    </h3>
                                    <p className="text-sm text-white/85 leading-relaxed mb-4 line-clamp-2">
                                        {finalTest.description ||
                                            "A comprehensive assessment of the whole course."}
                                    </p>
                                    <div className="flex items-center justify-between pt-4 border-t border-white/20">
                                        <span className="text-xs font-semibold text-white/80">
                                            Passing:{" "}
                                            {finalTest.passingPercentage ||
                                                70}
                                            %
                                        </span>
                                        <span className="inline-flex items-center gap-1 text-sm font-bold text-white">
                                            Take final test
                                            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        )}
                    </div>
                ) : (
                    <div className="rounded-2xl border-2 border-dashed border-[#7C3AED]/20 bg-gradient-to-br from-[#F3EEFF]/50 to-white p-10 text-center">
                        <div className="w-16 h-16 rounded-2xl bg-[#F3EEFF] flex items-center justify-center mx-auto mb-4">
                            <FileQuestion className="w-8 h-8 text-[#7C3AED]" />
                        </div>
                        <h3 className="text-lg font-bold text-[#20213A] mb-2">
                            Quiz coming soon
                        </h3>
                        <p className="text-sm text-[#20213A]/55 max-w-md mx-auto">
                            We're preparing quiz questions for{" "}
                            {course.title}. Real quizzes are available for a
                            growing set of courses.
                        </p>
                    </div>
                )}
            </div>
        </section>
    );
}

/* ------------------------------------------------------------------ */
/*  COMING SOON STATE (no lesson data)                                 */
/* ------------------------------------------------------------------ */

function ContentComingSoon({ course }) {
    return (
        <div className="max-w-3xl mx-auto">
            <div className="rounded-2xl bg-white border border-[#7C3AED]/10 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.12)] p-10 sm:p-16 text-center">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#F3EFFF] to-white border border-[#7C3AED]/15 flex items-center justify-center mx-auto mb-5">
                    <BookOpen className="w-9 h-9 text-[#7C3AED]" />
                </div>
                <h2 className="text-2xl font-bold text-[#20213A] mb-2">
                    Lesson content coming soon
                </h2>
                <p className="text-sm text-[#20213A]/55 max-w-md mx-auto mb-6">
                    We're crafting detailed lessons for{" "}
                    <strong className="text-[#20213A]">{course.title}</strong>.
                    Real, complete lessons are available for a growing set of
                    courses — check back soon.
                </p>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F3EEFF] text-[#7C3AED] text-xs font-semibold mb-6">
                    <Info className="w-3.5 h-3.5" />
                    No fake content — real material only
                </div>

                {course.features && course.features.length > 0 && (
                    <div className="max-w-xl mx-auto text-left mt-4 p-5 rounded-xl bg-[#FAF8FF] border border-[#7C3AED]/10">
                        <h3 className="text-sm font-bold text-[#20213A] mb-3 flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-[#7C3AED]" />
                            What this course will cover
                        </h3>
                        <ul className="space-y-2">
                            {course.features.map((feature, i) => (
                                <li
                                    key={i}
                                    className="flex items-start gap-2 text-sm text-[#20213A]/75"
                                >
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED] mt-1.5 shrink-0" />
                                    <span>{feature}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  MAIN COMPONENT                                                     */
/* ------------------------------------------------------------------ */

export default function CoursePage() {
    const { courseSlug } = useParams();
    const course = getCourseBySlug(courseSlug);

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [activeLessonId, setActiveLessonId] = useState(null);
    const [completedLessonIds, setCompletedLessonIds] = useState([]);
    const contentRef = useRef(null);

    /* Load progress for this course on mount / course change */
    useEffect(() => {
        if (!course) return;
        const { byCourse } = loadProgressRaw();
        const courseCompleted = Array.isArray(byCourse[course.slug])
            ? byCourse[course.slug]
            : [];
        setCompletedLessonIds(courseCompleted);
    }, [course]);

    /* Reset active lesson when course changes */
    useEffect(() => {
        setActiveLessonId(null);
        setSidebarOpen(false);
    }, [courseSlug]);

    /* Find lesson data for the course */
    const courseLessonData = course ? lessonData[course.slug] : null;
    const flatLessons = useMemo(
        () => flattenLessons(courseLessonData),
        [courseLessonData]
    );

    /* Default active lesson: first lesson */
    useEffect(() => {
        if (flatLessons.length > 0 && !activeLessonId) {
            setActiveLessonId(flatLessons[0].id);
        }
    }, [flatLessons, activeLessonId]);

    /* Category (for breadcrumb + back link) */
    const category = course
        ? getCategoryBySlug(course.categoryId)
        : undefined;

    /* Quiz data for this course */
    const quiz = course ? quizData[course.slug] : null;

    /* Toggle completion — preserves existing progress, adds lessonId */
    const toggleLessonComplete = (lessonId) => {
        if (!course) return;
        const { completed, byCourse } = loadProgressRaw();
        const current = Array.isArray(byCourse[course.slug])
            ? byCourse[course.slug]
            : [];
        const next = current.includes(lessonId)
            ? current.filter((id) => id !== lessonId)
            : [...current, lessonId];
        const nextByCourse = { ...byCourse, [course.slug]: next };
        saveProgress({ completed, byCourse: nextByCourse });
        setCompletedLessonIds(next);
    };

    /* ================================================================ */
    /*  COURSE NOT FOUND                                                 */
    /* ================================================================ */
    if (!course) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center p-6">
                <div className="text-center max-w-md">
                    <div className="w-20 h-20 rounded-2xl bg-[#F3EEFF] flex items-center justify-center mx-auto mb-5">
                        <BookOpen className="w-9 h-9 text-[#7C3AED]" />
                    </div>
                    <h1 className="text-2xl font-bold text-[#20213A] mb-2">
                        Course not found
                    </h1>
                    <p className="text-sm text-[#20213A]/55 mb-6">
                        "{courseSlug}" is not a valid course.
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

    /* ================================================================ */
    /*  COMPUTED VALUES                                                  */
    /* ================================================================ */
    const totalLessons = flatLessons.length;
    const completedCount = flatLessons.filter((l) =>
        completedLessonIds.includes(l.id)
    ).length;
    const progress =
        totalLessons > 0
            ? Math.round((completedCount / totalLessons) * 100)
            : 0;

    const activeLessonIndex = flatLessons.findIndex(
        (l) => l.id === activeLessonId
    );
    const activeLesson =
        activeLessonIndex >= 0 ? flatLessons[activeLessonIndex] : null;
    const isFirst = activeLessonIndex <= 0;
    const isLast =
        activeLessonIndex < 0 || activeLessonIndex >= totalLessons - 1;

    const goToLesson = (lessonId) => {
        setActiveLessonId(lessonId);
        contentRef.current?.scrollTo?.({ top: 0, behavior: "smooth" });
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const goPrev = () => {
        if (activeLessonIndex > 0) {
            goToLesson(flatLessons[activeLessonIndex - 1].id);
        }
    };

    const goNext = () => {
        if (activeLessonIndex < totalLessons - 1) {
            goToLesson(flatLessons[activeLessonIndex + 1].id);
        }
    };

    const hasLessons = totalLessons > 0;

    return (
        <div className="min-h-screen bg-gradient-to-b from-white via-[#FAF8FF] to-white text-[#20213A]">
            {/* ============================================================ */}
            {/*  NAVBAR                                                       */}
            {/* ============================================================ */}
            <div className="sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-[#7C3AED]/10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-[72px] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <Link
                            to="/learning"
                            className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#F3EEFF] hover:bg-[#7C3AED]/10 text-[#20213A] hover:text-[#7C3AED] text-sm font-semibold transition-colors border border-[#7C3AED]/10"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            <span className="hidden sm:inline">
                                Learning Hub
                            </span>
                        </Link>
                        {category && (
                            <Link
                                to={`/learn/${category.slug}`}
                                className="hidden md:flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#F3EEFF] hover:bg-[#7C3AED]/10 text-[#20213A] hover:text-[#7C3AED] text-sm font-semibold transition-colors border border-[#7C3AED]/10"
                            >
                                <Layers className="w-4 h-4" />
                                <span className="max-w-[160px] truncate">
                                    {category.title}
                                </span>
                            </Link>
                        )}
                    </div>

                    <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#A78BFA] flex items-center justify-center shadow-lg shadow-[#7C3AED]/30">
                            <BookOpen
                                className="w-5 h-5 text-white"
                                strokeWidth={2.2}
                            />
                        </div>
                        <span className="text-lg font-bold tracking-tight hidden sm:inline">
                            NEX<span className="text-[#7C3AED]">ORA</span>
                        </span>
                    </div>

                    <div className="flex items-center gap-2">
                        {hasLessons && (
                            <div className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl bg-[#F3EEFF] border border-[#7C3AED]/10">
                                <ProgressRing
                                    percent={progress}
                                    size={26}
                                    stroke={3}
                                />
                                <span className="text-xs font-bold text-[#7C3AED]">
                                    {progress}%
                                </span>
                            </div>
                        )}
                        {hasLessons && (
                            <button
                                type="button"
                                onClick={() => setSidebarOpen((v) => !v)}
                                className="lg:hidden flex items-center gap-2 px-3 py-2 rounded-xl bg-[#F3EEFF] text-[#7C3AED] text-sm font-semibold"
                                aria-label="Toggle curriculum"
                            >
                                <Menu className="w-4 h-4" />
                                <span className="hidden sm:inline">Lessons</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* ============================================================ */}
            {/*  COURSE HEADER                                                */}
            {/* ============================================================ */}
            <div className="bg-gradient-to-br from-[#7C3AED] via-[#8B5CF6] to-[#A78BFA] text-white relative overflow-hidden">
                <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-white/10 blur-3xl pointer-events-none" />
                <div className="absolute -bottom-24 -left-20 w-80 h-80 rounded-full bg-white/5 blur-3xl pointer-events-none" />
                <div
                    className="absolute inset-0 opacity-[0.06] pointer-events-none"
                    style={{
                        backgroundImage:
                            "radial-gradient(circle, white 1px, transparent 1px)",
                        backgroundSize: "32px 32px",
                    }}
                />

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
                    {/* Breadcrumb */}
                    <nav
                        aria-label="Breadcrumb"
                        className="flex items-center gap-2 text-sm text-white/75 mb-3 flex-wrap"
                    >
                        <Link
                            to="/learning"
                            className="hover:text-white transition-colors"
                        >
                            Learning Hub
                        </Link>
                        {category && (
                            <>
                                <ChevronRight className="w-4 h-4" />
                                <Link
                                    to={`/learn/${category.slug}`}
                                    className="hover:text-white transition-colors"
                                >
                                    {category.title}
                                </Link>
                            </>
                        )}
                        <ChevronRight className="w-4 h-4" />
                        <span className="font-semibold text-white">
                            {course.title}
                        </span>
                    </nav>

                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-3">
                        {course.title}
                    </h1>

                    <p className="text-white/85 text-base sm:text-lg max-w-3xl mb-6 leading-relaxed">
                        {course.description}
                    </p>

                    {/* Meta badges */}
                    <div className="flex flex-wrap gap-3">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/20 backdrop-blur-sm text-sm font-semibold">
                            <Star className="w-4 h-4" />
                            {course.level}
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/20 backdrop-blur-sm text-sm font-semibold">
                            <Clock className="w-4 h-4" />
                            {course.duration}
                        </span>
                        {typeof course.totalChapters === "number" && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/20 backdrop-blur-sm text-sm font-semibold">
                                <Layers className="w-4 h-4" />
                                {course.totalChapters}{" "}
                                {course.totalChapters === 1
                                    ? "chapter"
                                    : "chapters"}
                            </span>
                        )}
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/20 backdrop-blur-sm text-sm font-semibold">
                            <BookOpen className="w-4 h-4" />
                            {hasLessons
                                ? `${totalLessons} ${totalLessons === 1
                                    ? "lesson"
                                    : "lessons"
                                }`
                                : `${course.totalLessons || 0} lessons`}
                        </span>
                    </div>

                    {/* Progress bar (only if lessons available) */}
                    {hasLessons && (
                        <div className="mt-6 max-w-md">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-semibold text-white/75 uppercase tracking-wider">
                                    Course Progress
                                </span>
                                <span className="text-sm font-bold text-white">
                                    {progress}%
                                </span>
                            </div>
                            <div className="w-full h-2 rounded-full bg-white/20 overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${progress}%` }}
                                    transition={{
                                        duration: 0.8,
                                        ease: [0.22, 1, 0.36, 1],
                                    }}
                                    className="h-full rounded-full bg-white shadow-lg shadow-white/50"
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* ============================================================ */}
            {/*  MAIN                                                         */}
            {/* ============================================================ */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10">
                {hasLessons ? (
                    <>
                        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6 lg:gap-8">
                            {/* Sidebar */}
                            <LessonSidebar
                                courseLessonData={courseLessonData}
                                flatLessons={flatLessons}
                                activeLessonId={activeLessonId}
                                completedLessonIds={completedLessonIds}
                                onSelectLesson={goToLesson}
                                progress={progress}
                                completedCount={completedCount}
                                totalCount={totalLessons}
                                open={sidebarOpen}
                                onClose={() => setSidebarOpen(false)}
                            />

                            {/* Main */}
                            <main ref={contentRef}>
                                {activeLesson && (
                                    <LessonView
                                        lesson={activeLesson}
                                        course={course}
                                        isCompleted={completedLessonIds.includes(
                                            activeLesson.id
                                        )}
                                        onToggleComplete={() =>
                                            toggleLessonComplete(
                                                activeLesson.id
                                            )
                                        }
                                        isFirst={isFirst}
                                        isLast={isLast}
                                        onPrev={goPrev}
                                        onNext={goNext}
                                        activeIndex={activeLessonIndex}
                                        totalLessons={totalLessons}
                                    />
                                )}
                            </main>
                        </div>

                        {/* Quiz section */}
                        <QuizSection course={course} quiz={quiz} />
                    </>
                ) : (
                    <ContentComingSoon course={course} />
                )}
            </div>
        </div>
    );
}