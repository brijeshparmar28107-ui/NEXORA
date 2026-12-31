import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    ArrowLeft,
    ArrowRight,
    BookOpen,
    Search,
    X,
    Layers,
    Clock,
    Star,
    ChevronRight,
    Sparkles,
    Compass,
    Filter,
    GraduationCap,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  ANIMATION VARIANTS                                                 */
/* ------------------------------------------------------------------ */

const fadeUp = {
    hidden: { opacity: 0, y: 20 },
    visible: (i = 0) => ({
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.5,
            delay: i * 0.05,
            ease: [0.22, 1, 0.36, 1],
        },
    }),
};

const staggerContainer = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.05 } },
};

/* ------------------------------------------------------------------ */
/*  LEVEL HELPERS                                                      */
/* ------------------------------------------------------------------ */

const LEVEL_ORDER = ["Beginner", "Intermediate", "Advanced"];

const LEVEL_STYLES = {
    Beginner: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Intermediate: "bg-amber-50 text-amber-700 border-amber-200",
    Advanced: "bg-rose-50 text-rose-700 border-rose-200",
};

function levelClass(level) {
    return LEVEL_STYLES[level] || LEVEL_STYLES.Beginner;
}

/* ------------------------------------------------------------------ */
/*  COURSE CARD                                                        */
/* ------------------------------------------------------------------ */

function CourseCard({ course, index }) {
    const Icon = course.icon || BookOpen;
    const level = course.level || "Beginner";
    const levelBadge = levelClass(level);

    return (
        <motion.div variants={fadeUp} custom={index} className="h-full">
            <Link
                to={`/course/${course.slug}`}
                className="group flex flex-col h-full rounded-2xl bg-white border border-[#7C3AED]/10 p-6 hover:border-[#7C3AED]/30 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.10)] hover:shadow-[0_18px_48px_-12px_rgba(124,58,237,0.28)] transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]/40"
            >
                {/* Top row: icon + level */}
                <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#F3EEFF] to-white border border-[#7C3AED]/12 flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 shrink-0">
                        <Icon
                            className="w-6 h-6 text-[#7C3AED]"
                            strokeWidth={2.2}
                        />
                    </div>
                    <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${levelBadge}`}
                    >
                        {level}
                    </span>
                </div>

                {/* Title */}
                <h3 className="text-lg font-bold text-[#20213A] mb-1.5 group-hover:text-[#7C3AED] transition-colors">
                    {course.title}
                </h3>

                {/* Short description */}
                <p className="text-sm text-[#20213A]/55 leading-relaxed mb-4 line-clamp-2 flex-1">
                    {course.shortDescription ||
                        course.description ||
                        "Course description coming soon."}
                </p>

                {/* Meta row */}
                <div className="flex items-center gap-3 text-xs text-[#20213A]/50 mb-4 flex-wrap">
                    {course.duration && (
                        <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {course.duration}
                        </span>
                    )}
                    {typeof course.totalLessons === "number" && (
                        <span className="inline-flex items-center gap-1">
                            <BookOpen className="w-3.5 h-3.5" />
                            {course.totalLessons}{" "}
                            {course.totalLessons === 1
                                ? "lesson"
                                : "lessons"}
                        </span>
                    )}
                    {typeof course.totalChapters === "number" && (
                        <span className="inline-flex items-center gap-1">
                            <Layers className="w-3.5 h-3.5" />
                            {course.totalChapters}{" "}
                            {course.totalChapters === 1
                                ? "chapter"
                                : "chapters"}
                        </span>
                    )}
                </div>

                {/* CTA */}
                <div className="flex items-center justify-between pt-4 border-t border-[#7C3AED]/8">
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#7C3AED]">
                        View course
                        <ChevronRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </span>
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#F3EEFF] text-[#7C3AED] group-hover:bg-[#7C3AED] group-hover:text-white transition-colors">
                        <ArrowRight className="w-4 h-4" />
                    </span>
                </div>
            </Link>
        </motion.div>
    );
}

/* ------------------------------------------------------------------ */
/*  EMPTY STATE                                                        */
/* ------------------------------------------------------------------ */

function EmptyState({ categoryTitle, hasFilters, onClearFilters }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl bg-white border border-[#7C3AED]/10 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.12)] p-10 sm:p-16 text-center"
        >
            <div className="w-20 h-20 rounded-2xl bg-[#F3EEFF] flex items-center justify-center mx-auto mb-5">
                {hasFilters ? (
                    <Filter className="w-9 h-9 text-[#7C3AED]" />
                ) : (
                    <BookOpen className="w-9 h-9 text-[#7C3AED]" />
                )}
            </div>

            <h3 className="text-xl font-bold text-[#20213A] mb-2">
                {hasFilters
                    ? "No courses match your filters"
                    : "Courses coming soon"}
            </h3>

            <p className="text-sm text-[#20213A]/55 max-w-md mx-auto mb-6">
                {hasFilters
                    ? "Try a different search term, or clear the filters to see every course in this learning path."
                    : `We're preparing courses for ${categoryTitle || "this learning path"}. Check back soon — new content is added regularly.`}
            </p>

            {hasFilters && (
                <button
                    type="button"
                    onClick={onClearFilters}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F3EEFF] text-[#7C3AED] text-sm font-semibold hover:bg-[#7C3AED]/12 transition-colors"
                >
                    <X className="w-4 h-4" />
                    Clear filters
                </button>
            )}
        </motion.div>
    );
}

/* ------------------------------------------------------------------ */
/*  MAIN COMPONENT                                                     */
/* ------------------------------------------------------------------ */

export default function CategoryPage({ category, courses = [] }) {
    const [query, setQuery] = useState("");
    const [activeLevel, setActiveLevel] = useState("all");

    /* Safety: if category is missing, render a graceful fallback */
    if (!category) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-white via-[#FAF8FF] to-white text-[#20213A] flex items-center justify-center px-4 py-16">
                <div className="text-center max-w-md">
                    <div className="w-20 h-20 rounded-2xl bg-[#F3EEFF] flex items-center justify-center mx-auto mb-5">
                        <Compass className="w-9 h-9 text-[#7C3AED]" />
                    </div>
                    <h1 className="text-2xl font-bold mb-2">
                        Learning path not found
                    </h1>
                    <p className="text-sm text-[#20213A]/55 mb-6">
                        The learning path you're looking for isn't available.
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

    const Icon = category.icon || BookOpen;
    const totalCourses = courses.length;

    /* Levels available in this category (unique, ordered) */
    const availableLevels = useMemo(() => {
        const set = new Set();
        courses.forEach((c) => {
            if (c.level) set.add(c.level);
        });
        return LEVEL_ORDER.filter((l) => set.has(l));
    }, [courses]);

    /* Normalize query */
    const normalizedQuery = query.trim().toLowerCase();
    const hasQuery = normalizedQuery.length > 0;

    /* Filter courses by query + level */
    const filteredCourses = useMemo(() => {
        return courses.filter((course) => {
            if (activeLevel !== "all" && course.level !== activeLevel) {
                return false;
            }
            if (!hasQuery) return true;
            const haystack = [
                course.title,
                course.slug,
                course.shortDescription,
                course.description,
                course.level,
                ...(course.features || []),
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();
            return haystack.includes(normalizedQuery);
        });
    }, [courses, normalizedQuery, hasQuery, activeLevel]);

    const hasFilters = hasQuery || activeLevel !== "all";

    const clearFilters = () => {
        setQuery("");
        setActiveLevel("all");
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-white via-[#FAF8FF] to-white text-[#20213A]">
            {/* ============================================================ */}
            {/*  HERO                                                         */}
            {/* ============================================================ */}
            <section className="relative overflow-hidden bg-gradient-to-br from-[#7C3AED] via-[#8B5CF6] to-[#A78BFA] text-white">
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

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
                    {/* Back link */}
                    <Link
                        to="/learning"
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white text-sm font-semibold transition-colors border border-white/20 mb-6"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Learning Hub
                    </Link>

                    {/* Breadcrumb */}
                    <nav
                        aria-label="Breadcrumb"
                        className="flex items-center gap-2 text-sm text-white/75 mb-4 flex-wrap"
                    >
                        <Link
                            to="/learning"
                            className="hover:text-white transition-colors"
                        >
                            Learning Hub
                        </Link>
                        <ChevronRight className="w-4 h-4" />
                        <span className="font-semibold text-white">
                            {category.title}
                        </span>
                    </nav>

                    {/* Title block */}
                    <div className="flex items-start gap-5 flex-wrap">
                        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/25 flex items-center justify-center shrink-0 shadow-lg shadow-black/10">
                            <Icon
                                className="w-8 h-8 sm:w-10 sm:h-10 text-white"
                                strokeWidth={2.2}
                            />
                        </div>

                        <div className="min-w-0 flex-1">
                            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-2">
                                {category.title}
                            </h1>
                            <p className="text-white/85 text-base sm:text-lg max-w-2xl leading-relaxed">
                                {category.description}
                            </p>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="mt-6 flex flex-wrap gap-3">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/20 backdrop-blur-sm text-sm font-semibold">
                            <BookOpen className="w-4 h-4" />
                            {totalCourses}{" "}
                            {totalCourses === 1 ? "course" : "courses"}
                        </span>
                        {availableLevels.length > 0 && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/20 backdrop-blur-sm text-sm font-semibold">
                                <GraduationCap className="w-4 h-4" />
                                {availableLevels.join(" · ")}
                            </span>
                        )}
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/20 backdrop-blur-sm text-sm font-semibold">
                            <Sparkles className="w-4 h-4" />
                            Free · Self-paced
                        </span>
                    </div>
                </div>
            </section>

            {/* ============================================================ */}
            {/*  SEARCH + FILTER                                              */}
            {/* ============================================================ */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 lg:pt-10">
                <div className="flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-4">
                    {/* Search bar */}
                    <div className="relative group flex-1">
                        <div className="absolute -inset-1 bg-gradient-to-r from-[#7C3AED]/20 via-[#A78BFA]/20 to-[#C4B5FD]/20 rounded-2xl blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-500" />
                        <div className="relative flex items-center bg-white rounded-2xl shadow-[0_8px_30px_-12px_rgba(124,58,237,0.2)] border border-[#7C3AED]/12 px-4 sm:px-5 py-3">
                            <Search className="w-5 h-5 text-[#7C3AED] shrink-0" />
                            <input
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder={`Search courses in ${category.title}...`}
                                className="flex-1 bg-transparent px-3 text-sm sm:text-base text-[#20213A] placeholder:text-[#20213A]/40 outline-none"
                                aria-label="Search courses in this category"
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

                    {/* Level filter */}
                    {availableLevels.length > 0 && (
                        <div
                            className="flex items-center gap-1.5 flex-wrap"
                            role="group"
                            aria-label="Filter by level"
                        >
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#20213A]/50 uppercase tracking-wider px-1 mr-1">
                                <Filter className="w-3.5 h-3.5" />
                                Level
                            </span>
                            <LevelButton
                                active={activeLevel === "all"}
                                onClick={() => setActiveLevel("all")}
                            >
                                All
                            </LevelButton>
                            {availableLevels.map((level) => (
                                <LevelButton
                                    key={level}
                                    active={activeLevel === level}
                                    onClick={() => setActiveLevel(level)}
                                >
                                    {level}
                                </LevelButton>
                            ))}
                        </div>
                    )}
                </div>

                {/* Result count line */}
                <div className="mt-5 flex items-center justify-between gap-3 flex-wrap">
                    <p className="text-sm text-[#20213A]/55">
                        {hasFilters ? (
                            <>
                                Showing{" "}
                                <span className="font-bold text-[#20213A]">
                                    {filteredCourses.length}
                                </span>{" "}
                                of{" "}
                                <span className="font-bold text-[#20213A]">
                                    {totalCourses}
                                </span>{" "}
                                {totalCourses === 1 ? "course" : "courses"}
                            </>
                        ) : (
                            <>
                                <span className="font-bold text-[#20213A]">
                                    {totalCourses}
                                </span>{" "}
                                {totalCourses === 1 ? "course" : "courses"} in
                                this learning path
                            </>
                        )}
                    </p>

                    {hasFilters && (
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F3EEFF] hover:bg-[#7C3AED]/12 text-[#7C3AED] text-xs font-semibold transition-colors"
                        >
                            <X className="w-3.5 h-3.5" />
                            Clear filters
                        </button>
                    )}
                </div>
            </section>

            {/* ============================================================ */}
            {/*  COURSE GRID                                                  */}
            {/* ============================================================ */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
                <AnimatePresence mode="wait">
                    {filteredCourses.length > 0 ? (
                        <motion.div
                            key={`${activeLevel}-${normalizedQuery}`}
                            variants={staggerContainer}
                            initial="hidden"
                            animate="visible"
                            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
                        >
                            {filteredCourses.map((course, i) => (
                                <CourseCard
                                    key={course.id || course.slug}
                                    course={course}
                                    index={i}
                                />
                            ))}
                        </motion.div>
                    ) : (
                        <motion.div
                            key="empty"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                        >
                            <EmptyState
                                categoryTitle={category.title}
                                hasFilters={hasFilters}
                                onClearFilters={clearFilters}
                            />
                        </motion.div>
                    )}
                </AnimatePresence>
            </section>

            {/* ============================================================ */}
            {/*  FOOTER CTA                                                   */}
            {/* ============================================================ */}
            {filteredCourses.length > 0 && (
                <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
                    <div className="rounded-3xl bg-gradient-to-br from-[#F3EEFF] via-white to-[#EDE9FE] border border-[#7C3AED]/10 p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                        <div className="flex items-start gap-4">
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#7C3AED] to-[#A78BFA] flex items-center justify-center shadow-lg shadow-[#7C3AED]/30 shrink-0">
                                <Sparkles
                                    className="w-7 h-7 text-white"
                                    strokeWidth={2.2}
                                />
                            </div>
                            <div>
                                <p className="text-xs font-bold uppercase tracking-wider text-[#7C3AED] mb-1">
                                    Keep exploring
                                </p>
                                <h2 className="text-xl sm:text-2xl font-bold text-[#20213A] mb-1">
                                    Want to explore more learning paths?
                                </h2>
                                <p className="text-sm text-[#20213A]/55">
                                    Browse all 13 paths in the NEXORA Learning
                                    Hub.
                                </p>
                            </div>
                        </div>
                        <Link
                            to="/learning"
                            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] text-white text-sm font-bold shadow-lg shadow-[#7C3AED]/30 hover:shadow-[#7C3AED]/50 hover:-translate-y-0.5 transition-all shrink-0"
                        >
                            <Compass className="w-4 h-4" />
                            All Learning Paths
                        </Link>
                    </div>
                </section>
            )}
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  LEVEL FILTER BUTTON                                                */
/* ------------------------------------------------------------------ */

function LevelButton({ active, onClick, children }) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={active}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all border ${active
                    ? "bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] text-white border-transparent shadow-lg shadow-[#7C3AED]/25"
                    : "bg-white text-[#20213A]/65 border-[#7C3AED]/12 hover:border-[#7C3AED]/30 hover:text-[#7C3AED]"
                }`}
        >
            {children}
        </button>
    );
}