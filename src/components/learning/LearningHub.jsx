import { useMemo, useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    Search,
    Sparkles,
    ArrowRight,
    BookOpen,
    Layers,
    GraduationCap,
    Trophy,
    Zap,
    Compass,
    Clock,
    Star,
    X,
    ChevronRight,
    TrendingUp,
} from "lucide-react";

import {
    learningCategories,
    allCourses,
    getCoursesByCategory,
} from "../../data/courseData";

/* ------------------------------------------------------------------ */
/*  ANIMATION VARIANTS                                                 */
/* ------------------------------------------------------------------ */

const fadeUp = {
    hidden: { opacity: 0, y: 24 },
    visible: (i = 0) => ({
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.55,
            delay: i * 0.06,
            ease: [0.22, 1, 0.36, 1],
        },
    }),
};

const staggerContainer = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.06 } },
};

/* ------------------------------------------------------------------ */
/*  PROGRESS READER (read-only — does not write)                       */
/*  Reads the existing localStorage key so stats reflect user progress. */
/*  Does NOT modify storage.                                           */
/* ------------------------------------------------------------------ */

const PROGRESS_KEY = "nexora_learning_progress_v1";

function readCompletedCount() {
    try {
        const raw = localStorage.getItem(PROGRESS_KEY);
        if (!raw) return 0;
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.completed)) {
            return parsed.completed.length;
        }
        return 0;
    } catch {
        return 0;
    }
}

/* ------------------------------------------------------------------ */
/*  STAT PILL                                                          */
/* ------------------------------------------------------------------ */

function StatPill({ icon: Icon, label, value }) {
    return (
        <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/90 backdrop-blur-sm border border-[#7C3AED]/12 shadow-[0_8px_30px_-12px_rgba(124,58,237,0.2)]">
            <div className="w-10 h-10 rounded-xl bg-[#F3EEFF] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-[#7C3AED]" strokeWidth={2.2} />
            </div>
            <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#20213A]/50">
                    {label}
                </p>
                <p className="text-base font-bold text-[#20213A] leading-tight">
                    {value}
                </p>
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  CATEGORY CARD                                                      */
/* ------------------------------------------------------------------ */

function CategoryCard({ category, index }) {
    const Icon = category.icon;
    const courseCount = category.courses?.length ?? 0;

    return (
        <motion.div variants={fadeUp} custom={index}>
            <Link
                to={`/learn/${category.slug}`}
                className="group block h-full rounded-2xl bg-white border border-[#7C3AED]/10 p-6 hover:border-[#7C3AED]/30 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.10)] hover:shadow-[0_18px_48px_-12px_rgba(124,58,237,0.28)] transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]/40"
            >
                <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#F3EEFF] to-white border border-[#7C3AED]/12 flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                        <Icon
                            className="w-6 h-6 text-[#7C3AED]"
                            strokeWidth={2.2}
                        />
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F3EEFF] text-[11px] font-bold uppercase tracking-wider text-[#7C3AED]">
                        <BookOpen className="w-3 h-3" />
                        {courseCount}
                    </span>
                </div>

                <h3 className="text-lg font-bold text-[#20213A] mb-1.5 group-hover:text-[#7C3AED] transition-colors">
                    {category.title}
                </h3>

                <p className="text-sm text-[#20213A]/55 leading-relaxed mb-4 line-clamp-2">
                    {category.description}
                </p>

                <div className="flex items-center justify-between pt-4 border-t border-[#7C3AED]/8">
                    <span className="text-xs font-semibold text-[#20213A]/45">
                        {courseCount} {courseCount === 1 ? "course" : "courses"}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#7C3AED]">
                        Explore
                        <ChevronRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                    </span>
                </div>
            </Link>
        </motion.div>
    );
}

/* ------------------------------------------------------------------ */
/*  COURSE RESULT CARD (for search results)                            */
/* ------------------------------------------------------------------ */

function CourseResultCard({ course, category, index }) {
    const Icon = course.icon;
    const levelStyles = {
        Beginner: "bg-emerald-50 text-emerald-700 border-emerald-200",
        Intermediate: "bg-amber-50 text-amber-700 border-amber-200",
        Advanced: "bg-rose-50 text-rose-700 border-rose-200",
    };
    const levelClass = levelStyles[course.level] || levelStyles.Beginner;

    return (
        <motion.div variants={fadeUp} custom={index}>
            <Link
                to={`/course/${course.slug}`}
                className="group flex items-center gap-4 p-4 rounded-2xl bg-white border border-[#7C3AED]/10 hover:border-[#7C3AED]/30 hover:shadow-[0_12px_36px_-12px_rgba(124,58,237,0.25)] transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]/40"
            >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#F3EEFF] to-white border border-[#7C3AED]/12 flex items-center justify-center shrink-0">
                    <Icon
                        className="w-6 h-6 text-[#7C3AED]"
                        strokeWidth={2.2}
                    />
                </div>

                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                        <h4 className="text-base font-bold text-[#20213A] group-hover:text-[#7C3AED] transition-colors truncate">
                            {course.title}
                        </h4>
                        <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${levelClass}`}
                        >
                            {course.level}
                        </span>
                    </div>
                    <p className="text-sm text-[#20213A]/55 line-clamp-1">
                        {course.shortDescription || course.description}
                    </p>
                    <div className="flex items-center gap-3 mt-1.5 text-xs text-[#20213A]/45">
                        {category && (
                            <span className="inline-flex items-center gap-1">
                                <Layers className="w-3 h-3" />
                                {category.title}
                            </span>
                        )}
                        <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {course.duration}
                        </span>
                        <span className="inline-flex items-center gap-1">
                            <BookOpen className="w-3 h-3" />
                            {course.totalLessons} lessons
                        </span>
                    </div>
                </div>

                <ArrowRight className="w-5 h-5 text-[#7C3AED]/50 group-hover:text-[#7C3AED] group-hover:translate-x-1 transition-all duration-300 shrink-0" />
            </Link>
        </motion.div>
    );
}

/* ------------------------------------------------------------------ */
/*  EMPTY SEARCH STATE                                                 */
/* ------------------------------------------------------------------ */

function EmptySearch({ query, onClear }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16 px-4"
        >
            <div className="w-20 h-20 rounded-2xl bg-[#F3EEFF] flex items-center justify-center mx-auto mb-5">
                <Search className="w-9 h-9 text-[#7C3AED]" />
            </div>
            <h3 className="text-xl font-bold text-[#20213A] mb-2">
                No matches for "{query}"
            </h3>
            <p className="text-sm text-[#20213A]/55 max-w-md mx-auto mb-6">
                Try a different keyword, or browse all 13 learning paths below.
            </p>
            <button
                type="button"
                onClick={onClear}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F3EEFF] text-[#7C3AED] text-sm font-semibold hover:bg-[#7C3AED]/12 transition-colors"
            >
                <X className="w-4 h-4" />
                Clear search
            </button>
        </motion.div>
    );
}

/* ------------------------------------------------------------------ */
/*  MAIN COMPONENT                                                     */
/* ------------------------------------------------------------------ */

export default function LearningHub() {
    const [query, setQuery] = useState("");
    const [completedCount, setCompletedCount] = useState(0);
    const searchInputRef = useRef(null);

    /* Read progress stats on mount (read-only) */
    useEffect(() => {
        setCompletedCount(readCompletedCount());
    }, []);

    /* Keyboard shortcut: "/" or Ctrl/Cmd+K focuses search */
    useEffect(() => {
        const onKey = (e) => {
            const tag = (e.target?.tagName || "").toLowerCase();
            const isTyping =
                tag === "input" ||
                tag === "textarea" ||
                e.target?.isContentEditable;

            if (
                (e.key === "/" && !isTyping) ||
                ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")
            ) {
                e.preventDefault();
                searchInputRef.current?.focus();
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    /* Normalize query */
    const normalizedQuery = query.trim().toLowerCase();
    const hasQuery = normalizedQuery.length > 0;

    /* Build a category-id → category map once */
    const categoryById = useMemo(() => {
        const map = new Map();
        learningCategories.forEach((c) => map.set(c.id, c));
        return map;
    }, []);

    /* Filter categories by query (title + description) */
    const filteredCategories = useMemo(() => {
        if (!hasQuery) return learningCategories;
        return learningCategories.filter((c) => {
            const haystack = `${c.title} ${c.description}`.toLowerCase();
            return haystack.includes(normalizedQuery);
        });
    }, [normalizedQuery, hasQuery]);

    /* Filter courses by query (title + description + features + level) */
    const filteredCourses = useMemo(() => {
        if (!hasQuery) return [];
        const q = normalizedQuery;
        return allCourses
            .filter((course) => {
                const title = (course.title || "").toLowerCase();
                const shortDesc = (course.shortDescription || "").toLowerCase();
                const desc = (course.description || "").toLowerCase();
                const level = (course.level || "").toLowerCase();
                const features = (course.features || [])
                    .join(" ")
                    .toLowerCase();
                const slug = (course.slug || "").toLowerCase();

                return (
                    title.includes(q) ||
                    slug.includes(q) ||
                    shortDesc.includes(q) ||
                    desc.includes(q) ||
                    level.includes(q) ||
                    features.includes(q)
                );
            })
            .slice(0, 24); // cap results for performance
    }, [normalizedQuery, hasQuery]);

    /* Aggregate stats */
    const stats = useMemo(() => {
        const totalCategories = learningCategories.length;
        const totalCourses = allCourses.length;
        // Sum of unique slugs referenced by categories (for "learning paths" copy)
        const uniqueSlugs = new Set();
        learningCategories.forEach((c) => {
            (c.courses || []).forEach((s) => uniqueSlugs.add(s));
        });
        return {
            totalCategories,
            totalCourses,
            totalPathLinks: uniqueSlugs.size,
            completedCount,
        };
    }, [completedCount]);

    return (
        <div className="min-h-screen bg-gradient-to-b from-white via-[#FAF8FF] to-white text-[#20213A]">
            {/* ============================================================ */}
            {/*  HERO                                                         */}
            {/* ============================================================ */}
            <section className="relative overflow-hidden pt-20 pb-14 sm:pt-24 sm:pb-20">
                {/* Background */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#F3EEFF] via-white to-[#EDE9FE] pointer-events-none" />
                <div className="absolute -top-24 -right-20 w-[480px] h-[480px] bg-purple-300/20 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-0 -left-20 w-[420px] h-[420px] bg-violet-300/20 rounded-full blur-3xl pointer-events-none" />

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="max-w-3xl mx-auto text-center">
                        <motion.div
                            variants={fadeUp}
                            initial="hidden"
                            animate="visible"
                            custom={0}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 backdrop-blur-sm border border-[#7C3AED]/15 shadow-sm mb-6"
                        >
                            <Sparkles className="w-4 h-4 text-[#7C3AED]" />
                            <span className="text-xs font-bold uppercase tracking-wider text-[#7C3AED]">
                                NEXORA Learning Hub
                            </span>
                        </motion.div>

                        <motion.h1
                            variants={fadeUp}
                            initial="hidden"
                            animate="visible"
                            custom={1}
                            className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.05] mb-5"
                        >
                            Learn Skills.{" "}
                            <span className="bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] bg-clip-text text-transparent">
                                Build Your Future.
                            </span>
                        </motion.h1>

                        <motion.p
                            variants={fadeUp}
                            initial="hidden"
                            animate="visible"
                            custom={2}
                            className="text-base sm:text-lg text-[#20213A]/60 leading-relaxed max-w-2xl mx-auto mb-8"
                        >
                            {stats.totalCategories} curated learning paths ·{" "}
                            {stats.totalCourses} hands-on courses. Explore
                            step-by-step lessons, real code examples, and
                            assessments — all in one place.
                        </motion.p>

                        {/* Search bar */}
                        <motion.div
                            variants={fadeUp}
                            initial="hidden"
                            animate="visible"
                            custom={3}
                            className="max-w-2xl mx-auto"
                        >
                            <div className="relative group">
                                <div className="absolute -inset-1 bg-gradient-to-r from-[#7C3AED]/25 via-[#A78BFA]/25 to-[#C4B5FD]/25 rounded-2xl blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-500" />
                                <div className="relative flex items-center bg-white rounded-2xl shadow-[0_8px_40px_-12px_rgba(124,58,237,0.25)] border border-[#7C3AED]/12 px-4 sm:px-5 py-3 sm:py-3.5">
                                    <Search className="w-5 h-5 text-[#7C3AED] shrink-0" />
                                    <input
                                        ref={searchInputRef}
                                        type="text"
                                        value={query}
                                        onChange={(e) =>
                                            setQuery(e.target.value)
                                        }
                                        placeholder="Search courses or learning paths — try 'react', 'database', or 'beginner'"
                                        className="flex-1 bg-transparent px-3 sm:px-4 text-sm sm:text-base text-[#20213A] placeholder:text-[#20213A]/40 outline-none"
                                        aria-label="Search courses and learning paths"
                                    />
                                    {query && (
                                        <button
                                            type="button"
                                            onClick={() => setQuery("")}
                                            aria-label="Clear search"
                                            className="w-8 h-8 rounded-lg bg-[#F3EEFF] hover:bg-[#7C3AED]/15 text-[#7C3AED] flex items-center justify-center transition-colors shrink-0"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>
                            </div>

                            <p className="mt-3 text-xs text-[#20213A]/40">
                                Tip: press{" "}
                                <kbd className="px-1.5 py-0.5 rounded bg-[#F3EEFF] border border-[#7C3AED]/15 text-[10px] font-semibold text-[#20213A]/60">
                                    /
                                </kbd>{" "}
                                or{" "}
                                <kbd className="px-1.5 py-0.5 rounded bg-[#F3EEFF] border border-[#7C3AED]/15 text-[10px] font-semibold text-[#20213A]/60">
                                    ⌘K
                                </kbd>{" "}
                                to focus search
                            </p>
                        </motion.div>
                    </div>

                    {/* Stats row */}
                    <motion.div
                        variants={staggerContainer}
                        initial="hidden"
                        animate="visible"
                        className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 max-w-4xl mx-auto"
                    >
                        <motion.div variants={fadeUp} custom={0}>
                            <StatPill
                                icon={Layers}
                                label="Learning Paths"
                                value={stats.totalCategories}
                            />
                        </motion.div>
                        <motion.div variants={fadeUp} custom={1}>
                            <StatPill
                                icon={BookOpen}
                                label="Courses"
                                value={stats.totalCourses}
                            />
                        </motion.div>
                        <motion.div variants={fadeUp} custom={2}>
                            <StatPill
                                icon={Trophy}
                                label="Completed"
                                value={stats.completedCount}
                            />
                        </motion.div>
                        <motion.div variants={fadeUp} custom={3}>
                            <StatPill
                                icon={GraduationCap}
                                label="Certificates"
                                value="Free"
                            />
                        </motion.div>
                    </motion.div>
                </div>
            </section>

            {/* ============================================================ */}
            {/*  SEARCH RESULTS (when query is active)                        */}
            {/* ============================================================ */}
            <AnimatePresence mode="wait">
                {hasQuery && (
                    <motion.section
                        key="search-results"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8"
                    >
                        {/* Courses results */}
                        <div className="mb-10">
                            <div className="flex items-center justify-between gap-3 mb-5 flex-wrap">
                                <div className="flex items-center gap-2">
                                    <div className="w-9 h-9 rounded-xl bg-[#F3EEFF] flex items-center justify-center">
                                        <BookOpen className="w-5 h-5 text-[#7C3AED]" />
                                    </div>
                                    <h2 className="text-lg sm:text-xl font-bold text-[#20213A]">
                                        Courses
                                    </h2>
                                    <span className="text-sm font-semibold text-[#20213A]/50">
                                        ({filteredCourses.length})
                                    </span>
                                </div>
                            </div>

                            {filteredCourses.length > 0 ? (
                                <motion.div
                                    variants={staggerContainer}
                                    initial="hidden"
                                    animate="visible"
                                    className="grid grid-cols-1 lg:grid-cols-2 gap-3"
                                >
                                    {filteredCourses.map((course, i) => (
                                        <CourseResultCard
                                            key={course.id}
                                            course={course}
                                            category={categoryById.get(
                                                course.categoryId
                                            )}
                                            index={i}
                                        />
                                    ))}
                                </motion.div>
                            ) : (
                                <p className="text-sm text-[#20213A]/50 py-6">
                                    No courses match "{query}".
                                </p>
                            )}
                        </div>

                        {/* Categories results */}
                        <div>
                            <div className="flex items-center gap-2 mb-5">
                                <div className="w-9 h-9 rounded-xl bg-[#F3EEFF] flex items-center justify-center">
                                    <Layers className="w-5 h-5 text-[#7C3AED]" />
                                </div>
                                <h2 className="text-lg sm:text-xl font-bold text-[#20213A]">
                                    Learning Paths
                                </h2>
                                <span className="text-sm font-semibold text-[#20213A]/50">
                                    ({filteredCategories.length})
                                </span>
                            </div>

                            {filteredCategories.length > 0 ? (
                                <motion.div
                                    variants={staggerContainer}
                                    initial="hidden"
                                    animate="visible"
                                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
                                >
                                    {filteredCategories.map((category, i) => (
                                        <CategoryCard
                                            key={category.id}
                                            category={category}
                                            index={i}
                                        />
                                    ))}
                                </motion.div>
                            ) : (
                                <p className="text-sm text-[#20213A]/50 py-6">
                                    No learning paths match "{query}".
                                </p>
                            )}
                        </div>

                        {/* If literally nothing matched */}
                        {filteredCourses.length === 0 &&
                            filteredCategories.length === 0 && (
                                <EmptySearch
                                    query={query}
                                    onClear={() => setQuery("")}
                                />
                            )}
                    </motion.section>
                )}
            </AnimatePresence>

            {/* ============================================================ */}
            {/*  ALL CATEGORIES (default view)                                */}
            {/* ============================================================ */}
            {!hasQuery && (
                <>
                    <section
                        id="categories"
                        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16"
                    >
                        <div className="text-center mb-10 sm:mb-12">
                            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#7C3AED]/8 border border-[#7C3AED]/15 mb-4">
                                <Compass className="w-3.5 h-3.5 text-[#7C3AED]" />
                                <span className="text-[11px] font-bold text-[#7C3AED] uppercase tracking-wider">
                                    Learning Paths
                                </span>
                            </div>
                            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
                                Explore {stats.totalCategories} learning paths
                            </h2>
                            <p className="text-[#20213A]/55 max-w-2xl mx-auto text-sm sm:text-base">
                                Pick a path to see every course inside it. Each
                                path groups related skills so you can progress
                                from fundamentals to advanced topics.
                            </p>
                        </div>

                        <motion.div
                            variants={staggerContainer}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, margin: "-80px" }}
                            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
                        >
                            {learningCategories.map((category, i) => (
                                <CategoryCard
                                    key={category.id}
                                    category={category}
                                    index={i}
                                />
                            ))}
                        </motion.div>
                    </section>

                    {/* ============================================================ */}
                    {/*  HOW IT WORKS                                                 */}
                    {/* ============================================================ */}
                    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
                        <div className="rounded-3xl bg-gradient-to-br from-[#F3EEFF] via-white to-[#EDE9FE] border border-[#7C3AED]/10 p-8 sm:p-12">
                            <div className="text-center mb-10">
                                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/80 border border-[#7C3AED]/15 mb-4">
                                    <TrendingUp className="w-3.5 h-3.5 text-[#7C3AED]" />
                                    <span className="text-[11px] font-bold text-[#7C3AED] uppercase tracking-wider">
                                        How it works
                                    </span>
                                </div>
                                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                                    Your learning journey in three steps
                                </h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {[
                                    {
                                        icon: Compass,
                                        title: "1. Choose a path",
                                        body: "Pick a learning path that matches your goal — web development, data science, cybersecurity, and more.",
                                    },
                                    {
                                        icon: BookOpen,
                                        title: "2. Learn step by step",
                                        body: "Work through focused lessons with clear explanations, code examples, and hands-on practice tasks.",
                                    },
                                    {
                                        icon: Trophy,
                                        title: "3. Prove your skills",
                                        body: "Pass quizzes, complete lessons, and earn certificates you can share with your network.",
                                    },
                                ].map((step, i) => {
                                    const Icon = step.icon;
                                    return (
                                        <motion.div
                                            key={step.title}
                                            initial={{ opacity: 0, y: 20 }}
                                            whileInView={{ opacity: 1, y: 0 }}
                                            viewport={{ once: true }}
                                            transition={{
                                                duration: 0.5,
                                                delay: i * 0.1,
                                            }}
                                            className="bg-white/80 backdrop-blur-sm rounded-2xl border border-[#7C3AED]/10 p-6 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.12)]"
                                        >
                                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#A78BFA] flex items-center justify-center mb-4 shadow-lg shadow-[#7C3AED]/25">
                                                <Icon
                                                    className="w-6 h-6 text-white"
                                                    strokeWidth={2.2}
                                                />
                                            </div>
                                            <h3 className="text-lg font-bold text-[#20213A] mb-2">
                                                {step.title}
                                            </h3>
                                            <p className="text-sm text-[#20213A]/60 leading-relaxed">
                                                {step.body}
                                            </p>
                                        </motion.div>
                                    );
                                })}
                            </div>
                        </div>
                    </section>
                </>
            )}

            {/* ============================================================ */}
            {/*  CTA                                                          */}
            {/* ============================================================ */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#7C3AED] via-[#8B5CF6] to-[#A78BFA] p-8 sm:p-12 text-center shadow-xl shadow-purple-300/40"
                >
                    <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-white/10 blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-24 -left-20 w-72 h-72 rounded-full bg-white/5 blur-3xl pointer-events-none" />

                    <div className="relative">
                        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-3">
                            Ready to start learning?
                        </h2>
                        <p className="text-white/85 text-sm sm:text-base max-w-2xl mx-auto mb-7">
                            Pick a learning path above and start your journey
                            today — no sign-up required to explore.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                            <button
                                type="button"
                                onClick={() => {
                                    window.scrollTo({
                                        top: 0,
                                        behavior: "smooth",
                                    });
                                    setTimeout(
                                        () => searchInputRef.current?.focus(),
                                        400
                                    );
                                }}
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-white text-[#7C3AED] text-sm font-bold shadow-lg shadow-black/10 hover:shadow-black/25 hover:-translate-y-0.5 transition-all"
                            >
                                <Search className="w-4 h-4" />
                                Find a course
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    document
                                        .getElementById("categories")
                                        ?.scrollIntoView({
                                            behavior: "smooth",
                                            block: "start",
                                        });
                                }}
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-white/15 backdrop-blur-sm text-white text-sm font-semibold border border-white/25 hover:bg-white/25 transition-colors"
                            >
                                <Compass className="w-4 h-4" />
                                Browse paths
                            </button>
                        </div>
                    </div>
                </motion.div>
            </section>
        </div>
    );
}