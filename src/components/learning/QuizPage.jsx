import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    XCircle,
    Trophy,
    RotateCcw,
    FileQuestion,
    Award,
    Clock,
    ChevronLeft,
    ChevronRight,
    Flag,
    Home,
    BookOpen,
    Lightbulb,
    Info,
    AlertCircle,
    Sparkles,
    Target,
} from "lucide-react";

import { quizData } from "../../data/quizData";
import { getCourseBySlug, getCategoryBySlug } from "../../data/courseData";

/* ------------------------------------------------------------------ */
/*  QUIZ RESULTS STORAGE (separate key — progress key untouched)       */
/*                                                                     */
/*  Shape:                                                             */
/*    {                                                               */
/*      [courseSlug]: {                                               */
/*        quiz:       { best: number, passed: boolean,                */
/*                     attempts: number, lastAttempt: number },       */
/*        finalTest:  { best: number, passed: boolean,                */
/*                     attempts: number, lastAttempt: number },       */
/*      }                                                             */
/*    }                                                               */
/*  Never overwrites nexora_learning_progress_v1.                     */
/* ------------------------------------------------------------------ */

const RESULTS_KEY = "nexora_quiz_results_v1";

function loadResultsRaw() {
    try {
        const raw = localStorage.getItem(RESULTS_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
        return {};
    }
}

function saveResultsRaw(results) {
    try {
        localStorage.setItem(RESULTS_KEY, JSON.stringify(results));
    } catch {
        /* ignore quota errors */
    }
}

function getPreviousResult(courseSlug, quizType) {
    const all = loadResultsRaw();
    return all?.[courseSlug]?.[quizType] || null;
}

function recordResult(courseSlug, quizType, percent, passed) {
    const all = loadResultsRaw();
    const existing = all[courseSlug]?.[quizType] || {};
    const next = {
        best: Math.max(existing.best || 0, percent),
        passed: Boolean(existing.passed) || passed,
        attempts: (existing.attempts || 0) + 1,
        lastAttempt: Date.now(),
    };
    const updated = {
        ...all,
        [courseSlug]: {
            ...(all[courseSlug] || {}),
            [quizType]: next,
        },
    };
    saveResultsRaw(updated);
    return next;
}

/* ------------------------------------------------------------------ */
/*  DETECT QUIZ TYPE FROM URL                                          */
/*                                                                     */
/*  /quiz/:courseSlug        → "quiz"                                  */
/*  /quiz/:courseSlug/final  → "finalTest"                             */
/* ------------------------------------------------------------------ */

function detectQuizType(pathname) {
    const trimmed = (pathname || "").replace(/\/+$/, "");
    return trimmed.endsWith("/final") ? "finalTest" : "quiz";
}

/* ------------------------------------------------------------------ */
/*  ANIMATION VARIANTS                                                 */
/* ------------------------------------------------------------------ */

const fadeUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.45 } },
};

/* ------------------------------------------------------------------ */
/*  PROGRESS BAR                                                       */
/* ------------------------------------------------------------------ */

function ProgressBar({ current, total }) {
    const percent = total > 0 ? Math.round(((current + 1) / total) * 100) : 0;
    return (
        <div className="w-full">
            <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#20213A]/60 uppercase tracking-wider">
                    Question {current + 1} of {total}
                </span>
                <span className="text-xs font-bold text-[#7C3AED]">
                    {percent}%
                </span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#EDE9FE] overflow-hidden">
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percent}%` }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full bg-gradient-to-r from-[#7C3AED] to-[#A78BFA]"
                />
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  QUESTION NAVIGATOR (dots for jumping between questions)            */
/* ------------------------------------------------------------------ */

function QuestionNavigator({
    questions,
    answers,
    currentIndex,
    onJump,
    submitted,
}) {
    return (
        <div className="flex flex-wrap gap-1.5">
            {questions.map((q, i) => {
                const isCurrent = i === currentIndex;
                const isAnswered =
                    answers[i] !== undefined && answers[i] !== null;
                const isCorrect =
                    submitted && answers[i] === q.correctAnswer;
                const isWrong =
                    submitted && isAnswered && !isCorrect;

                let cls =
                    "w-8 h-8 rounded-lg text-xs font-bold border transition-all flex items-center justify-center";
                if (isCurrent) {
                    cls += " bg-[#7C3AED] text-white border-[#7C3AED] shadow-lg shadow-[#7C3AED]/30";
                } else if (isCorrect) {
                    cls += " bg-emerald-100 text-emerald-700 border-emerald-300";
                } else if (isWrong) {
                    cls += " bg-rose-100 text-rose-700 border-rose-300";
                } else if (isAnswered) {
                    cls += " bg-[#F3EEFF] text-[#7C3AED] border-[#7C3AED]/25";
                } else {
                    cls += " bg-white text-[#20213A]/50 border-[#7C3AED]/12 hover:border-[#7C3AED]/30 hover:text-[#7C3AED]";
                }

                return (
                    <button
                        key={q.id || i}
                        type="button"
                        onClick={() => onJump(i)}
                        className={cls}
                        aria-label={`Go to question ${i + 1}`}
                        aria-current={isCurrent ? "step" : undefined}
                    >
                        {i + 1}
                    </button>
                );
            })}
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  SINGLE QUESTION VIEW                                               */
/* ------------------------------------------------------------------ */

function QuestionCard({
    question,
    index,
    selected,
    onSelect,
    submitted,
}) {
    return (
        <motion.div
            key={question.id || index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-2xl border border-[#7C3AED]/10 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.12)] p-5 sm:p-7"
        >
            <div className="flex items-start gap-3 mb-5">
                <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#A78BFA] text-white flex items-center justify-center text-sm font-bold shrink-0 shadow-lg shadow-[#7C3AED]/30">
                    {index + 1}
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-[#20213A] leading-snug flex-1">
                    {question.question}
                </h2>
            </div>

            <div className="space-y-2.5">
                {question.options.map((option, optIndex) => {
                    const isPicked = selected === optIndex;
                    const isCorrect = optIndex === question.correctAnswer;

                    let cls =
                        "border-[#7C3AED]/10 hover:border-[#7C3AED]/30 hover:bg-[#F3EEFF]/60";
                    if (submitted) {
                        if (isCorrect) {
                            cls = "border-emerald-300 bg-emerald-50";
                        } else if (isPicked && !isCorrect) {
                            cls = "border-rose-300 bg-rose-50";
                        } else {
                            cls = "border-[#7C3AED]/8 opacity-70";
                        }
                    } else if (isPicked) {
                        cls =
                            "border-[#7C3AED] bg-[#F3EEFF] ring-2 ring-[#7C3AED]/20";
                    }

                    return (
                        <button
                            key={optIndex}
                            type="button"
                            disabled={submitted}
                            onClick={() => onSelect(optIndex)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 text-left text-sm font-medium transition-all ${cls} ${submitted ? "cursor-default" : "cursor-pointer"
                                }`}
                        >
                            <span
                                className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-bold shrink-0 ${isPicked
                                        ? "border-[#7C3AED] bg-[#7C3AED] text-white"
                                        : "border-[#7C3AED]/30 text-[#7C3AED]"
                                    }`}
                            >
                                {String.fromCharCode(65 + optIndex)}
                            </span>
                            <span className="text-[#20213A] flex-1">
                                {option}
                            </span>
                            {submitted && isCorrect && (
                                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                            )}
                            {submitted && isPicked && !isCorrect && (
                                <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Explanation after submission */}
            {submitted && question.explanation && (
                <div className="mt-5 flex items-start gap-2.5 p-4 rounded-xl bg-[#F3EEFF] border border-[#7C3AED]/15">
                    <Lightbulb className="w-4 h-4 text-[#7C3AED] shrink-0 mt-0.5" />
                    <div>
                        <p className="text-xs font-bold text-[#7C3AED] mb-1 uppercase tracking-wider">
                            Explanation
                        </p>
                        <p className="text-sm text-[#20213A]/80 leading-relaxed">
                            {question.explanation}
                        </p>
                    </div>
                </div>
            )}
        </motion.div>
    );
}

/* ------------------------------------------------------------------ */
/*  RESULTS SCREEN                                                     */
/* ------------------------------------------------------------------ */

function ResultsScreen({
    quiz,
    questions,
    answers,
    score,
    total,
    percent,
    passed,
    quizType,
    course,
    courseSlug,
    previousBest,
    onRetry,
    onReview,
    onJumpToQuestion,
}) {
    const Icon = passed ? Trophy : Target;
    const gradeColor = passed
        ? "from-emerald-500 to-emerald-400"
        : "from-amber-500 to-amber-400";

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
        >
            {/* Score card */}
            <div
                className={`rounded-3xl bg-gradient-to-br ${passed
                        ? "from-emerald-500 via-emerald-400 to-teal-400"
                        : "from-amber-500 via-orange-400 to-yellow-400"
                    } text-white p-8 sm:p-10 text-center relative overflow-hidden shadow-2xl`}
            >
                <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-white/15 blur-3xl pointer-events-none" />
                <div className="absolute -bottom-24 -left-20 w-72 h-72 rounded-full bg-white/10 blur-3xl pointer-events-none" />

                <div className="relative">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm mb-4 shadow-lg">
                        <Icon className="w-10 h-10 text-white" />
                    </div>

                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/80 mb-2">
                        {passed ? "You passed!" : "Keep practising"}
                    </p>

                    <h2 className="text-4xl sm:text-5xl font-extrabold mb-3">
                        {percent}%
                    </h2>

                    <p className="text-white/90 text-base sm:text-lg mb-1">
                        You scored {score} out of {total}
                    </p>

                    <p className="text-white/80 text-sm max-w-md mx-auto">
                        {passed
                            ? `You passed with ${percent}% — the passing score is ${quiz.passingPercentage}%.`
                            : `You need at least ${quiz.passingPercentage}% to pass. Review the explanations and try again.`}
                    </p>

                    {previousBest !== null && (
                        <div className="inline-flex items-center gap-2 mt-4 px-3 py-1.5 rounded-lg bg-white/20 backdrop-blur-sm text-xs font-semibold">
                            <Sparkles className="w-3.5 h-3.5" />
                            Best score: {Math.max(previousBest, percent)}%
                        </div>
                    )}
                </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                    type="button"
                    onClick={onRetry}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] text-white text-sm font-bold shadow-lg shadow-[#7C3AED]/30 hover:shadow-[#7C3AED]/50 transition-shadow"
                >
                    <RotateCcw className="w-4 h-4" />
                    Try again
                </button>
                <button
                    type="button"
                    onClick={onReview}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#20213A] text-sm font-semibold border-2 border-[#7C3AED]/15 hover:border-[#7C3AED]/40 hover:bg-[#F3EEFF] transition-all"
                >
                    <BookOpen className="w-4 h-4" />
                    Review answers
                </button>
                {course && (
                    <Link
                        to={`/course/${courseSlug}`}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#20213A] text-sm font-semibold border-2 border-[#7C3AED]/15 hover:border-[#7C3AED]/40 hover:bg-[#F3EEFF] transition-all"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to course
                    </Link>
                )}
            </div>

            {/* Question navigator for review */}
            <div className="bg-white rounded-2xl border border-[#7C3AED]/10 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.12)] p-6">
                <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                    <h3 className="text-base font-bold text-[#20213A]">
                        Jump to a question
                    </h3>
                    <div className="flex items-center gap-3 text-xs text-[#20213A]/60">
                        <span className="inline-flex items-center gap-1">
                            <span className="w-3 h-3 rounded bg-emerald-300" />
                            Correct
                        </span>
                        <span className="inline-flex items-center gap-1">
                            <span className="w-3 h-3 rounded bg-rose-300" />
                            Wrong
                        </span>
                        <span className="inline-flex items-center gap-1">
                            <span className="w-3 h-3 rounded bg-[#F3EEFF] border border-[#7C3AED]/25" />
                            Skipped
                        </span>
                    </div>
                </div>
                <QuestionNavigator
                    questions={questions}
                    answers={answers}
                    currentIndex={-1}
                    onJump={onJumpToQuestion}
                    submitted={true}
                />
            </div>
        </motion.div>
    );
}

/* ------------------------------------------------------------------ */
/*  COMING SOON STATE                                                  */
/* ------------------------------------------------------------------ */

function QuizComingSoon({ course, courseSlug, quizType }) {
    const isFinal = quizType === "finalTest";
    return (
        <div className="max-w-2xl mx-auto">
            <div className="rounded-2xl bg-white border border-[#7C3AED]/10 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.12)] p-10 sm:p-16 text-center">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#F3EEFF] to-white border border-[#7C3AED]/15 flex items-center justify-center mx-auto mb-5">
                    <FileQuestion className="w-9 h-9 text-[#7C3AED]" />
                </div>
                <h2 className="text-2xl font-bold text-[#20213A] mb-2">
                    {isFinal ? "Final assessment coming soon" : "Quiz coming soon"}
                </h2>
                <p className="text-sm text-[#20213A]/55 max-w-md mx-auto mb-6">
                    We're preparing{" "}
                    {isFinal ? "a comprehensive final assessment" : "quiz questions"}{" "}
                    for{" "}
                    <strong className="text-[#20213A]">
                        {course?.title || courseSlug}
                    </strong>
                    . Real quizzes are available for a growing set of courses —
                    check back soon.
                </p>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F3EEFF] text-[#7C3AED] text-xs font-semibold mb-6">
                    <Info className="w-3.5 h-3.5" />
                    No fake questions — real content only
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                    {course && (
                        <Link
                            to={`/course/${courseSlug}`}
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] text-white text-sm font-bold shadow-lg shadow-[#7C3AED]/30"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            Back to course
                        </Link>
                    )}
                    <Link
                        to="/learning"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-[#20213A] text-sm font-semibold border-2 border-[#7C3AED]/15 hover:border-[#7C3AED]/40 hover:bg-[#F3EEFF] transition-all"
                    >
                        <Home className="w-4 h-4" />
                        Learning Hub
                    </Link>
                </div>
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  MAIN COMPONENT                                                     */
/* ------------------------------------------------------------------ */

export default function QuizPage() {
    const { courseSlug } = useParams();
    const location = useLocation();
    const quizType = detectQuizType(location.pathname);

    const course = getCourseBySlug(courseSlug);
    const category = course ? getCategoryBySlug(course.categoryId) : undefined;

    const courseQuizBundle = quizData[courseSlug];
    const quiz =
        quizType === "finalTest"
            ? courseQuizBundle?.finalTest
            : courseQuizBundle?.quiz;

    const [answers, setAnswers] = useState({});
    const [currentIndex, setCurrentIndex] = useState(0);
    const [submitted, setSubmitted] = useState(false);
    const [result, setResult] = useState(null); // { score, total, percent, passed }
    const [previousBest, setPreviousBest] = useState(null);
    const [showReview, setShowReview] = useState(false);
    const containerRef = useRef(null);

    const questions = quiz?.questions || [];
    const total = questions.length;

    /* Load previous best on mount / quiz change */
    useEffect(() => {
        if (!courseSlug) return;
        const prev = getPreviousResult(courseSlug, quizType);
        setPreviousBest(prev?.best ?? null);
    }, [courseSlug, quizType]);

    /* Reset state when quiz changes (e.g., user navigates from quiz to final) */
    useEffect(() => {
        setAnswers({});
        setCurrentIndex(0);
        setSubmitted(false);
        setResult(null);
        setShowReview(false);
        setPreviousBest(getPreviousResult(courseSlug, quizType)?.best ?? null);
    }, [courseSlug, quizType]);

    const selectedAnswer = answers[currentIndex];
    const hasSelected = selectedAnswer !== undefined && selectedAnswer !== null;

    const answeredCount = useMemo(() => {
        return questions.filter(
            (_, i) => answers[i] !== undefined && answers[i] !== null
        ).length;
    }, [questions, answers]);

    const allAnswered = total > 0 && answeredCount === total;

    /* Select an option */
    const handleSelect = (optIndex) => {
        if (submitted) return;
        setAnswers((prev) => ({ ...prev, [currentIndex]: optIndex }));
    };

    /* Navigate between questions */
    const goPrev = () => {
        if (currentIndex > 0) {
            setCurrentIndex((i) => i - 1);
            containerRef.current?.scrollTo?.({
                top: 0,
                behavior: "smooth",
            });
        }
    };

    const goNext = () => {
        if (currentIndex < total - 1) {
            setCurrentIndex((i) => i + 1);
            containerRef.current?.scrollTo?.({
                top: 0,
                behavior: "smooth",
            });
        }
    };

    const jumpTo = (index) => {
        if (index >= 0 && index < total) {
            setCurrentIndex(index);
            setShowReview(false);
            containerRef.current?.scrollTo?.({ top: 0, behavior: "smooth" });
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    };

    /* Submit */
    const handleSubmit = () => {
        if (!quiz) return;
        let correct = 0;
        questions.forEach((q, i) => {
            if (answers[i] === q.correctAnswer) correct += 1;
        });
        const percent = total > 0 ? Math.round((correct / total) * 100) : 0;
        const passed = percent >= (quiz.passingPercentage || 70);

        setResult({ score: correct, total, percent, passed });
        setSubmitted(true);
        setShowReview(true);

        /* Persist result */
        const stored = recordResult(courseSlug, quizType, percent, passed);
        setPreviousBest(stored.best);
    };

    /* Retry */
    const handleRetry = () => {
        setAnswers({});
        setCurrentIndex(0);
        setSubmitted(false);
        setResult(null);
        setShowReview(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    /* Review a specific question */
    const handleReviewQuestion = (index) => {
        setCurrentIndex(index);
        setShowReview(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    /* ================================================================ */
    /*  COURSE NOT FOUND                                                 */
    /* ================================================================ */
    if (!course) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-white via-[#FAF8FF] to-white text-[#20213A] flex items-center justify-center p-6">
                <div className="text-center max-w-md">
                    <div className="w-20 h-20 rounded-2xl bg-[#F3EEFF] flex items-center justify-center mx-auto mb-5">
                        <FileQuestion className="w-9 h-9 text-[#7C3AED]" />
                    </div>
                    <h1 className="text-2xl font-bold mb-2">
                        Course not found
                    </h1>
                    <p className="text-sm text-[#20213A]/55 mb-6">
                        "{courseSlug}" is not a valid course, so no quiz is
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

    /* ================================================================ */
    /*  QUIZ DATA NOT AVAILABLE                                          */
    /* ================================================================ */
    if (!quiz || total === 0) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-white via-[#FAF8FF] to-white text-[#20213A]">
                <TopBar course={course} category={category} quizType={quizType} />
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                    <QuizComingSoon
                        course={course}
                        courseSlug={courseSlug}
                        quizType={quizType}
                    />
                </div>
            </div>
        );
    }

    const isFinal = quizType === "finalTest";
    const TitleIcon = isFinal ? Award : FileQuestion;
    const titleLabel = isFinal ? "Final Assessment" : "Course Quiz";

    return (
        <div className="min-h-screen bg-gradient-to-b from-white via-[#FAF8FF] to-white text-[#20213A]">
            <TopBar
                course={course}
                category={category}
                quizType={quizType}
            />

            {/* Header */}
            <section className="relative overflow-hidden bg-gradient-to-br from-[#7C3AED] via-[#8B5CF6] to-[#A78BFA] text-white">
                <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-white/10 blur-3xl pointer-events-none" />
                <div
                    className="absolute inset-0 opacity-[0.06] pointer-events-none"
                    style={{
                        backgroundImage:
                            "radial-gradient(circle, white 1px, transparent 1px)",
                        backgroundSize: "32px 32px",
                    }}
                />
                <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12 text-center">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 mb-5">
                        <TitleIcon className="w-4 h-4 text-white" />
                        <span className="text-xs font-bold uppercase tracking-wider text-white">
                            {titleLabel}
                        </span>
                    </div>
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-3">
                        {quiz.title}
                    </h1>
                    <p className="text-white/85 text-base sm:text-lg max-w-2xl mx-auto mb-6 leading-relaxed">
                        {quiz.description}
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/20 backdrop-blur-sm text-sm font-semibold">
                            <FileQuestion className="w-4 h-4" />
                            {total}{" "}
                            {total === 1 ? "question" : "questions"}
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/20 backdrop-blur-sm text-sm font-semibold">
                            <Target className="w-4 h-4" />
                            Pass: {quiz.passingPercentage}%
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/20 backdrop-blur-sm text-sm font-semibold">
                            <BookOpen className="w-4 h-4" />
                            {course.title}
                        </span>
                    </div>
                </div>
            </section>

            {/* Main content */}
            <div
                ref={containerRef}
                className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10"
            >
                {!submitted ? (
                    <>
                        {/* Progress */}
                        <div className="mb-6">
                            <ProgressBar
                                current={currentIndex}
                                total={total}
                            />
                        </div>

                        {/* Question navigator */}
                        <div className="mb-6 p-4 rounded-2xl bg-white border border-[#7C3AED]/10">
                            <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                                <span className="text-xs font-bold text-[#20213A]/60 uppercase tracking-wider">
                                    Questions
                                </span>
                                <span className="text-xs text-[#20213A]/55">
                                    {answeredCount} of {total} answered
                                </span>
                            </div>
                            <QuestionNavigator
                                questions={questions}
                                answers={answers}
                                currentIndex={currentIndex}
                                onJump={jumpTo}
                                submitted={false}
                            />
                        </div>

                        {/* Question */}
                        <AnimatePresence mode="wait">
                            <QuestionCard
                                key={currentIndex}
                                question={questions[currentIndex]}
                                index={currentIndex}
                                selected={selectedAnswer}
                                onSelect={handleSelect}
                                submitted={false}
                            />
                        </AnimatePresence>

                        {/* Navigation buttons */}
                        <div className="flex items-center justify-between gap-3 mt-6">
                            <button
                                type="button"
                                onClick={goPrev}
                                disabled={currentIndex === 0}
                                className="inline-flex items-center gap-2 px-4 sm:px-5 py-3 rounded-xl bg-white border-2 border-[#7C3AED]/15 text-[#20213A] text-sm font-semibold hover:border-[#7C3AED]/40 hover:bg-[#F3EEFF] transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:border-[#7C3AED]/15"
                            >
                                <ChevronLeft className="w-4 h-4" />
                                <span className="hidden sm:inline">Previous</span>
                                <span className="sm:hidden">Prev</span>
                            </button>

                            <span className="text-xs font-semibold text-[#20213A]/50">
                                {currentIndex + 1} / {total}
                            </span>

                            {currentIndex < total - 1 ? (
                                <button
                                    type="button"
                                    onClick={goNext}
                                    className="inline-flex items-center gap-2 px-4 sm:px-5 py-3 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] text-white text-sm font-semibold shadow-lg shadow-[#7C3AED]/30 hover:shadow-[#7C3AED]/50 transition-all"
                                >
                                    <span className="hidden sm:inline">
                                        Next
                                    </span>
                                    <span className="sm:hidden">Next</span>
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={handleSubmit}
                                    disabled={!allAnswered}
                                    className="inline-flex items-center gap-2 px-4 sm:px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 text-white text-sm font-bold shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <Flag className="w-4 h-4" />
                                    <span className="hidden sm:inline">
                                        Submit Quiz
                                    </span>
                                    <span className="sm:hidden">Submit</span>
                                </button>
                            )}
                        </div>

                        {/* Submit hint */}
                        {currentIndex === total - 1 && !allAnswered && (
                            <div className="mt-4 flex items-start gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200">
                                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                                <p className="text-xs text-amber-800">
                                    You still have{" "}
                                    <strong>
                                        {total - answeredCount}
                                    </strong>{" "}
                                    unanswered{" "}
                                    {total - answeredCount === 1
                                        ? "question"
                                        : "questions"}
                                    . Use the navigator above to jump to them
                                    before submitting.
                                </p>
                            </div>
                        )}

                        {/* Early submit option */}
                        {allAnswered && currentIndex < total - 1 && (
                            <div className="mt-4 flex items-center justify-center">
                                <button
                                    type="button"
                                    onClick={handleSubmit}
                                    className="text-xs font-semibold text-[#7C3AED] hover:text-[#A78BFA] underline underline-offset-2 transition-colors"
                                >
                                    All questions answered — submit now
                                </button>
                            </div>
                        )}
                    </>
                ) : showReview && result ? (
                    <>
                        <ResultsScreen
                            quiz={quiz}
                            questions={questions}
                            answers={answers}
                            score={result.score}
                            total={result.total}
                            percent={result.percent}
                            passed={result.passed}
                            quizType={quizType}
                            course={course}
                            courseSlug={courseSlug}
                            previousBest={previousBest}
                            onRetry={handleRetry}
                            onReview={() => setShowReview(false)}
                            onJumpToQuestion={handleReviewQuestion}
                        />
                    </>
                ) : (
                    <>
                        {/* Review mode — per-question view with explanations */}
                        <div className="mb-6 flex items-center justify-between gap-3 flex-wrap">
                            <button
                                type="button"
                                onClick={() => setShowReview(true)}
                                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#20213A] text-sm font-semibold border-2 border-[#7C3AED]/15 hover:border-[#7C3AED]/40 hover:bg-[#F3EEFF] transition-all"
                            >
                                <ArrowLeft className="w-4 h-4" />
                                Back to results
                            </button>
                            <div className="flex items-center gap-2 text-sm">
                                <span className="font-semibold text-[#20213A]/60">
                                    Score:
                                </span>
                                <span
                                    className={`font-bold ${result?.passed
                                            ? "text-emerald-600"
                                            : "text-amber-600"
                                        }`}
                                >
                                    {result?.percent}% ({result?.score}/
                                    {result?.total})
                                </span>
                            </div>
                        </div>

                        {/* Review navigator */}
                        <div className="mb-6 p-4 rounded-2xl bg-white border border-[#7C3AED]/10">
                            <QuestionNavigator
                                questions={questions}
                                answers={answers}
                                currentIndex={currentIndex}
                                onJump={handleReviewQuestion}
                                submitted={true}
                            />
                        </div>

                        <AnimatePresence mode="wait">
                            <QuestionCard
                                key={currentIndex}
                                question={questions[currentIndex]}
                                index={currentIndex}
                                selected={answers[currentIndex]}
                                onSelect={() => { }}
                                submitted={true}
                            />
                        </AnimatePresence>

                        {/* Navigation */}
                        <div className="flex items-center justify-between gap-3 mt-6">
                            <button
                                type="button"
                                onClick={goPrev}
                                disabled={currentIndex === 0}
                                className="inline-flex items-center gap-2 px-4 sm:px-5 py-3 rounded-xl bg-white border-2 border-[#7C3AED]/15 text-[#20213A] text-sm font-semibold hover:border-[#7C3AED]/40 hover:bg-[#F3EEFF] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                <ChevronLeft className="w-4 h-4" />
                                <span className="hidden sm:inline">Previous</span>
                                <span className="sm:hidden">Prev</span>
                            </button>
                            <span className="text-xs font-semibold text-[#20213A]/50">
                                {currentIndex + 1} / {total}
                            </span>
                            <button
                                type="button"
                                onClick={goNext}
                                disabled={currentIndex === total - 1}
                                className="inline-flex items-center gap-2 px-4 sm:px-5 py-3 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] text-white text-sm font-semibold shadow-lg shadow-[#7C3AED]/30 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                <span className="hidden sm:inline">Next</span>
                                <span className="sm:hidden">Next</span>
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/*  TOP BAR (shared across states)                                     */
/* ------------------------------------------------------------------ */

function TopBar({ course, category, quizType }) {
    const isFinal = quizType === "finalTest";
    return (
        <div className="sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-[#7C3AED]/10">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-[72px] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                    {course && (
                        <Link
                            to={`/course/${course.slug}`}
                            className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#F3EEFF] hover:bg-[#7C3AED]/10 text-[#20213A] hover:text-[#7C3AED] text-sm font-semibold transition-colors border border-[#7C3AED]/10 shrink-0"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            <span className="hidden sm:inline truncate max-w-[180px]">
                                Back to {course.title}
                            </span>
                            <span className="sm:hidden">Back</span>
                        </Link>
                    )}
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#A78BFA] flex items-center justify-center shadow-lg shadow-[#7C3AED]/30">
                        {isFinal ? (
                            <Award
                                className="w-5 h-5 text-white"
                                strokeWidth={2.2}
                            />
                        ) : (
                            <FileQuestion
                                className="w-5 h-5 text-white"
                                strokeWidth={2.2}
                            />
                        )}
                    </div>
                    <span className="text-lg font-bold tracking-tight hidden sm:inline">
                        NEX<span className="text-[#7C3AED]">ORA</span>
                    </span>
                </div>

                <div className="w-[80px] sm:w-[140px] hidden sm:block" aria-hidden />
            </div>
        </div>
    );
}