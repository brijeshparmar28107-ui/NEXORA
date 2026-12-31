import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    XCircle,
    Trophy,
    RotateCcw,
    Award,
    HelpCircle,
    ChevronLeft,
    ChevronRight,
    ListChecks,
    Clock,
    AlertCircle,
    Sparkles,
    Target,
    Info,
    LogOut,
    Flag,
    BookOpen,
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

function letterFor(index) {
    return String.fromCharCode(65 + index);
}

/**
 * Score a completed quiz.
 * Returns counts + percentage + pass/fail based on the quiz's passingPercentage.
 */
function scoreQuiz(questions, answers, passingPercentage) {
    let correct = 0;
    let wrong = 0;
    let unanswered = 0;

    for (const q of questions) {
        const picked = answers[q.id];
        if (picked === undefined || picked === null) {
            unanswered++;
        } else if (picked === q.correctAnswer) {
            correct++;
        } else {
            wrong++;
        }
    }

    const total = questions.length;
    const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;
    const passed = percentage >= passingPercentage;

    return { correct, wrong, unanswered, total, percentage, passed };
}

/* ------------------------------------------------------------------ */
/*  QUESTION NAVIGATION GRID                                           */
/* ------------------------------------------------------------------ */

function QuestionNav({ questions, answers, currentIndex, onJump, submitted }) {
    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-[#20213A]/60 uppercase tracking-wider flex items-center gap-2">
                    <ListChecks className="w-3.5 h-3.5 text-[#7C3AED]" />
                    Questions
                </h3>
                <div className="flex items-center gap-3 text-[10px] font-semibold text-[#20213A]/50">
                    <span className="inline-flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        Answered
                    </span>
                    <span className="inline-flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-[#EDE9FE]" />
                        Pending
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-8 gap-2">
                {questions.map((q, i) => {
                    const answered = answers[q.id] !== undefined;
                    const isCurrent = i === currentIndex;
                    let cls =
                        "bg-white border-[#7C3AED]/15 text-[#20213A]/70 hover:border-[#7C3AED]/40 hover:bg-[#F3EEFF]";
                    if (answered) {
                        cls = "bg-emerald-100 border-emerald-300 text-emerald-700";
                    }
                    if (isCurrent) {
                        cls = "bg-gradient-to-br from-[#7C3AED] to-[#A78BFA] border-transparent text-white shadow-lg shadow-[#7C3AED]/30";
                    }
                    return (
                        <button
                            key={q.id || i}
                            type="button"
                            onClick={() => onJump(i)}
                            disabled={submitted}
                            className={`h-9 sm:h-10 rounded-lg border-2 text-xs sm:text-sm font-bold transition-all disabled:cursor-not-allowed ${cls}`}
                            aria-label={`Go to question ${i + 1}${answered ? " (answered)" : " (unanswered)"
                                }`}
                            aria-current={isCurrent ? "step" : undefined}
                        >
                            {i + 1}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  OPTION BUTTON                                                      */
/* ------------------------------------------------------------------ */

function OptionButton({
    option,
    index,
    picked,
    correctAnswer,
    submitted,
    onSelect,
    disabled,
}) {
    const isPicked = picked === index;
    const isCorrect = index === correctAnswer;

    let cls =
        "bg-white border-[#7C3AED]/15 hover:border-[#7C3AED]/40 hover:bg-[#F3EEFF]/60";
    let iconEl = null;
    let letterCls =
        "bg-[#F3EEFF] text-[#7C3AED] border-[#7C3AED]/20";

    if (submitted) {
        if (isCorrect) {
            cls = "bg-emerald-50 border-emerald-300";
            iconEl = <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />;
            letterCls = "bg-emerald-500 text-white border-emerald-500";
        } else if (isPicked && !isCorrect) {
            cls = "bg-red-50 border-red-300";
            iconEl = <XCircle className="w-5 h-5 text-red-600 shrink-0" />;
            letterCls = "bg-red-500 text-white border-red-500";
        } else {
            cls = "bg-white border-[#7C3AED]/10 opacity-70";
        }
    } else if (isPicked) {
        cls = "bg-[#F3EEFF] border-[#7C3AED] ring-2 ring-[#7C3AED]/20";
        letterCls = "bg-[#7C3AED] text-white border-[#7C3AED]";
    }

    return (
        <button
            type="button"
            onClick={() => onSelect(index)}
            disabled={disabled || submitted}
            className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl border-2 text-left text-sm sm:text-base font-medium transition-all ${cls} disabled:cursor-default`}
            aria-pressed={isPicked}
        >
            <span
                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg border-2 flex items-center justify-center text-xs sm:text-sm font-bold shrink-0 transition-colors ${letterCls}`}
            >
                {letterFor(index)}
            </span>
            <span className="flex-1 text-[#20213A] leading-snug">{option}</span>
            {iconEl}
        </button>
    );
}

/* ------------------------------------------------------------------ */
/*  RESULT SCREEN                                                      */
/* ------------------------------------------------------------------ */

function ResultScreen({ quiz, questions, answers, result, onRetake, onExit }) {
    const { correct, wrong, unanswered, total, percentage, passed } = result;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
        >
            {/* Result summary hero */}
            <div
                className={`relative overflow-hidden rounded-3xl p-6 sm:p-10 text-center shadow-xl ${passed
                        ? "bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-600 shadow-emerald-300/40"
                        : "bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 shadow-amber-300/40"
                    } text-white`}
            >
                <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 blur-3xl pointer-events-none" />
                <div className="absolute -bottom-20 -left-12 w-56 h-56 rounded-full bg-white/5 blur-3xl pointer-events-none" />

                <div className="relative">
                    <motion.div
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{
                            type: "spring",
                            stiffness: 200,
                            damping: 18,
                            delay: 0.1,
                        }}
                        className="w-24 h-24 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center mx-auto mb-4 shadow-lg"
                    >
                        {passed ? (
                            <Trophy className="w-12 h-12" />
                        ) : (
                            <Target className="w-12 h-12" />
                        )}
                    </motion.div>

                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/80 mb-2">
                        {passed ? "Quiz Passed" : "Not Yet Passed"}
                    </p>
                    <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-2">
                        {passed ? "Great work!" : "Keep practising"}
                    </h2>
                    <p className="text-base sm:text-lg text-white/90 max-w-xl mx-auto mb-5">
                        {passed
                            ? `You scored above the ${quiz.passingPercentage}% pass mark. Your progress is saved.`
                            : `You need ${quiz.passingPercentage}% to pass. Review the explanations below and try again — you've got this!`}
                    </p>

                    {/* Percentage ring */}
                    <div className="inline-flex items-center justify-center relative mb-6">
                        <svg width="140" height="140" className="-rotate-90">
                            <circle
                                cx="70"
                                cy="70"
                                r="60"
                                stroke="rgba(255,255,255,0.2)"
                                strokeWidth="10"
                                fill="none"
                            />
                            <motion.circle
                                cx="70"
                                cy="70"
                                r="60"
                                stroke="white"
                                strokeWidth="10"
                                fill="none"
                                strokeLinecap="round"
                                strokeDasharray={2 * Math.PI * 60}
                                initial={{ strokeDashoffset: 2 * Math.PI * 60 }}
                                animate={{
                                    strokeDashoffset:
                                        2 * Math.PI * 60 * (1 - percentage / 100),
                                }}
                                transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                            />
                        </svg>
                        <span className="absolute inset-0 flex items-center justify-center text-3xl sm:text-4xl font-extrabold">
                            {percentage}%
                        </span>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
                        <div className="rounded-2xl bg-white/15 backdrop-blur-sm border border-white/20 p-3 sm:p-4">
                            <div className="flex items-center justify-center gap-1.5 mb-1">
                                <CheckCircle2 className="w-4 h-4" />
                                <span className="text-[10px] font-bold uppercase tracking-wider text-white/80">
                                    Correct
                                </span>
                            </div>
                            <p className="text-2xl font-bold">{correct}</p>
                        </div>
                        <div className="rounded-2xl bg-white/15 backdrop-blur-sm border border-white/20 p-3 sm:p-4">
                            <div className="flex items-center justify-center gap-1.5 mb-1">
                                <XCircle className="w-4 h-4" />
                                <span className="text-[10px] font-bold uppercase tracking-wider text-white/80">
                                    Wrong
                                </span>
                            </div>
                            <p className="text-2xl font-bold">{wrong}</p>
                        </div>
                        <div className="rounded-2xl bg-white/15 backdrop-blur-sm border border-white/20 p-3 sm:p-4">
                            <div className="flex items-center justify-center gap-1.5 mb-1">
                                <HelpCircle className="w-4 h-4" />
                                <span className="text-[10px] font-bold uppercase tracking-wider text-white/80">
                                    Total
                                </span>
                            </div>
                            <p className="text-2xl font-bold">{total}</p>
                        </div>
                    </div>

                    {unanswered > 0 && (
                        <div className="mt-4 inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 text-xs">
                            <AlertCircle className="w-4 h-4" />
                            {unanswered} question{unanswered === 1 ? "" : "s"} left
                            unanswered
                        </div>
                    )}
                </div>
            </div>

            {/* Review section */}
            <div className="bg-white rounded-2xl border border-[#7C3AED]/10 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.12)] p-5 sm:p-7">
                <div className="flex items-center gap-2 mb-5">
                    <div className="w-10 h-10 rounded-xl bg-[#F3EEFF] flex items-center justify-center">
                        <BookOpen className="w-5 h-5 text-[#7C3AED]" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-[#20213A]">
                            Answer Review
                        </h3>
                        <p className="text-xs text-[#20213A]/50">
                            See every question with the correct answer and an explanation
                        </p>
                    </div>
                </div>

                <div className="space-y-4">
                    {questions.map((q, qi) => {
                        const picked = answers[q.id];
                        const isCorrect = picked === q.correctAnswer;
                        const skipped = picked === undefined;

                        return (
                            <motion.div
                                key={q.id || qi}
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: qi * 0.03, duration: 0.3 }}
                                className={`rounded-2xl border-2 p-4 sm:p-5 ${skipped
                                        ? "bg-amber-50/60 border-amber-200"
                                        : isCorrect
                                            ? "bg-emerald-50/50 border-emerald-200"
                                            : "bg-red-50/50 border-red-200"
                                    }`}
                            >
                                <div className="flex items-start gap-3 mb-3">
                                    <span
                                        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${skipped
                                                ? "bg-amber-500 text-white"
                                                : isCorrect
                                                    ? "bg-emerald-500 text-white"
                                                    : "bg-red-500 text-white"
                                            }`}
                                    >
                                        {qi + 1}
                                    </span>
                                    <h4 className="text-sm sm:text-base font-bold text-[#20213A] leading-snug">
                                        {q.question}
                                    </h4>
                                </div>

                                <div className="space-y-2 pl-0 sm:pl-11">
                                    {q.options.map((opt, oi) => {
                                        const isAnswer = oi === q.correctAnswer;
                                        const isPicked = picked === oi;
                                        let cls =
                                            "bg-white/70 border-[#20213A]/10 text-[#20213A]/60";
                                        if (isAnswer) {
                                            cls =
                                                "bg-emerald-100 border-emerald-300 text-emerald-900 font-semibold";
                                        } else if (isPicked && !isAnswer) {
                                            cls =
                                                "bg-red-100 border-red-300 text-red-900 line-through";
                                        }

                                        return (
                                            <div
                                                key={oi}
                                                className={`flex items-start gap-2 px-3 py-2 rounded-lg border text-xs sm:text-sm ${cls}`}
                                            >
                                                <span className="w-5 h-5 rounded-md bg-white/80 flex items-center justify-center text-[10px] font-bold shrink-0">
                                                    {letterFor(oi)}
                                                </span>
                                                <span className="flex-1 leading-snug">{opt}</span>
                                                {isAnswer && (
                                                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                                )}
                                                {isPicked && !isAnswer && (
                                                    <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Explanation */}
                                {q.explanation && (
                                    <div className="mt-4 ml-0 sm:ml-11 p-3 rounded-xl bg-white border border-[#7C3AED]/15">
                                        <div className="flex items-start gap-2">
                                            <Info className="w-4 h-4 text-[#7C3AED] shrink-0 mt-0.5" />
                                            <div className="min-w-0">
                                                <p className="text-[11px] font-bold text-[#7C3AED] uppercase tracking-wider mb-1">
                                                    Explanation
                                                </p>
                                                <p className="text-xs sm:text-sm text-[#20213A]/75 leading-relaxed">
                                                    {q.explanation}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        );
                    })}
                </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                    type="button"
                    onClick={onRetake}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] text-white text-sm font-bold shadow-lg shadow-[#7C3AED]/30 hover:shadow-[#7C3AED]/50 transition-shadow"
                >
                    <RotateCcw className="w-4 h-4" />
                    Retake Quiz
                </button>
                {onExit && (
                    <button
                        type="button"
                        onClick={onExit}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-white text-[#20213A] text-sm font-bold border border-[#7C3AED]/20 hover:border-[#7C3AED]/40 hover:bg-[#F3EEFF] transition-all"
                    >
                        <LogOut className="w-4 h-4 text-[#7C3AED]" />
                        Back to Course
                    </button>
                )}
            </div>
        </motion.div>
    );
}

/* ------------------------------------------------------------------ */
/*  MAIN COMPONENT                                                     */
/* ------------------------------------------------------------------ */

export default function Quiz({ quiz, onComplete, onExit }) {
    /* ---------- Safe defaults when quiz is missing ---------- */
    if (!quiz || !Array.isArray(quiz.questions) || quiz.questions.length === 0) {
        return (
            <div className="bg-white rounded-2xl border border-[#7C3AED]/10 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.12)] p-10 sm:p-16 text-center">
                <div className="w-20 h-20 rounded-2xl bg-[#F3EEFF] flex items-center justify-center mx-auto mb-5">
                    <HelpCircle className="w-9 h-9 text-[#7C3AED]" />
                </div>
                <h2 className="text-xl font-bold text-[#20213A] mb-2">
                    Quiz coming soon
                </h2>
                <p className="text-sm text-[#20213A]/55 max-w-md mx-auto mb-6">
                    Questions for this quiz are being prepared. Check back soon — new
                    quizzes are added regularly.
                </p>
                {onExit && (
                    <button
                        type="button"
                        onClick={onExit}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] text-white text-sm font-semibold shadow-lg shadow-[#7C3AED]/30"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Course
                    </button>
                )}
            </div>
        );
    }

    const questions = quiz.questions;
    const passingPercentage = quiz.passingPercentage ?? 70;
    const title = quiz.title || "Quiz";
    const description = quiz.description || "";

    /* ---------- State ---------- */
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState({});
    const [submitted, setSubmitted] = useState(false);
    const [result, setResult] = useState(null);
    const [showNavMobile, setShowNavMobile] = useState(false);

    /* ---------- Derived ---------- */
    const total = questions.length;
    const currentQuestion = questions[currentIndex];
    const answeredCount = useMemo(
        () => questions.filter((q) => answers[q.id] !== undefined).length,
        [questions, answers]
    );
    const progressPercent = Math.round((answeredCount / total) * 100);
    const unansweredCount = total - answeredCount;

    /* ---------- Handlers ---------- */
    const handleSelect = (optionIndex) => {
        if (submitted) return;
        setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIndex }));
    };

    const handleNext = () => {
        if (currentIndex < total - 1) setCurrentIndex((i) => i + 1);
    };

    const handlePrevious = () => {
        if (currentIndex > 0) setCurrentIndex((i) => i - 1);
    };

    const handleJump = (index) => {
        if (index >= 0 && index < total) {
            setCurrentIndex(index);
            setShowNavMobile(false);
        }
    };

    const handleSubmit = () => {
        const scored = scoreQuiz(questions, answers, passingPercentage);
        setResult(scored);
        setSubmitted(true);
        setShowNavMobile(false);
        onComplete?.(scored);
        /* Scroll to top of result */
        if (typeof window !== "undefined") {
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    };

    const handleRetake = () => {
        setAnswers({});
        setSubmitted(false);
        setResult(null);
        setCurrentIndex(0);
        if (typeof window !== "undefined") {
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    };

    /* Keyboard navigation (optional convenience) */
    useEffect(() => {
        if (submitted) return;
        const onKey = (e) => {
            if (e.key === "ArrowRight") handleNext();
            if (e.key === "ArrowLeft") handlePrevious();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentIndex, submitted]);

    /* ================================================================
       RESULT SCREEN (after submit)
       ================================================================ */
    if (submitted && result) {
        return (
            <div className="bg-gradient-to-b from-white via-[#FAF8FF] to-white">
                <ResultScreen
                    quiz={{ ...quiz, passingPercentage }}
                    questions={questions}
                    answers={answers}
                    result={result}
                    onRetake={handleRetake}
                    onExit={onExit}
                />
            </div>
        );
    }

    /* ================================================================
       QUIZ IN PROGRESS
       ================================================================ */
    return (
        <div className="space-y-6">
            {/* ------------------------------------------------
          HEADER CARD — title, description, progress
          ------------------------------------------------ */}
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="bg-white rounded-2xl border border-[#7C3AED]/10 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.12)] p-5 sm:p-7"
            >
                <div className="flex items-start justify-between gap-4 flex-wrap mb-5">
                    <div className="min-w-0 flex-1">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#7C3AED]/8 border border-[#7C3AED]/15 mb-3">
                            <HelpCircle className="w-3.5 h-3.5 text-[#7C3AED]" />
                            <span className="text-[11px] font-bold text-[#7C3AED] uppercase tracking-wider">
                                Quiz
                            </span>
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#20213A] mb-2">
                            {title}
                        </h1>
                        {description && (
                            <p className="text-sm sm:text-base text-[#20213A]/60 leading-relaxed max-w-2xl">
                                {description}
                            </p>
                        )}
                    </div>

                    {onExit && (
                        <button
                            type="button"
                            onClick={onExit}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F3EEFF] hover:bg-[#7C3AED]/15 text-[#20213A] hover:text-[#7C3AED] text-sm font-semibold transition-colors border border-[#7C3AED]/10 shrink-0"
                        >
                            <LogOut className="w-4 h-4" />
                            <span className="hidden sm:inline">Exit Quiz</span>
                            <span className="sm:hidden">Exit</span>
                        </button>
                    )}
                </div>

                {/* Meta row */}
                <div className="flex flex-wrap items-center gap-3 mb-5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F3EEFF] border border-[#7C3AED]/10 text-xs font-semibold text-[#20213A]">
                        <ListChecks className="w-3.5 h-3.5 text-[#7C3AED]" />
                        {total} {total === 1 ? "Question" : "Questions"}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700">
                        <Award className="w-3.5 h-3.5" />
                        Pass: {passingPercentage}%
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F3EEFF] border border-[#7C3AED]/10 text-xs font-semibold text-[#20213A]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        {answeredCount} / {total} answered
                    </span>
                </div>

                {/* Progress bar */}
                <div>
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-[#20213A]/55 uppercase tracking-wider">
                            Quiz Progress
                        </span>
                        <span className="text-sm font-bold text-[#7C3AED]">
                            {progressPercent}%
                        </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-[#F3EEFF] overflow-hidden border border-[#7C3AED]/10">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progressPercent}%` }}
                            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                            className="h-full rounded-full bg-gradient-to-r from-[#7C3AED] to-[#A78BFA]"
                        />
                    </div>
                </div>
            </motion.div>

            {/* ------------------------------------------------
          MAIN LAYOUT — question + navigation
          ------------------------------------------------ */}
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">
                {/* ------------------------------------------------
            QUESTION CARD
            ------------------------------------------------ */}
                <main className="order-2 lg:order-1 min-w-0">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentQuestion.id || currentIndex}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.25 }}
                            className="bg-white rounded-2xl border border-[#7C3AED]/10 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.12)] p-5 sm:p-7"
                        >
                            {/* Question header */}
                            <div className="flex items-center gap-2 mb-4 flex-wrap">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#F3EEFF] text-[#7C3AED] text-xs font-bold">
                                    Question {currentIndex + 1} of {total}
                                </span>
                                <span className="text-xs text-[#20213A]/45">
                                    Select one answer
                                </span>
                            </div>

                            {/* Question text */}
                            <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-[#20213A] leading-snug mb-6">
                                {currentQuestion.question}
                            </h2>

                            {/* Options */}
                            <div className="space-y-3">
                                {currentQuestion.options.map((opt, oi) => (
                                    <OptionButton
                                        key={oi}
                                        option={opt}
                                        index={oi}
                                        picked={answers[currentQuestion.id]}
                                        correctAnswer={currentQuestion.correctAnswer}
                                        submitted={submitted}
                                        onSelect={handleSelect}
                                        disabled={submitted}
                                    />
                                ))}
                            </div>

                            {/* Prev / Next navigation */}
                            <div className="flex items-center justify-between gap-3 mt-7 pt-5 border-t border-[#7C3AED]/8">
                                <button
                                    type="button"
                                    onClick={handlePrevious}
                                    disabled={currentIndex === 0}
                                    className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-white border-2 border-[#7C3AED]/15 text-[#20213A] text-sm font-semibold hover:border-[#7C3AED]/40 hover:bg-[#F3EEFF] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                    <span className="hidden sm:inline">Previous</span>
                                </button>

                                {currentIndex < total - 1 ? (
                                    <button
                                        type="button"
                                        onClick={handleNext}
                                        className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] text-white text-sm font-semibold shadow-lg shadow-[#7C3AED]/30 hover:shadow-[#7C3AED]/50 transition-all"
                                    >
                                        <span>Next Question</span>
                                        <ChevronRight className="w-4 h-4" />
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={handleSubmit}
                                        disabled={answeredCount === 0}
                                        className="inline-flex items-center gap-2 px-4 sm:px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-sm font-bold shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <CheckCircle2 className="w-4 h-4" />
                                        <span>Submit Quiz</span>
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    </AnimatePresence>

                    {/* Submit button always visible when answered some (for mobile) */}
                    {currentIndex < total - 1 && answeredCount > 0 && (
                        <div className="mt-4 flex justify-end">
                            <button
                                type="button"
                                onClick={handleSubmit}
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border-2 border-emerald-300 text-emerald-700 text-sm font-bold hover:bg-emerald-50 transition-all"
                            >
                                <Flag className="w-4 h-4" />
                                Submit now ({answeredCount}/{total})
                            </button>
                        </div>
                    )}
                </main>

                {/* ------------------------------------------------
            QUESTION NAVIGATION — sidebar (desktop) / drawer (mobile)
            ------------------------------------------------ */}
                <aside className="order-1 lg:order-2">
                    {/* Mobile toggle */}
                    <div className="lg:hidden">
                        <button
                            type="button"
                            onClick={() => setShowNavMobile((v) => !v)}
                            className="w-full flex items-center justify-between gap-2 px-4 py-3 rounded-2xl bg-white border border-[#7C3AED]/10 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.12)]"
                        >
                            <span className="inline-flex items-center gap-2 text-sm font-bold text-[#20213A]">
                                <ListChecks className="w-4 h-4 text-[#7C3AED]" />
                                Questions ({answeredCount}/{total})
                            </span>
                            <ChevronRight
                                className={`w-4 h-4 text-[#7C3AED] transition-transform ${showNavMobile ? "rotate-90" : ""
                                    }`}
                            />
                        </button>

                        <AnimatePresence initial={false}>
                            {showNavMobile && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.25 }}
                                    className="overflow-hidden"
                                >
                                    <div className="mt-3 bg-white rounded-2xl border border-[#7C3AED]/10 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.12)] p-4">
                                        <QuestionNav
                                            questions={questions}
                                            answers={answers}
                                            currentIndex={currentIndex}
                                            onJump={handleJump}
                                            submitted={submitted}
                                        />
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Desktop sidebar */}
                    <div className="hidden lg:block bg-white rounded-2xl border border-[#7C3AED]/10 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.12)] p-5 sticky top-24">
                        <QuestionNav
                            questions={questions}
                            answers={answers}
                            currentIndex={currentIndex}
                            onJump={handleJump}
                            submitted={submitted}
                        />

                        {/* Legend + submit */}
                        <div className="mt-6 pt-5 border-t border-[#7C3AED]/8">
                            {unansweredCount > 0 && (
                                <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200 mb-4">
                                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                                    <p className="text-xs text-amber-800 leading-relaxed">
                                        {unansweredCount} question
                                        {unansweredCount === 1 ? "" : "s"} still unanswered. You
                                        can submit anyway, but unanswered questions count as wrong.
                                    </p>
                                </div>
                            )}

                            <button
                                type="button"
                                onClick={handleSubmit}
                                disabled={answeredCount === 0}
                                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-sm font-bold shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <CheckCircle2 className="w-4 h-4" />
                                Submit Quiz
                            </button>

                            <p className="text-[11px] text-[#20213A]/50 text-center mt-2">
                                Passing score: {passingPercentage}%
                            </p>
                        </div>
                    </div>
                </aside>
            </div>

            {/* ------------------------------------------------
          Bottom info bar — keyboard hints
          ------------------------------------------------ */}
            <div className="bg-[#F3EEFF]/60 rounded-2xl border border-[#7C3AED]/10 p-4 flex flex-wrap items-center justify-center gap-4 text-xs text-[#20213A]/60">
                <span className="inline-flex items-center gap-1.5">
                    <kbd className="px-2 py-1 rounded-md bg-white border border-[#7C3AED]/15 font-mono text-[10px] font-bold text-[#7C3AED]">
                        ←
                    </kbd>
                    Previous
                </span>
                <span className="inline-flex items-center gap-1.5">
                    <kbd className="px-2 py-1 rounded-md bg-white border border-[#7C3AED]/15 font-mono text-[10px] font-bold text-[#7C3AED]">
                        →
                    </kbd>
                    Next
                </span>
                <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#7C3AED]" />
                    Your progress is tracked automatically
                </span>
            </div>
        </div>
    );
}