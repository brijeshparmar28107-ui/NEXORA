import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    ArrowLeft,
    ArrowRight,
    BookOpen,
    Clock,
    Star,
    Play,
    Award,
    Lock,
    CheckCircle2,
    Circle,
    ChevronDown,
    ChevronRight,
    Sparkles,
    Layers,
    Lightbulb,
    Target,
    GraduationCap,
    ListChecks,
    Trophy,
    Info,
    HelpCircle,
    Flame,
} from "lucide-react";

import { lessonData } from "../data/lessonData";

/* ------------------------------------------------------------------ */
/*  ANIMATION VARIANTS                                                 */
/* ------------------------------------------------------------------ */

const fadeUp = {
    hidden: { opacity: 0, y: 24 },
    visible: (i = 0) => ({
        opacity: 1,
        y: 0,
        transition: { duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] },
    }),
};

const staggerContainer = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.08 } },
};

/* ------------------------------------------------------------------ */
/*  LEVEL BADGE                                                        */
/* ------------------------------------------------------------------ */

function LevelBadge({ level }) {
    const styles = {
        Beginner: "bg-emerald-50 text-emerald-700 border-emerald-200",
        Intermediate: "bg-amber-50 text-amber-700 border-amber-200",
        Advanced: "bg-rose-50 text-rose-700 border-rose-200",
    };
    return (
        <span
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider border ${styles[level] || styles.Beginner
                }`}
        >
            <Flame className="w-3.5 h-3.5" />
            {level || "Beginner"}
        </span>
    );
}

/* ------------------------------------------------------------------ */
/*  CURRICULUM ACCORDION — uses real lessonData if available           */
/* ------------------------------------------------------------------ */

function CurriculumAccordion({ courseSlug }) {
    const [openChapter, setOpenChapter] = useState(0);

    const data = lessonData?.[courseSlug];
    const chapters = data?.chapters || [];

    if (chapters.length === 0) {
        return (
            <div className="rounded-2xl border-2 border-dashed border-[#7C3AED]/20 bg-[#F3EEFF]/40 p-8 text-center">
                <div className="w-16 h-16 rounded-2xl bg-[#F3EEFF] flex items-center justify-center mx-auto mb-4">
                    <BookOpen className="w-8 h-8 text-[#7C3AED]" />
                </div>
                <h3 className="text-lg font-bold text-[#20213A] mb-2">
                    Curriculum coming soon
                </h3>
                <p className="text-sm text-[#20213A]/55 max-w-md mx-auto">
                    Detailed chapters and lessons for this course are being prepared.
                    Check back soon.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            {chapters.map((chapter, ci) => {
                const isOpen = openChapter === ci;
                const lessonCount = chapter.lessons?.length || 0;

                return (
                    <div
                        key={chapter.id || ci}
                        className="bg-white rounded-2xl border border-[#7C3AED]/10 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.12)] overflow-hidden transition-all"
                    >
                        {/* Chapter header */}
                        <button
                            type="button"
                            onClick={() => setOpenChapter(isOpen ? -1 : ci)}
                            className="w-full flex items-center gap-3 sm:gap-4 p-4 sm:p-5 text-left hover:bg-[#F3EEFF]/50 transition-colors"
                            aria-expanded={isOpen}
                        >
                            <div
                                className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold shrink-0 transition-all ${isOpen
                                        ? "bg-gradient-to-br from-[#7C3AED] to-[#A78BFA] text-white shadow-lg shadow-[#7C3AED]/30"
                                        : "bg-[#F3EEFF] text-[#7C3AED]"
                                    }`}
                            >
                                {ci + 1}
                            </div>

                            <div className="flex-1 min-w-0">
                                <h4 className="text-sm sm:text-base font-bold text-[#20213A]">
                                    {chapter.title || `Chapter ${ci + 1}`}
                                </h4>
                                {chapter.description && (
                                    <p className="text-xs text-[#20213A]/55 mt-0.5 line-clamp-1">
                                        {chapter.description}
                                    </p>
                                )}
                                <p className="text-[11px] font-semibold text-[#7C3AED] mt-1">
                                    {lessonCount} {lessonCount === 1 ? "Lesson" : "Lessons"}
                                </p>
                            </div>

                            <ChevronDown
                                className={`w-5 h-5 text-[#7C3AED] shrink-0 transition-transform duration-300 ${isOpen ? "rotate-180" : ""
                                    }`}
                            />
                        </button>

                        {/* Lessons list */}
                        <AnimatePresence initial={false}>
                            {isOpen && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                                    className="overflow-hidden"
                                >
                                    <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-1 border-t border-[#7C3AED]/8">
                                        {chapter.lessons && chapter.lessons.length > 0 ? (
                                            <ul className="space-y-2 mt-3">
                                                {chapter.lessons.map((lesson, li) => (
                                                    <li
                                                        key={lesson.id || li}
                                                        className="flex items-start gap-3 p-3 rounded-xl bg-[#FAF8FF] border border-[#7C3AED]/8 hover:border-[#7C3AED]/20 transition-colors"
                                                    >
                                                        <span className="w-6 h-6 rounded-lg bg-[#7C3AED]/10 text-[#7C3AED] flex items-center justify-center text-[11px] font-bold shrink-0 mt-0.5">
                                                            {li + 1}
                                                        </span>
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-sm font-semibold text-[#20213A]">
                                                                {lesson.title}
                                                            </p>
                                                            {lesson.duration && (
                                                                <p className="text-[11px] text-[#20213A]/45 mt-0.5 inline-flex items-center gap-1">
                                                                    <Clock className="w-3 h-3" />
                                                                    {lesson.duration}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </li>
                                                ))}
                                            </ul>
                                        ) : (
                                            <p className="text-xs text-[#20213A]/50 text-center py-4 mt-3">
                                                Lessons for this chapter are coming soon.
                                            </p>
                                        )}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                );
            })}
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  FAQ ITEM                                                           */
/* ------------------------------------------------------------------ */

function FaqItem({ question, answer, index }) {
    const [open, setOpen] = useState(false);
    return (
        <motion.div
            variants={fadeUp}
            custom={index}
            className="bg-white rounded-2xl border border-[#7C3AED]/10 overflow-hidden"
        >
            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className="w-full flex items-center justify-between gap-4 p-4 sm:p-5 text-left hover:bg-[#F3EEFF]/40 transition-colors"
                aria-expanded={open}
            >
                <span className="text-sm sm:text-base font-bold text-[#20213A] flex items-center gap-3">
                    <HelpCircle className="w-4 h-4 text-[#7C3AED] shrink-0" />
                    {question}
                </span>
                <ChevronDown
                    className={`w-5 h-5 text-[#7C3AED] shrink-0 transition-transform duration-300 ${open ? "rotate-180" : ""
                        }`}
                />
            </button>
            <AnimatePresence initial={false}>
                {open && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                    >
                        <p className="px-4 sm:px-5 pb-5 text-sm text-[#20213A]/65 leading-relaxed">
                            {answer}
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}

/* ------------------------------------------------------------------ */
/*  MAIN COMPONENT                                                     */
/* ------------------------------------------------------------------ */

export default function CourseDetails({ course, onBack }) {
    const [showCurriculum, setShowCurriculum] = useState(false);

    /* Safe defaults for missing course data */
    if (!course) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center p-6">
                <div className="text-center max-w-md">
                    <div className="w-16 h-16 rounded-2xl bg-[#F3EEFF] flex items-center justify-center mx-auto mb-4">
                        <BookOpen className="w-8 h-8 text-[#7C3AED]" />
                    </div>
                    <h1 className="text-2xl font-bold text-[#20213A] mb-2">
                        Course not found
                    </h1>
                    <p className="text-sm text-[#20213A]/55 mb-6">
                        We couldn't find the course you're looking for.
                    </p>
                    {onBack && (
                        <button
                            type="button"
                            onClick={onBack}
                            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] text-white text-sm font-semibold shadow-lg shadow-[#7C3AED]/30 inline-flex items-center gap-2"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            Back to Learning Hub
                        </button>
                    )}
                </div>
            </div>
        );
    }

    /* Normalize course fields with safe defaults */
    const title = course.title || course.name || "Untitled Course";
    const slug =
        course.slug ||
        (title || "")
            .toLowerCase()
            .replace(/\+\+/g, "-plus-plus")
            .replace(/\.js/g, "")
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "");
    const description =
        course.description ||
        course.shortDescription ||
        "Course description coming soon.";
    const shortDesc =
        course.shortDescription || description;
    const level = course.level || "Beginner";
    const duration = course.duration || "—";
    const totalChapters = course.totalChapters ?? 0;
    const totalLessons = course.totalLessons ?? 0;
    const Icon = course.icon || BookOpen;
    const iconColor = course.color || "#7C3AED";
    const features = Array.isArray(course.features) ? course.features : [];

    /* Real chapter count from lessonData if available */
    const lessonCourseData = lessonData?.[slug];
    const realChapters = lessonCourseData?.chapters || [];
    const realLessonCount = realChapters.reduce(
        (sum, ch) => sum + (ch.lessons?.length || 0),
        0
    );

    const learnUrl = `/course/${slug}/learn`;
    const quizUrl = `/course/${slug}/quiz`;

    /* Learning outcomes derived from real lesson data when available */
    const learningOutcomes = realChapters.length > 0
        ? realChapters.map((ch) => ch.title).filter(Boolean)
        : features.length > 0
            ? features
            : [
                "Understand the fundamentals of " + title,
                "Apply concepts with practical examples",
                "Build real-world projects",
                "Prepare for advanced topics",
            ];

    /* Prerequisites — sensible defaults, no fake specifics */
    const prerequisites =
        level === "Beginner"
            ? [
                "Basic computer skills",
                "No prior programming experience required",
                "Willingness to learn and practice",
            ]
            : level === "Intermediate"
                ? [
                    "Basic programming knowledge",
                    "Familiarity with the fundamentals",
                    "Comfortable using a computer and code editor",
                ]
                : [
                    "Solid understanding of the fundamentals",
                    "Experience building small projects",
                    "Comfortable with problem-solving",
                ];

    /* FAQ items — safe, honest answers */
    const faqs = [
        {
            question: `Who is this ${title} course for?`,
            answer: `This course is designed for ${level.toLowerCase()} learners who want to master ${title}. ${level === "Beginner"
                    ? "No prior experience is required — we start from the basics."
                    : "You should already have a solid grasp of the fundamentals before starting."
                }`,
        },
        {
            question: "Do I need to install anything?",
            answer:
                "You'll need a modern web browser. For coding lessons, a code editor (like VS Code) and the appropriate runtime or tools are recommended. All tools used are free and commonly available.",
        },
        {
            question: "How long does the course take?",
            answer: `The estimated duration is ${duration}. This is flexible — you can learn at your own pace, and your progress is saved automatically.`,
        },
        {
            question: "Is this course free?",
            answer:
                "Yes. All NEXORA courses are completely free with no subscriptions or paywalls.",
        },
        {
            question: "Will I get a certificate?",
            answer:
                "Yes — a NEXORA certificate of completion unlocks after you finish all lessons and pass the final assessment. It's a NEXORA learning certificate, not an accredited professional certification.",
        },
        {
            question: "Do I need an account?",
            answer:
                "No login is required to access courses, lessons, or quizzes. You can start learning immediately.",
        },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-b from-white via-[#FAF8FF] to-white text-[#20213A]">
            {/* --------------------------------------------------------------
          NAVBAR
          -------------------------------------------------------------- */}
            <div className="sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-[#7C3AED]/10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-[72px] flex items-center justify-between gap-3">
                    {onBack ? (
                        <button
                            type="button"
                            onClick={onBack}
                            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F3EEFF] hover:bg-[#7C3AED]/10 text-[#20213A] hover:text-[#7C3AED] text-sm font-semibold transition-colors border border-[#7C3AED]/10"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            <span className="hidden sm:inline">Back</span>
                        </button>
                    ) : (
                        <Link
                            to="/"
                            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F3EEFF] hover:bg-[#7C3AED]/10 text-[#20213A] hover:text-[#7C3AED] text-sm font-semibold transition-colors border border-[#7C3AED]/10"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            <span className="hidden sm:inline">Back</span>
                        </Link>
                    )}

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

            {/* --------------------------------------------------------------
          HERO — course title, meta, primary actions
          -------------------------------------------------------------- */}
            <section className="relative overflow-hidden bg-gradient-to-br from-[#7C3AED] via-[#8B5CF6] to-[#A78BFA] text-white">
                <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-white/10 blur-3xl pointer-events-none" />
                <div className="absolute -bottom-24 -left-20 w-80 h-80 rounded-full bg-white/5 blur-3xl pointer-events-none" />

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
                    {/* Breadcrumb */}
                    <div className="flex items-center gap-2 text-sm text-white/75 mb-4 flex-wrap">
                        <span>Learning Hub</span>
                        <ChevronRight className="w-4 h-4" />
                        {course.categoryId && (
                            <>
                                <span className="capitalize">
                                    {course.categoryId.replace(/-/g, " ")}
                                </span>
                                <ChevronRight className="w-4 h-4" />
                            </>
                        )}
                        <span className="font-semibold text-white">{title}</span>
                    </div>

                    <div className="grid lg:grid-cols-[1fr_auto] gap-8 items-start">
                        {/* Left: title + description + meta */}
                        <div>
                            <div className="flex items-start gap-4 sm:gap-5 mb-5 flex-wrap">
                                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0">
                                    <Icon
                                        className="w-8 h-8 sm:w-10 sm:h-10"
                                        strokeWidth={2.2}
                                    />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-xs font-bold uppercase tracking-wider text-white/75 mb-1">
                                        Course
                                    </p>
                                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight">
                                        {title}
                                    </h1>
                                </div>
                            </div>

                            <p className="text-white/85 text-base sm:text-lg max-w-2xl mb-6 leading-relaxed">
                                {shortDesc}
                            </p>

                            {/* Stat pills */}
                            <div className="flex flex-wrap gap-3">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/20 backdrop-blur-sm text-sm font-semibold">
                                    <Flame className="w-4 h-4" />
                                    {level}
                                </span>
                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/20 backdrop-blur-sm text-sm font-semibold">
                                    <Clock className="w-4 h-4" />
                                    {duration}
                                </span>
                                {(totalChapters > 0 || realChapters.length > 0) && (
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/20 backdrop-blur-sm text-sm font-semibold">
                                        <Layers className="w-4 h-4" />
                                        {realChapters.length || totalChapters} Chapters
                                    </span>
                                )}
                                {(totalLessons > 0 || realLessonCount > 0) && (
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/20 backdrop-blur-sm text-sm font-semibold">
                                        <BookOpen className="w-4 h-4" />
                                        {realLessonCount || totalLessons} Lessons
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Right: primary action card */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            className="bg-white/95 backdrop-blur-xl rounded-2xl p-6 shadow-2xl shadow-black/20 border border-white/50 w-full lg:w-80 shrink-0"
                        >
                            <div className="text-[#20213A]">
                                <p className="text-xs font-bold uppercase tracking-wider text-[#7C3AED] mb-1">
                                    Start now
                                </p>
                                <h3 className="text-lg font-bold mb-4">
                                    Begin {title} in your browser
                                </h3>

                                {/* Start Learning — same tab */}
                                <Link
                                    to={learnUrl}
                                    className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] text-white text-sm font-bold shadow-lg shadow-[#7C3AED]/30 hover:shadow-[#7C3AED]/50 transition-shadow mb-3"
                                >
                                    <Play className="w-4 h-4" />
                                    Start Learning
                                </Link>

                                {/* View Curriculum — toggles accordion below */}
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowCurriculum((v) => !v);
                                        /* Smooth scroll to curriculum section */
                                        setTimeout(() => {
                                            document
                                                .getElementById("curriculum")
                                                ?.scrollIntoView({ behavior: "smooth", block: "start" });
                                        }, 50);
                                    }}
                                    className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#F3EEFF] hover:bg-[#7C3AED]/15 text-[#7C3AED] text-sm font-bold border border-[#7C3AED]/20 transition-colors mb-3"
                                >
                                    <ListChecks className="w-4 h-4" />
                                    View Curriculum
                                </button>

                                {/* Course Quiz */}
                                <Link
                                    to={quizUrl}
                                    className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-[#F3EEFF] text-[#20213A] text-sm font-bold border border-[#7C3AED]/15 transition-colors mb-3"
                                >
                                    <HelpCircle className="w-4 h-4 text-[#7C3AED]" />
                                    Course Quiz
                                </Link>

                                {/* Certificate info — locked, no fake download */}
                                <div className="mt-4 pt-4 border-t border-[#7C3AED]/10">
                                    <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F3EEFF]/60 border border-[#7C3AED]/10">
                                        <Lock className="w-4 h-4 text-[#7C3AED] shrink-0 mt-0.5" />
                                        <div>
                                            <p className="text-xs font-bold text-[#20213A] mb-1 inline-flex items-center gap-1.5">
                                                <Award className="w-3.5 h-3.5 text-[#7C3AED]" />
                                                Certificate locked
                                            </p>
                                            <p className="text-[11px] text-[#20213A]/60 leading-relaxed">
                                                Complete all lessons and pass the final assessment to
                                                unlock your certificate.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* --------------------------------------------------------------
          MAIN CONTENT — sections
          -------------------------------------------------------------- */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-14 lg:space-y-20">
                {/* --------------------------------------------------------------
            INTRODUCTION
            -------------------------------------------------------------- */}
                <motion.section
                    variants={fadeUp}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-80px" }}
                >
                    <div className="flex items-center gap-2 mb-2">
                        <Info className="w-5 h-5 text-[#7C3AED]" />
                        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#20213A]">
                            Course Introduction
                        </h2>
                    </div>
                    <div className="h-1 w-16 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] mb-6" />
                    <p className="text-base sm:text-lg text-[#20213A]/70 leading-relaxed max-w-3xl">
                        {description}
                    </p>
                </motion.section>

                {/* --------------------------------------------------------------
            WHAT YOU WILL LEARN
            -------------------------------------------------------------- */}
                <motion.section
                    variants={staggerContainer}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-80px" }}
                >
                    <motion.div variants={fadeUp} className="mb-6">
                        <div className="flex items-center gap-2 mb-2">
                            <Lightbulb className="w-5 h-5 text-[#7C3AED]" />
                            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#20213A]">
                                What You Will Learn
                            </h2>
                        </div>
                        <div className="h-1 w-16 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#A78BFA]" />
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {learningOutcomes.map((outcome, i) => (
                            <motion.div
                                key={i}
                                variants={fadeUp}
                                custom={i}
                                className="flex items-start gap-3 p-4 rounded-2xl bg-white border border-[#7C3AED]/10 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.12)] hover:shadow-[0_12px_36px_-8px_rgba(124,58,237,0.22)] hover:border-[#7C3AED]/25 transition-all"
                            >
                                <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0 mt-0.5">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                </div>
                                <p className="text-sm text-[#20213A]/80 leading-relaxed">
                                    {outcome}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </motion.section>

                {/* --------------------------------------------------------------
            COURSE FEATURES
            -------------------------------------------------------------- */}
                {features.length > 0 && (
                    <motion.section
                        variants={staggerContainer}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: "-80px" }}
                    >
                        <motion.div variants={fadeUp} className="mb-6">
                            <div className="flex items-center gap-2 mb-2">
                                <Target className="w-5 h-5 text-[#7C3AED]" />
                                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#20213A]">
                                    Course Features
                                </h2>
                            </div>
                            <div className="h-1 w-16 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#A78BFA]" />
                        </motion.div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {features.map((feature, i) => (
                                <motion.div
                                    key={i}
                                    variants={fadeUp}
                                    custom={i}
                                    whileHover={{ y: -4 }}
                                    className="p-5 rounded-2xl bg-gradient-to-br from-[#F3EEFF] to-white border border-[#7C3AED]/15 hover:border-[#7C3AED]/30 transition-all"
                                >
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#A78BFA] flex items-center justify-center mb-3 shadow-lg shadow-[#7C3AED]/25">
                                        <Star className="w-5 h-5 text-white" />
                                    </div>
                                    <p className="text-sm font-semibold text-[#20213A] leading-relaxed">
                                        {feature}
                                    </p>
                                </motion.div>
                            ))}
                        </div>
                    </motion.section>
                )}

                {/* --------------------------------------------------------------
            PREREQUISITES
            -------------------------------------------------------------- */}
                <motion.section
                    variants={staggerContainer}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-80px" }}
                >
                    <motion.div variants={fadeUp} className="mb-6">
                        <div className="flex items-center gap-2 mb-2">
                            <GraduationCap className="w-5 h-5 text-[#7C3AED]" />
                            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#20213A]">
                                Prerequisites
                            </h2>
                        </div>
                        <div className="h-1 w-16 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#A78BFA]" />
                    </motion.div>

                    <motion.ul variants={fadeUp} className="space-y-3 max-w-3xl">
                        {prerequisites.map((prereq, i) => (
                            <li
                                key={i}
                                className="flex items-start gap-3 p-4 rounded-xl bg-white border border-[#7C3AED]/10"
                            >
                                <Circle className="w-4 h-4 text-[#7C3AED] fill-[#7C3AED]/20 shrink-0 mt-1" />
                                <span className="text-sm text-[#20213A]/75 leading-relaxed">
                                    {prereq}
                                </span>
                            </li>
                        ))}
                    </motion.ul>
                </motion.section>

                {/* --------------------------------------------------------------
            COURSE CURRICULUM
            -------------------------------------------------------------- */}
                <motion.section
                    id="curriculum"
                    variants={fadeUp}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-80px" }}
                    className="scroll-mt-24"
                >
                    <div className="flex items-center gap-2 mb-2">
                        <ListChecks className="w-5 h-5 text-[#7C3AED]" />
                        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#20213A]">
                            Course Curriculum
                        </h2>
                    </div>
                    <div className="h-1 w-16 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] mb-6" />

                    {/* Toggle summary */}
                    <div className="flex flex-wrap items-center gap-3 mb-6">
                        {realChapters.length > 0 && (
                            <button
                                type="button"
                                onClick={() => setShowCurriculum((v) => !v)}
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F3EEFF] hover:bg-[#7C3AED]/15 text-[#7C3AED] text-sm font-semibold border border-[#7C3AED]/15 transition-colors"
                            >
                                <BookOpen className="w-4 h-4" />
                                {showCurriculum ? "Hide" : "Show"} full curriculum ({realChapters.length} chapters · {realLessonCount} lessons)
                            </button>
                        )}
                    </div>

                    <div className="grid lg:grid-cols-2 gap-6">
                        {/* Left: preview / accordion */}
                        <div>
                            <h3 className="text-sm font-bold text-[#20213A]/60 uppercase tracking-wider mb-3 flex items-center gap-2">
                                <ChevronRight className="w-4 h-4 text-[#7C3AED]" />
                                Chapter &amp; Lesson Preview
                            </h3>
                            <CurriculumAccordion courseSlug={slug} />
                        </div>

                        {/* Right: summary card */}
                        <div>
                            <h3 className="text-sm font-bold text-[#20213A]/60 uppercase tracking-wider mb-3 flex items-center gap-2">
                                <Info className="w-4 h-4 text-[#7C3AED]" />
                                Course Summary
                            </h3>
                            <div className="bg-white rounded-2xl border border-[#7C3AED]/10 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.12)] p-5 sm:p-6 space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 rounded-xl bg-gradient-to-br from-[#F3EEFF] to-white border border-[#7C3AED]/10">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Layers className="w-4 h-4 text-[#7C3AED]" />
                                            <p className="text-[10px] font-bold text-[#20213A]/50 uppercase tracking-wider">
                                                Chapters
                                            </p>
                                        </div>
                                        <p className="text-2xl font-bold text-[#20213A]">
                                            {realChapters.length || totalChapters || "—"}
                                        </p>
                                    </div>
                                    <div className="p-4 rounded-xl bg-gradient-to-br from-[#F3EEFF] to-white border border-[#7C3AED]/10">
                                        <div className="flex items-center gap-2 mb-2">
                                            <BookOpen className="w-4 h-4 text-[#7C3AED]" />
                                            <p className="text-[10px] font-bold text-[#20213A]/50 uppercase tracking-wider">
                                                Lessons
                                            </p>
                                        </div>
                                        <p className="text-2xl font-bold text-[#20213A]">
                                            {realLessonCount || totalLessons || "—"}
                                        </p>
                                    </div>
                                    <div className="p-4 rounded-xl bg-gradient-to-br from-[#F3EEFF] to-white border border-[#7C3AED]/10">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Clock className="w-4 h-4 text-[#7C3AED]" />
                                            <p className="text-[10px] font-bold text-[#20213A]/50 uppercase tracking-wider">
                                                Duration
                                            </p>
                                        </div>
                                        <p className="text-base font-bold text-[#20213A]">
                                            {duration}
                                        </p>
                                    </div>
                                    <div className="p-4 rounded-xl bg-gradient-to-br from-[#F3EEFF] to-white border border-[#7C3AED]/10">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Flame className="w-4 h-4 text-[#7C3AED]" />
                                            <p className="text-[10px] font-bold text-[#20213A]/50 uppercase tracking-wider">
                                                Level
                                            </p>
                                        </div>
                                        <p className="text-base font-bold text-[#20213A]">
                                            {level}
                                        </p>
                                    </div>
                                </div>

                                {realChapters.length === 0 && (
                                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                                        <div className="flex items-start gap-2">
                                            <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                                            <p className="text-xs text-amber-800 leading-relaxed">
                                                Detailed lesson content for this course is being
                                                prepared. You can still explore the course structure
                                                and start learning once lessons are available.
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </motion.section>

                {/* --------------------------------------------------------------
            LEARNING OUTCOMES / SKILLS
            -------------------------------------------------------------- */}
                <motion.section
                    variants={staggerContainer}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-80px" }}
                >
                    <motion.div variants={fadeUp} className="mb-6">
                        <div className="flex items-center gap-2 mb-2">
                            <Trophy className="w-5 h-5 text-[#7C3AED]" />
                            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#20213A]">
                                Skills You Will Gain
                            </h2>
                        </div>
                        <div className="h-1 w-16 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#A78BFA]" />
                    </motion.div>

                    <motion.div
                        variants={fadeUp}
                        className="flex flex-wrap gap-2.5"
                    >
                        {(features.length > 0
                            ? features
                            : [
                                `${title} fundamentals`,
                                "Problem-solving",
                                "Best practices",
                                "Real-world project experience",
                            ]
                        ).map((skill, i) => (
                            <span
                                key={i}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F3EEFF] border border-[#7C3AED]/15 text-sm font-semibold text-[#20213A] hover:border-[#7C3AED]/30 hover:bg-[#7C3AED]/10 transition-colors"
                            >
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#7C3AED]" />
                                {skill}
                            </span>
                        ))}
                    </motion.div>
                </motion.section>

                {/* --------------------------------------------------------------
            CERTIFICATE INFORMATION
            -------------------------------------------------------------- */}
                <motion.section
                    variants={fadeUp}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-80px" }}
                >
                    <div className="rounded-3xl bg-gradient-to-br from-[#7C3AED] via-[#8B5CF6] to-[#A78BFA] text-white p-6 sm:p-10 relative overflow-hidden shadow-xl shadow-purple-300/40">
                        <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 blur-3xl pointer-events-none" />
                        <div className="relative">
                            <div className="flex items-start gap-4 flex-wrap sm:flex-nowrap">
                                <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0">
                                    <Award className="w-8 h-8" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">
                                        NEXORA Certificate of Completion
                                    </h2>
                                    <p className="text-white/85 text-sm sm:text-base leading-relaxed mb-4 max-w-2xl">
                                        Finish every lesson in this {title} course and pass the
                                        final assessment to earn your NEXORA certificate. Your name,
                                        the course title, and the completion date will appear on
                                        your downloadable PDF.
                                    </p>

                                    <div className="flex flex-wrap gap-2 mb-5">
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/20 backdrop-blur-sm text-xs font-semibold">
                                            <CheckCircle2 className="w-3.5 h-3.5" />
                                            100% Lessons completed
                                        </span>
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/20 backdrop-blur-sm text-xs font-semibold">
                                            <CheckCircle2 className="w-3.5 h-3.5" />
                                            70%+ Quiz score
                                        </span>
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/20 backdrop-blur-sm text-xs font-semibold">
                                            <Award className="w-3.5 h-3.5" />
                                            Printable PDF
                                        </span>
                                    </div>

                                    <div className="flex items-start gap-2 p-3 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 max-w-2xl">
                                        <Lock className="w-4 h-4 shrink-0 mt-0.5" />
                                        <p className="text-xs text-white/90 leading-relaxed">
                                            <strong>Certificate locked.</strong> Certificates are only
                                            issued after completing all required lessons and passing
                                            the final assessment. There is no shortcut — we want your
                                            certificate to be meaningful. NEXORA certificates verify
                                            completion of a NEXORA learning module and are not
                                            accredited professional certifications.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.section>

                {/* --------------------------------------------------------------
            FAQ
            -------------------------------------------------------------- */}
                <motion.section
                    variants={staggerContainer}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-80px" }}
                >
                    <motion.div variants={fadeUp} className="mb-6">
                        <div className="flex items-center gap-2 mb-2">
                            <HelpCircle className="w-5 h-5 text-[#7C3AED]" />
                            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#20213A]">
                                Frequently Asked Questions
                            </h2>
                        </div>
                        <div className="h-1 w-16 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#A78BFA]" />
                    </motion.div>

                    <div className="space-y-3 max-w-3xl">
                        {faqs.map((faq, i) => (
                            <FaqItem
                                key={i}
                                question={faq.question}
                                answer={faq.answer}
                                index={i}
                            />
                        ))}
                    </div>
                </motion.section>

                {/* --------------------------------------------------------------
            FINAL CTA
            -------------------------------------------------------------- */}
                <motion.section
                    variants={fadeUp}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-80px" }}
                    className="rounded-3xl bg-gradient-to-br from-[#F3EEFF] to-white border border-[#7C3AED]/15 p-6 sm:p-10 text-center"
                >
                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#20213A] mb-3">
                        Ready to start {title}?
                    </h2>
                    <p className="text-base text-[#20213A]/60 max-w-xl mx-auto mb-6">
                        No login required. Open the course, follow the lessons, and track
                        your progress as you go.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                        <Link
                            to={learnUrl}
                            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] text-white text-sm font-bold shadow-lg shadow-[#7C3AED]/30 hover:shadow-[#7C3AED]/50 transition-shadow"
                        >
                            <Play className="w-4 h-4" />
                            Start Learning
                        </Link>
                        <Link
                            to={quizUrl}
                            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-white text-[#20213A] text-sm font-bold border border-[#7C3AED]/20 hover:border-[#7C3AED]/40 hover:bg-[#F3EEFF] transition-all"
                        >
                            <HelpCircle className="w-4 h-4 text-[#7C3AED]" />
                            Take the Quiz
                        </Link>
                    </div>
                </motion.section>
            </div>
        </div>
    );
}