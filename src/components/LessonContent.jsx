import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    BookOpen,
    Lightbulb,
    Terminal,
    Copy,
    Check,
    Play,
    Trophy,
    Info,
    Clock,
    AlertCircle,
    CircleDot,
    Code2,
    FileCode,
    ChevronRight,
} from "lucide-react";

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

const staggerContainer = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.06 } },
};

/* ------------------------------------------------------------------ */
/*  HELPERS                                                            */
/* ------------------------------------------------------------------ */

/**
 * Detect a programming language from a file name or course title.
 * Used only to render a hint label — never to alter the code itself.
 */
function detectLanguage(fileName, courseName) {
    const name = (fileName || "").toLowerCase();
    const course = (courseName || "").toLowerCase();

    if (name.endsWith(".html") || course === "html") return "html";
    if (name.endsWith(".css") || course === "css") return "css";
    if (name.endsWith(".js") || name.endsWith(".jsx") || course === "javascript" || course === "react") return "javascript";
    if (name.endsWith(".ts") || name.endsWith(".tsx") || course === "typescript") return "typescript";
    if (name.endsWith(".py") || course === "python") return "python";
    if (name.endsWith(".java") || course === "java") return "java";
    if (name.endsWith(".cpp") || name.endsWith(".cc") || course === "c++") return "cpp";
    if (name.endsWith(".c")) return "c";
    if (name.endsWith(".php") || course === "php" || course === "laravel") return "php";
    if (name.endsWith(".sql") || course === "sql") return "sql";
    if (name.endsWith(".json")) return "json";
    if (name.endsWith(".sh")) return "bash";
    if (name.endsWith(".go") || course === "go") return "go";
    if (name.endsWith(".rs") || course === "rust") return "rust";
    if (name.endsWith(".kt") || course === "kotlin") return "kotlin";
    if (name.endsWith(".dart") || course === "dart" || course === "flutter") return "dart";
    if (name.endsWith(".md")) return "markdown";
    if (name.endsWith("dockerfile") || course === "docker") return "dockerfile";
    return "";
}

/**
 * Format a code string — preserves leading/trailing whitespace.
 * Splits into lines so we can render line numbers.
 */
function splitLines(code) {
    if (!code) return [];
    return String(code).replace(/\r\n/g, "\n").split("\n");
}

/**
 * Pick the code example from either field name used in your data.
 */
function getCodeExample(lesson) {
    if (!lesson) return "";
    return lesson.codeExample || lesson.example || "";
}

/* ------------------------------------------------------------------ */
/*  CODE BLOCK — with line numbers, language label, copy button        */
/* ------------------------------------------------------------------ */

function CodeBlock({ code, fileName, language }) {
    const [copied, setCopied] = useState(false);
    const [copyError, setCopyError] = useState(false);
    const lines = useMemo(() => splitLines(code), [code]);

    const handleCopy = async () => {
        setCopyError(false);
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
            console.error("Copy failed:", err);
            setCopyError(true);
            setTimeout(() => setCopyError(false), 2000);
        }
    };

    return (
        <div className="relative rounded-2xl bg-gradient-to-br from-[#1a1730] to-[#141225] overflow-hidden border border-white/10 shadow-xl shadow-purple-900/20">
            {/* Top bar */}
            <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[#0f0d1e]/80 border-b border-white/10">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="flex items-center gap-1.5 shrink-0">
                        <div className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]" />
                        <div className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]" />
                        <div className="w-2.5 h-2.5 rounded-full bg-[#28C840]" />
                    </div>
                    <div className="flex items-center gap-2 min-w-0">
                        <FileCode className="w-3.5 h-3.5 text-white/45 shrink-0" />
                        <span className="text-xs font-mono text-white/60 truncate">
                            {fileName || language || "example"}
                        </span>
                        {language && !fileName && (
                            <span className="px-1.5 py-0.5 rounded-md bg-white/10 text-white/70 text-[10px] font-bold uppercase tracking-wider shrink-0">
                                {language}
                            </span>
                        )}
                    </div>
                </div>

                <button
                    type="button"
                    onClick={handleCopy}
                    aria-label={copied ? "Code copied" : "Copy code"}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 ${copied
                            ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30"
                            : copyError
                                ? "bg-red-500 text-white"
                                : "bg-white/10 text-white/80 hover:bg-white/20 hover:text-white"
                        }`}
                >
                    {copied ? (
                        <>
                            <Check className="w-3.5 h-3.5" /> Copied
                        </>
                    ) : copyError ? (
                        <>
                            <AlertCircle className="w-3.5 h-3.5" /> Failed
                        </>
                    ) : (
                        <>
                            <Copy className="w-3.5 h-3.5" /> Copy Code
                        </>
                    )}
                </button>
            </div>

            {/* Code with line numbers */}
            <div className="overflow-x-auto">
                <pre className="p-4 text-sm text-[#E2E8F0] font-mono leading-relaxed">
                    <code>
                        {lines.length === 0 ? (
                            <span className="text-white/40 italic">No code available</span>
                        ) : (
                            lines.map((line, i) => (
                                <div key={i} className="flex">
                                    <span
                                        className="select-none text-white/25 text-right pr-4 min-w-[2.5rem] shrink-0"
                                        aria-hidden="true"
                                    >
                                        {i + 1}
                                    </span>
                                    <span className="flex-1 whitespace-pre">
                                        {line || " "}
                                    </span>
                                </div>
                            ))
                        )}
                    </code>
                </pre>
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  MAIN COMPONENT                                                     */
/* ------------------------------------------------------------------ */

export default function LessonContent({ lesson, course }) {
    /* ---------- Missing lesson — friendly fallback ---------- */
    if (!lesson) {
        return (
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border border-[#7C3AED]/10 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.12)] p-10 sm:p-16 text-center"
            >
                <div className="w-20 h-20 rounded-2xl bg-[#F3EEFF] flex items-center justify-center mx-auto mb-5">
                    <BookOpen className="w-9 h-9 text-[#7C3AED]" />
                </div>
                <h2 className="text-xl font-bold text-[#20213A] mb-2">
                    Lesson content coming soon
                </h2>
                <p className="text-sm text-[#20213A]/55 max-w-md mx-auto">
                    Detailed content for this lesson is being prepared. Check back soon —
                    new material is added regularly.
                </p>
            </motion.div>
        );
    }

    /* ---------- Normalize lesson fields safely ---------- */
    const title = lesson.title || "Untitled Lesson";
    const duration = lesson.duration || "";
    const content = lesson.content || "";
    const keyPoints = Array.isArray(lesson.keyPoints) ? lesson.keyPoints : [];
    const codeExample = getCodeExample(lesson);
    const expectedOutput = lesson.expectedOutput || "";
    const practiceTask = lesson.practiceTask || "";
    const notes = Array.isArray(lesson.notes) ? lesson.notes : [];

    /* Language detection for code hint */
    const language = detectLanguage(
        lesson.fileName,
        course?.title || course?.name
    );

    /* ---------- Empty state if lesson has no content at all ---------- */
    const hasAnyContent =
        content ||
        keyPoints.length > 0 ||
        codeExample ||
        expectedOutput ||
        practiceTask ||
        notes.length > 0;

    if (!hasAnyContent) {
        return (
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border border-[#7C3AED]/10 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.12)] p-10 sm:p-16 text-center"
            >
                <div className="w-20 h-20 rounded-2xl bg-[#F3EEFF] flex items-center justify-center mx-auto mb-5">
                    <BookOpen className="w-9 h-9 text-[#7C3AED]" />
                </div>
                <h2 className="text-xl font-bold text-[#20213A] mb-2">
                    {title}
                </h2>
                <p className="text-sm text-[#20213A]/55 max-w-md mx-auto">
                    The detailed content for this lesson is coming soon. Check back later.
                </p>
            </motion.div>
        );
    }

    return (
        <motion.article
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="space-y-6"
        >
            {/* ================================================================
          LESSON HEADER — title + duration
          ================================================================ */}
            <motion.header
                variants={fadeUp}
                custom={0}
                className="bg-white rounded-2xl border border-[#7C3AED]/10 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.12)] p-5 sm:p-7"
            >
                <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="min-w-0 flex-1">
                        {/* Course breadcrumb */}
                        {course?.title && (
                            <p className="text-xs font-bold text-[#7C3AED] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                <BookOpen className="w-3.5 h-3.5" />
                                {course.title}
                                <ChevronRight className="w-3 h-3 text-[#7C3AED]/50" />
                                <span className="text-[#20213A]/50">Lesson</span>
                            </p>
                        )}

                        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#20213A] leading-tight">
                            {title}
                        </h1>

                        {duration && (
                            <p className="text-sm text-[#20213A]/55 mt-3 inline-flex items-center gap-1.5">
                                <Clock className="w-4 h-4" />
                                {duration}
                            </p>
                        )}
                    </div>
                </div>
            </motion.header>

            {/* ================================================================
          LESSON CONTENT — main reading section
          ================================================================ */}
            {content && (
                <motion.section
                    variants={fadeUp}
                    custom={1}
                    className="bg-white rounded-2xl border border-[#7C3AED]/10 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.12)] p-5 sm:p-8"
                >
                    <div className="flex items-center gap-3 mb-5">
                        <div className="w-10 h-10 rounded-xl bg-[#F3EEFF] flex items-center justify-center shrink-0">
                            <Info className="w-5 h-5 text-[#7C3AED]" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-[#20213A]">
                                Lesson Content
                            </h2>
                            <p className="text-xs text-[#20213A]/50 mt-0.5">
                                Understand the concept step by step
                            </p>
                        </div>
                    </div>

                    <div className="text-[#20213A]/85 leading-relaxed text-base space-y-4 whitespace-pre-line">
                        {content}
                    </div>
                </motion.section>
            )}

            {/* ================================================================
          KEY POINTS — highlighted section
          ================================================================ */}
            {keyPoints.length > 0 && (
                <motion.section
                    variants={fadeUp}
                    custom={2}
                    className="rounded-2xl bg-gradient-to-br from-[#F3EEFF] via-white to-[#F3EEFF]/60 border border-[#7C3AED]/20 p-5 sm:p-8 relative overflow-hidden"
                >
                    <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-[#7C3AED]/10 blur-3xl pointer-events-none" />

                    <div className="relative">
                        <div className="flex items-center gap-3 mb-5">
                            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center border border-[#7C3AED]/15 shadow-sm shrink-0">
                                <Lightbulb className="w-5 h-5 text-[#7C3AED]" />
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-[#20213A]">
                                    Key Learning Points
                                </h2>
                                <p className="text-xs text-[#20213A]/50 mt-0.5">
                                    The essentials you should remember
                                </p>
                            </div>
                        </div>

                        <ul className="space-y-3">
                            {keyPoints.map((point, i) => (
                                <motion.li
                                    key={i}
                                    initial={{ opacity: 0, x: -8 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.1 + i * 0.05, duration: 0.3 }}
                                    className="flex items-start gap-3 p-3 sm:p-4 rounded-xl bg-white/70 backdrop-blur-sm border border-[#7C3AED]/10"
                                >
                                    <span className="w-6 h-6 rounded-lg bg-[#7C3AED] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 shadow-md shadow-[#7C3AED]/30">
                                        {i + 1}
                                    </span>
                                    <span className="text-sm text-[#20213A]/85 leading-relaxed">
                                        {point}
                                    </span>
                                </motion.li>
                            ))}
                        </ul>
                    </div>
                </motion.section>
            )}

            {/* ================================================================
          CODE EXAMPLE — professional code block
          ================================================================ */}
            {codeExample && (
                <motion.section variants={fadeUp} custom={3}>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-xl bg-[#F3EEFF] flex items-center justify-center shrink-0">
                            <Terminal className="w-5 h-5 text-[#7C3AED]" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-[#20213A]">
                                Code Example
                            </h2>
                            <p className="text-xs text-[#20213A]/50 mt-0.5">
                                {language
                                    ? `${language.toUpperCase()} example — copy and try it yourself`
                                    : "Complete working code — copy and try it yourself"}
                            </p>
                        </div>
                    </div>

                    <CodeBlock
                        code={codeExample}
                        fileName={lesson.fileName}
                        language={language}
                    />
                </motion.section>
            )}

            {/* ================================================================
          EXPECTED OUTPUT
          ================================================================ */}
            {expectedOutput && (
                <motion.section
                    variants={fadeUp}
                    custom={4}
                    className="bg-white rounded-2xl border border-[#7C3AED]/10 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.12)] p-5 sm:p-8"
                >
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center border border-emerald-200 shrink-0">
                            <Play className="w-5 h-5 text-emerald-600" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-[#20213A]">
                                Expected Output
                            </h2>
                            <p className="text-xs text-[#20213A]/50 mt-0.5">
                                What you should see when the code runs
                            </p>
                        </div>
                    </div>

                    <div className="rounded-xl bg-gradient-to-br from-emerald-50/60 to-[#FAF8FF] border border-emerald-200/60 p-4 sm:p-5 relative overflow-hidden">
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-emerald-400 to-emerald-600" />
                        <p className="text-sm text-[#20213A]/85 leading-relaxed whitespace-pre-line font-mono pl-3">
                            {expectedOutput}
                        </p>
                    </div>
                </motion.section>
            )}

            {/* ================================================================
          IMPORTANT NOTES (if present in data)
          ================================================================ */}
            {notes.length > 0 && (
                <motion.section
                    variants={fadeUp}
                    custom={5}
                    className="bg-white rounded-2xl border border-[#7C3AED]/10 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.12)] p-5 sm:p-8"
                >
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center border border-amber-200 shrink-0">
                            <AlertCircle className="w-5 h-5 text-amber-600" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-[#20213A]">
                                Important Notes
                            </h2>
                            <p className="text-xs text-[#20213A]/50 mt-0.5">
                                Tips and gotchas to keep in mind
                            </p>
                        </div>
                    </div>

                    <ul className="space-y-2.5">
                        {notes.map((note, i) => (
                            <li
                                key={i}
                                className="flex items-start gap-2.5 text-sm text-[#20213A]/80 leading-relaxed"
                            >
                                <CircleDot className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                                <span>{note}</span>
                            </li>
                        ))}
                    </ul>
                </motion.section>
            )}

            {/* ================================================================
          PRACTICE TASK — attractive gradient section
          ================================================================ */}
            {practiceTask && (
                <motion.section
                    variants={fadeUp}
                    custom={6}
                    className="rounded-2xl bg-gradient-to-br from-[#7C3AED] via-[#8B5CF6] to-[#A78BFA] text-white p-6 sm:p-8 shadow-xl shadow-purple-300/40 relative overflow-hidden"
                >
                    {/* Decorative orbs */}
                    <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-20 -left-12 w-56 h-56 rounded-full bg-white/5 blur-3xl pointer-events-none" />
                    <div
                        className="absolute inset-0 opacity-10 pointer-events-none"
                        style={{
                            backgroundImage:
                                "radial-gradient(circle, white 1px, transparent 1px)",
                            backgroundSize: "24px 24px",
                        }}
                    />

                    <div className="relative">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-11 h-11 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0">
                                <Trophy className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-xs font-bold uppercase tracking-wider text-white/80 mb-0.5">
                                    Your Turn
                                </p>
                                <h2 className="text-xl sm:text-2xl font-bold">
                                    Practice Task
                                </h2>
                            </div>
                        </div>

                        <p className="text-base sm:text-lg text-white/95 leading-relaxed font-medium">
                            {practiceTask}
                        </p>

                        <div className="mt-5 flex items-start gap-2 p-3 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 max-w-2xl">
                            <Info className="w-4 h-4 shrink-0 mt-0.5 text-white/90" />
                            <p className="text-xs text-white/85 leading-relaxed">
                                Practice tasks are designed to be completed in your own code
                                editor. Mark the lesson as completed once you've tried it.
                            </p>
                        </div>
                    </div>
                </motion.section>
            )}
        </motion.article>
    );
}