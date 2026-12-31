import React, { useState, useMemo, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Sparkles,
  ArrowRight,
  Menu,
  X,
  Code2,
  Code,
  QrCode,
  FileText,
  Palette,
  Calculator,
  Image as ImageIcon,
  Video,
  Music,
  Globe,
  Shield,
  Zap,
  Star,
  MessageCircle,
  BriefcaseBusiness,
  Mail,
  Heart,
  Layers,
  Wand2,
  Users,
  TrendingUp,
  Command,
  ArrowLeft,
  Regex,
  Scissors,
  Eye,
  EyeOff,
  Lock,
  User,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Play,
  Check,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  ROUTER + LEARNING HUB PAGE IMPORTS                                 */
/* ------------------------------------------------------------------ */
import { Routes, Route, useLocation, useNavigate } from "react-router-dom";
import LearningHubPage from "./pages/LearningHubPage";
import CategoryPage from "./pages/CategoryPage";
import CoursePage from "./pages/CoursePage";
import QuizPage from "./pages/QuizPage";
import CertificatePage from "./pages/CertificatePage";
import { supabase } from "./lib/supabase";

/* ------------------------------------------------------------------ */
/*  TOOL IMPORTS                                                       */
/* ------------------------------------------------------------------ */
import JsonFormatter from "./tools/JsonFormatter";
import QRCodeGenerator from "./tools/QRCodeGenerator";
import ColorPaletteStudio from "./tools/ColorPaletteStudio";
import TextCaseConverter from "./tools/TextCaseConverter";
import ImageCompressor from "./tools/ImageCompressor";
import PasswordGenerator from "./tools/PasswordGenerator";
import UnitConverter from "./tools/UnitConverter";
import MarkdownPreview from "./tools/MarkdownPreview";
import VideoTrimmer from "./tools/VideoTrimmer";
import AudioConverter from "./tools/AudioConverter";
import URLShortener from "./tools/URLShortener";
import RegexTester from "./tools/RegexTester";
import AIReelMaker from "./tools/AIReelMaker";

/* ------------------------------------------------------------------ */
/*  DATA – tools & categories                                          */
/* ------------------------------------------------------------------ */

const CATEGORIES = [
  { id: "all", name: "All Tools", icon: Layers, color: "#7C3AED" },
  { id: "ai-tools", name: "AI Tools", icon: Sparkles, color: "#7C3AED" },
  { id: "developer", name: "Developer", icon: Code2, color: "#7C3AED" },
  { id: "design", name: "Design", icon: Palette, color: "#A78BFA" },
  { id: "text", name: "Text & Content", icon: FileText, color: "#55C7E8" },
  { id: "media", name: "Media", icon: ImageIcon, color: "#F472B6" },
  { id: "utility", name: "Utility", icon: Calculator, color: "#34D399" },
  { id: "security", name: "Security", icon: Shield, color: "#FBBF24" },
];

const TOOLS = [
  {
    id: "json-formatter",
    name: "JSON Formatter",
    description: "Format, validate and beautify JSON instantly with syntax highlighting.",
    category: "developer",
    icon: Code2,
    color: "#7C3AED",
    tags: ["JSON", "Validator", "Beautify"],
    popular: true,
  },
  {
    id: "qr-generator",
    name: "QR Code Generator",
    description: "Create custom QR codes for URLs, text, Wi-Fi and more in seconds.",
    category: "utility",
    icon: QrCode,
    color: "#55C7E8",
    tags: ["QR", "Generator", "Share"],
    popular: true,
  },
  {
    id: "color-palette",
    name: "Color Palette Studio",
    description: "Generate harmonious color palettes and export to CSS, Tailwind or SVG.",
    category: "design",
    icon: Palette,
    color: "#A78BFA",
    tags: ["Colors", "Palette", "CSS"],
    popular: true,
  },
  {
    id: "text-case",
    name: "Text Case Converter",
    description: "Convert text between uppercase, lowercase, title case and more.",
    category: "text",
    icon: FileText,
    color: "#F472B6",
    tags: ["Text", "Case", "Format"],
    popular: false,
  },
  {
    id: "image-compressor",
    name: "Image Compressor",
    description: "Compress images without losing quality. Supports PNG, JPG and WebP.",
    category: "media",
    icon: ImageIcon,
    color: "#34D399",
    tags: ["Image", "Compress", "Optimize"],
    popular: true,
  },
  {
    id: "password-generator",
    name: "Password Generator",
    description: "Generate strong, secure passwords with customizable rules.",
    category: "security",
    icon: Shield,
    color: "#FBBF24",
    tags: ["Password", "Security", "Random"],
    popular: false,
  },
  {
    id: "unit-converter",
    name: "Unit Converter",
    description: "Convert length, weight, temperature and more with precision.",
    category: "utility",
    icon: Calculator,
    color: "#34D399",
    tags: ["Units", "Convert", "Measure"],
    popular: false,
  },
  {
    id: "markdown-preview",
    name: "Markdown Preview",
    description: "Write Markdown and preview rendered HTML in real time.",
    category: "text",
    icon: FileText,
    color: "#55C7E8",
    tags: ["Markdown", "Preview", "Editor"],
    popular: false,
  },
  {
    id: "video-trimmer",
    name: "Video Trimmer",
    description: "Trim and crop videos directly in your browser. No upload needed.",
    category: "media",
    icon: Video,
    color: "#F472B6",
    tags: ["Video", "Trim", "Edit"],
    popular: false,
  },
  {
    id: "audio-converter",
    name: "Audio Converter",
    description: "Convert audio between MP3, WAV, OGG and more formats.",
    category: "media",
    icon: Music,
    color: "#A78BFA",
    tags: ["Audio", "Convert", "Music"],
    popular: false,
  },
  {
    id: "url-shortener",
    name: "URL Shortener",
    description: "Shorten long URLs and track clicks with analytics.",
    category: "utility",
    icon: Globe,
    color: "#7C3AED",
    tags: ["URL", "Short", "Link"],
    popular: false,
  },
  {
    id: "regex-tester",
    name: "Regex Tester",
    description: "Test and debug regular expressions with live highlighting.",
    category: "developer",
    icon: Regex,
    color: "#7C3AED",
    tags: ["Regex", "Test", "Debug"],
    popular: false,
  },
  {
    id: "ai-reel-maker",
    name: "AI Auto Reel Maker",
    description: "Turn long videos into engaging short reels using AI.",
    category: "ai-tools",
    icon: Scissors,
    color: "#7C3AED",
    tags: ["AI", "Reels", "Video", "Auto"],
    popular: true,
  },
];

const POPULAR_SEARCHES = [
  "JSON Formatter",
  "QR Code",
  "Color Palette",
  "Image Compressor",
  "Password Generator",
];

/* ------------------------------------------------------------------ */
/*  TOOL COMPONENT MAP                                                 */
/* ------------------------------------------------------------------ */

const TOOL_COMPONENTS = {
  "json-formatter": JsonFormatter,
  "qr-generator": QRCodeGenerator,
  "color-palette": ColorPaletteStudio,
  "text-case": TextCaseConverter,
  "image-compressor": ImageCompressor,
  "password-generator": PasswordGenerator,
  "unit-converter": UnitConverter,
  "markdown-preview": MarkdownPreview,
  "video-trimmer": VideoTrimmer,
  "audio-converter": AudioConverter,
  "url-shortener": URLShortener,
  "regex-tester": RegexTester,
  "ai-reel-maker": AIReelMaker,
};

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
/*  REDUCED-MOTION HOOK                                                */
/* ------------------------------------------------------------------ */

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(mq.matches);
    apply();
    mq.addEventListener?.("change", apply);
    return () => mq.removeEventListener?.("change", apply);
  }, []);

  return reduced;
}

/* ------------------------------------------------------------------ */
/*  SECTION EYEBROW (consistent header chip for every section)         */
/* ------------------------------------------------------------------ */

function SectionEyebrow({ icon: Icon, children }) {
  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/80 backdrop-blur-sm border border-[#7C3AED]/15 shadow-sm mb-4">
      <Icon className="w-3.5 h-3.5 text-[#7C3AED]" />
      <span className="text-[11px] sm:text-xs font-semibold text-[#7C3AED] uppercase tracking-wider">
        {children}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  LOGO                                                               */
/* ------------------------------------------------------------------ */

function Logo({ size = "md" }) {
  const textSize = size === "lg" ? "text-2xl" : "text-xl";
  return (
    <a
      href="#home"
      className="flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]/40 rounded-xl px-1"
      aria-label="NEXORA Home"
    >
      <div className="relative">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#A78BFA] flex items-center justify-center shadow-lg shadow-[#7C3AED]/30 group-hover:shadow-[#7C3AED]/50 transition-shadow duration-300">
          <Sparkles className="w-5 h-5 text-white" strokeWidth={2.2} />
        </div>
        <div className="absolute -inset-1 rounded-xl bg-[#7C3AED]/20 blur-lg -z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>
      <span className={`${textSize} font-bold tracking-tight text-[#20213A]`}>
        NEX<span className="text-[#7C3AED]">ORA</span>
      </span>
    </a>
  );
}

/* ------------------------------------------------------------------ */
/*  NAVBAR                                                             */
/* ------------------------------------------------------------------ */

function Navbar({ onOpenLogin, onOpenSignup, onOpenLearning, onOpenHome }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { label: "Home", href: "#home" },
    { label: "Tools", href: "#tools" },
    { label: "Categories", href: "#categories" },
    { label: "About", href: "#about" },
  ];

  const closeMenu = () => setMobileOpen(false);

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-0 inset-x-0 z-50 px-3 sm:px-5 pt-3"
    >
      <div
        className={`max-w-7xl mx-auto rounded-2xl border transition-all duration-300 ${scrolled
          ? "bg-white/85 backdrop-blur-2xl border-[#7C3AED]/15 shadow-[0_12px_40px_-15px_rgba(124,58,237,0.25)]"
          : "bg-white/60 backdrop-blur-xl border-white/70 shadow-sm"
          }`}
      >
        <nav className="px-4 sm:px-6 h-16 lg:h-[72px] flex items-center justify-between">
          <Logo />

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => {
                  if (link.label === "Home") {
                    e.preventDefault();
                    onOpenHome?.();
                  } else if (
                    link.label === "About" ||
                    link.label === "Tools" ||
                    link.label === "Categories"
                  ) {
                    e.preventDefault();
                    onOpenHome?.();

                    setTimeout(() => {
                      document.querySelector(link.href)?.scrollIntoView({
                        behavior: "smooth",
                      });
                    }, 150);
                  }
                }}
                className="relative px-4 py-2 text-sm font-medium text-[#20213A]/70 rounded-xl transition-all duration-200 hover:text-[#7C3AED] hover:bg-[#7C3AED]/8"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={onOpenLearning}
              className="relative px-4 py-2 text-sm font-semibold text-[#252536] hover:text-[#7C3AED] rounded-xl hover:bg-[#7C3AED]/8 transition-all"
            >
              Learning Hub
            </button>
          </div>

          {/* Desktop Buttons */}
          <div className="hidden md:flex items-center gap-3">
            <button
              type="button"
              onClick={onOpenLogin}
              className="px-4 py-2 text-sm font-semibold text-[#20213A] hover:text-[#7C3AED] transition-colors rounded-lg"
            >
              Login
            </button>

            <motion.button
              type="button"
              onClick={onOpenSignup}
              whileHover={{ scale: 1.04, y: -1 }}
              whileTap={{ scale: 0.96 }}
              className="px-5 py-2.5 text-sm font-semibold text-white rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] shadow-lg shadow-[#7C3AED]/25 hover:shadow-[#7C3AED]/45 transition-shadow flex items-center gap-2"
            >
              Get Started
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden w-10 h-10 rounded-xl flex items-center justify-center text-[#20213A] hover:bg-[#7C3AED]/10 transition-colors"
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </nav>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="md:hidden overflow-hidden border-t border-[#7C3AED]/10"
            >
              <div className="px-4 py-4 space-y-1">
                {links.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={(e) => {
                      closeMenu();

                      if (link.label === "Home") {
                        e.preventDefault();
                        onOpenHome?.();
                      } else {
                        e.preventDefault();
                        onOpenHome?.();

                        setTimeout(() => {
                          document.querySelector(link.href)?.scrollIntoView({
                            behavior: "smooth",
                          });
                        }, 150);
                      }
                    }}
                    className="block px-4 py-3 rounded-xl text-sm font-medium text-[#20213A] hover:bg-[#7C3AED]/8 hover:text-[#7C3AED] transition-colors"
                  >
                    {link.label}
                  </a>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    onOpenLearning?.();
                  }}
                  className="relative px-4 py-2 text-sm font-semibold text-[#252536] hover:text-[#7C3AED] rounded-xl hover:bg-[#7C3AED]/8 transition-all"
                >
                  Learning Hub
                </button>

                <div className="pt-3 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      closeMenu();
                      onOpenLogin?.();
                    }}
                    className="w-full px-4 py-3 rounded-xl text-sm font-semibold text-[#20213A] border border-[#7C3AED]/20 hover:bg-[#7C3AED]/5 transition-colors"
                  >
                    Login
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      closeMenu();
                      onOpenSignup?.();
                    }}
                    className="w-full px-4 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] shadow-lg shadow-[#7C3AED]/25"
                  >
                    Get Started
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.header>
  );
}

/* ------------------------------------------------------------------ */
/*  AUTH MODAL (logic unchanged, restyled)                             */
/* ------------------------------------------------------------------ */

function AuthModal({ mode, onClose, onSwitch }) {
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const [fullName, setFullName] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const feedbackTimeoutRef = useRef(null);

  useEffect(() => {
    setShowPassword(false);
    setIsSubmitting(false);
    setFeedback(null);
    setFieldErrors({});
    setEmail("");
    setPassword("");
    setRememberMe(false);
    setFullName("");
    setConfirmPassword("");
  }, [mode]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    return () => {
      if (feedbackTimeoutRef.current) clearTimeout(feedbackTimeoutRef.current);
    };
  }, []);

  const showFeedback = (type, text) => {
    if (feedbackTimeoutRef.current) clearTimeout(feedbackTimeoutRef.current);
    setFeedback({ type, text });
    feedbackTimeoutRef.current = setTimeout(() => {
      setFeedback(null);
      feedbackTimeoutRef.current = null;
    }, 5000);
  };

  const isLogin = mode === "login";

  const validateEmail = (val) => {
    if (!val.trim()) return "Email is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val.trim()))
      return "Please enter a valid email address.";
    return null;
  };

  const validatePassword = (val) => {
    if (!val) return "Password is required.";
    if (val.length < 8) return "Password must be at least 8 characters.";
    return null;
  };

  const validateFullName = (val) => {
    if (!val.trim()) return "Full name is required.";
    if (val.trim().length < 2) return "Full name is too short.";
    return null;
  };

  const validateConfirmPassword = (val, original) => {
    if (!val) return "Please confirm your password.";
    if (val !== original) return "Passwords do not match.";
    return null;
  };

  const validateAll = () => {
    const errors = {};
    if (isLogin) {
      const e = validateEmail(email);
      if (e) errors.email = e;
      const p = validatePassword(password);
      if (p) errors.password = p;
    } else {
      const n = validateFullName(fullName);
      if (n) errors.fullName = n;
      const e = validateEmail(email);
      if (e) errors.email = e;
      const p = validatePassword(password);
      if (p) errors.password = p;
      const c = validateConfirmPassword(confirmPassword, password);
      if (c) errors.confirmPassword = c;
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (!validateAll()) {
      showFeedback("error", "Please fix the highlighted fields.");
      return;
    }

    setIsSubmitting(true);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) throw error;

        showFeedback("success", "Login successful! Welcome to NEXORA.");
        onClose?.();

      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
            },
            emailRedirectTo: window.location.origin,
          },
        });

        if (error) throw error;

        if (data.session) {
          showFeedback("success", "Account created successfully! Welcome to NEXORA.");
          onClose?.();
        } else {
          showFeedback("error", "Account created, but login session was not started. Please try logging in.");
        }
      }
    } catch (error) {
      showFeedback("error", error.message || "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  };


  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) onClose?.();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#20213A]/50 backdrop-blur-sm"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.97 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-md bg-white rounded-2xl border border-[#7C3AED]/10 shadow-2xl shadow-[#7C3AED]/20 overflow-hidden max-h-[90vh] overflow-y-auto"
      >
        <div className="relative px-6 pt-6 pb-4 border-b border-[#7C3AED]/8 bg-gradient-to-br from-[#7C3AED]/5 to-[#A78BFA]/5">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-white hover:bg-[#7C3AED]/10 text-[#20213A]/60 hover:text-[#7C3AED] flex items-center justify-center transition-colors border border-[#7C3AED]/10"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 mb-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#A78BFA] flex items-center justify-center shadow-lg shadow-[#7C3AED]/30">
              {isLogin ? (
                <Lock className="w-5 h-5 text-white" />
              ) : (
                <Sparkles className="w-5 h-5 text-white" />
              )}
            </div>
            <span className="text-sm font-bold text-[#20213A]">
              NEX<span className="text-[#7C3AED]">ORA</span>
            </span>
          </div>

          <h2 id="auth-modal-title" className="text-2xl font-bold tracking-tight text-[#20213A]">
            {isLogin ? "Welcome back" : "Create your account"}
          </h2>
          <p className="mt-1 text-sm text-[#20213A]/55">
            {isLogin
              ? "Sign in to continue to your NEXORA workspace."
              : "Join NEXORA and access all 13 tools in one workspace."}
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="px-6 py-5 space-y-4">
          {!isLogin && (
            <div>
              <label
                htmlFor="auth-fullname"
                className="block text-xs font-semibold text-[#20213A]/60 uppercase tracking-wider mb-1.5"
              >
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7C3AED]/70" />
                <input
                  id="auth-fullname"
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (fieldErrors.fullName)
                      setFieldErrors((p) => ({ ...p, fullName: undefined }));
                  }}
                  placeholder="Jane Doe"
                  autoComplete="name"
                  className={`w-full rounded-xl border bg-[#F3EEFF] pl-10 pr-4 py-2.5 text-sm text-[#20213A] placeholder:text-[#20213A]/35 outline-none focus:bg-white transition-colors ${fieldErrors.fullName
                    ? "border-red-300 focus:border-red-400"
                    : "border-[#7C3AED]/15 focus:border-[#7C3AED]/40"
                    }`}
                />
              </div>
              {fieldErrors.fullName && (
                <p className="mt-1 text-xs text-red-600 font-medium flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {fieldErrors.fullName}
                </p>
              )}
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-xs font-semibold text-[#20213A]/60 uppercase tracking-wider mb-1.5"
            >
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7C3AED]/70" />
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email)
                    setFieldErrors((p) => ({ ...p, email: undefined }));
                }}
                placeholder="you@example.com"
                autoComplete="email"
                className={`w-full rounded-xl border bg-[#F3EEFF] pl-10 pr-4 py-2.5 text-sm text-[#20213A] placeholder:text-[#20213A]/35 outline-none focus:bg-white transition-colors ${fieldErrors.email
                  ? "border-red-300 focus:border-red-400"
                  : "border-[#7C3AED]/15 focus:border-[#7C3AED]/40"
                  }`}
              />
            </div>
            {fieldErrors.email && (
              <p className="mt-1 text-xs text-red-600 font-medium flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                {fieldErrors.email}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block text-xs font-semibold text-[#20213A]/60 uppercase tracking-wider mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7C3AED]/70" />
              <input
                id="auth-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password)
                    setFieldErrors((p) => ({ ...p, password: undefined }));
                }}
                placeholder="At least 8 characters"
                autoComplete={isLogin ? "current-password" : "new-password"}
                className={`w-full rounded-xl border bg-[#F3EEFF] pl-10 pr-11 py-2.5 text-sm text-[#20213A] placeholder:text-[#20213A]/35 outline-none focus:bg-white transition-colors ${fieldErrors.password
                  ? "border-red-300 focus:border-red-400"
                  : "border-[#7C3AED]/15 focus:border-[#7C3AED]/40"
                  }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-white hover:bg-[#7C3AED]/10 text-[#20213A]/50 hover:text-[#7C3AED] flex items-center justify-center transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {fieldErrors.password && (
              <p className="mt-1 text-xs text-red-600 font-medium flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                {fieldErrors.password}
              </p>
            )}
          </div>

          {!isLogin && (
            <div>
              <label
                htmlFor="auth-confirm"
                className="block text-xs font-semibold text-[#20213A]/60 uppercase tracking-wider mb-1.5"
              >
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7C3AED]/70" />
                <input
                  id="auth-confirm"
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (fieldErrors.confirmPassword)
                      setFieldErrors((p) => ({ ...p, confirmPassword: undefined }));
                  }}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  className={`w-full rounded-xl border bg-[#F3EEFF] pl-10 pr-4 py-2.5 text-sm text-[#20213A] placeholder:text-[#20213A]/35 outline-none focus:bg-white transition-colors ${fieldErrors.confirmPassword
                    ? "border-red-300 focus:border-red-400"
                    : "border-[#7C3AED]/15 focus:border-[#7C3AED]/40"
                    }`}
                />
              </div>
              {fieldErrors.confirmPassword && (
                <p className="mt-1 text-xs text-red-600 font-medium flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {fieldErrors.confirmPassword}
                </p>
              )}
            </div>
          )}

          {isLogin && (
            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#20213A]/70 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 accent-[#7C3AED] cursor-pointer"
                />
                Remember me
              </label>
              <button
                type="button"
                onClick={() =>
                  showFeedback(
                    "info",
                    "Password reset requires a backend. No email was sent."
                  )
                }
                className="text-xs font-semibold text-[#7C3AED] hover:text-[#A78BFA] transition-colors"
              >
                Forgot password?
              </button>
            </div>
          )}

          <AnimatePresence mode="wait">
            {feedback && (
              <motion.div
                key="feedback"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className={`flex items-start gap-2 px-3 py-2.5 rounded-xl border ${feedback.type === "error"
                  ? "bg-red-50 border-red-200"
                  : feedback.type === "success"
                    ? "bg-emerald-50 border-emerald-200"
                    : "bg-[#7C3AED]/5 border-[#7C3AED]/20"
                  }`}
              >
                {feedback.type === "error" ? (
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                ) : feedback.type === "success" ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-[#7C3AED] shrink-0 mt-0.5" />
                )}
                <p
                  className={`text-xs font-medium ${feedback.type === "error"
                    ? "text-red-800"
                    : feedback.type === "success"
                      ? "text-emerald-800"
                      : "text-[#20213A]/80"
                    }`}
                >
                  {feedback.text}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] text-white text-sm font-semibold shadow-lg shadow-[#7C3AED]/30 hover:shadow-[#7C3AED]/50 transition-shadow disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {isLogin ? "Signing in..." : "Creating account..."}
              </>
            ) : (
              <>
                {isLogin ? (
                  <>
                    <Lock className="w-4 h-4" />
                    Sign In
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Create Account
                  </>
                )}
              </>
            )}
          </button>

          <div className="text-center text-xs text-[#20213A]/60 pt-1">
            {isLogin ? (
              <>
                Don't have an account?{" "}
                <button
                  type="button"
                  onClick={() => onSwitch?.("signup")}
                  className="font-semibold text-[#7C3AED] hover:text-[#A78BFA] transition-colors"
                >
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => onSwitch?.("login")}
                  className="font-semibold text-[#7C3AED] hover:text-[#A78BFA] transition-colors"
                >
                  Login
                </button>
              </>
            )}
          </div>
        </form>

        <div className="px-6 pb-5">
          <div className="flex items-start gap-2 px-3 py-2.5 rounded-xl bg-[#F3EEFF] border border-[#7C3AED]/10">
            <AlertCircle className="w-3.5 h-3.5 text-[#7C3AED] shrink-0 mt-0.5" />
            <p className="text-[11px] text-[#20213A]/60 leading-relaxed">
              <strong className="text-[#20213A]">Secure Authentication:</strong>{" "}
              Your account is protected by Supabase Authentication.
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  HERO BACKGROUND                                                    */
/* ------------------------------------------------------------------ */

function HeroBackground() {
  const reduced = usePrefersReducedMotion();

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
      <div className="absolute inset-0 bg-gradient-to-b from-[#F3EEFF] via-white to-white" />

      <motion.div
        animate={reduced ? {} : { x: [0, 40, 0], y: [0, -30, 0], scale: [1, 1.1, 1] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-32 -left-32 w-[560px] h-[560px] rounded-full bg-gradient-to-br from-[#7C3AED]/25 to-[#A78BFA]/10 blur-3xl"
      />
      <motion.div
        animate={reduced ? {} : { x: [0, -40, 0], y: [0, 30, 0], scale: [1, 1.15, 1] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-20 -right-32 w-[640px] h-[640px] rounded-full bg-gradient-to-br from-[#A78BFA]/25 to-[#C4B5FD]/10 blur-3xl"
      />
      <motion.div
        animate={reduced ? {} : { scale: [1, 1.15, 1], opacity: [0.4, 0.7, 0.4] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-0 left-1/3 w-[480px] h-[480px] rounded-full bg-[#7C3AED]/10 blur-3xl"
      />

      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "linear-gradient(#7C3AED 1px, transparent 1px), linear-gradient(90deg, #7C3AED 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage: "radial-gradient(ellipse at center, black 15%, transparent 65%)",
          WebkitMaskImage: "radial-gradient(ellipse at center, black 15%, transparent 65%)",
        }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  HERO                                                               */
/* ------------------------------------------------------------------ */

function Hero({ searchQuery, setSearchQuery, onSearchSubmit, onOpenSignup }) {
  const inputRef = useRef(null);
  const reduced = usePrefersReducedMotion();

  const scrollToTools = () => {
    const el = document.getElementById("tools");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section id="home" className="relative pt-28 lg:pt-36 pb-16 lg:pb-24 overflow-hidden">
      <HeroBackground />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-10 lg:gap-12 items-center">
          {/* LEFT: Copy */}
          <div className="text-center lg:text-left">
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/70 backdrop-blur-md border border-[#7C3AED]/15 shadow-sm mb-6"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#7C3AED] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#7C3AED]" />
              </span>
              <span className="text-xs sm:text-sm font-semibold text-[#20213A]/80">
                13+ Premium Tools · 100% Free · Privacy First
              </span>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={1}
              className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold tracking-tight leading-[1.05] text-[#20213A]"
            >
              Your Digital World,{" "}
              <span className="relative inline-block">
                <span className="bg-gradient-to-r from-[#7C3AED] via-[#A78BFA] to-[#C4B5FD] bg-clip-text text-transparent">
                  Simplified.
                </span>
                <motion.svg
                  viewBox="0 0 300 12"
                  className="absolute -bottom-2 left-0 w-full h-3"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 1.2, delay: 0.8, ease: "easeInOut" }}
                >
                  <path
                    d="M2 8 Q 75 2, 150 7 T 298 6"
                    stroke="#A78BFA"
                    strokeWidth="3"
                    fill="none"
                    strokeLinecap="round"
                  />
                </motion.svg>
              </span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={2}
              className="mt-6 text-base sm:text-lg lg:text-xl text-[#20213A]/60 max-w-2xl lg:mx-0 mx-auto leading-relaxed"
            >
              Everything you need to work smarter, create faster and do more.
            </motion.p>

            {/* CTA buttons */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={3}
              className="mt-8 flex flex-col sm:flex-row gap-3 justify-center lg:justify-start"
            >
              <motion.button
                type="button"
                onClick={scrollToTools}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] text-white text-sm font-bold shadow-lg shadow-[#7C3AED]/30 hover:shadow-[#7C3AED]/50 transition-shadow flex items-center justify-center gap-2"
              >
                Explore Tools
                <ArrowRight className="w-4 h-4" />
              </motion.button>
              <motion.button
                type="button"
                onClick={onOpenSignup}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="px-7 py-3.5 rounded-xl bg-white text-[#20213A] text-sm font-bold border border-[#7C3AED]/15 hover:border-[#7C3AED]/30 hover:shadow-md hover:shadow-[#7C3AED]/10 transition-all flex items-center justify-center gap-2"
              >
                Get Started
              </motion.button>
            </motion.div>

            {/* Search bar */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={4}
              className="mt-8 max-w-2xl lg:mx-0 mx-auto"
            >
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onSearchSubmit?.();
                }}
                className="relative group"
              >
                <div className="absolute -inset-1 bg-gradient-to-r from-[#7C3AED]/30 via-[#A78BFA]/30 to-[#C4B5FD]/30 rounded-2xl blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-500" />
                <div className="relative flex items-center bg-white rounded-2xl shadow-[0_8px_40px_-12px_rgba(124,58,237,0.25)] border border-[#7C3AED]/10 px-4 sm:px-5 py-3 sm:py-4">
                  <Search className="w-5 h-5 text-[#7C3AED] shrink-0" />
                  <input
                    ref={inputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search for tools, converters, generators..."
                    className="flex-1 bg-transparent px-3 sm:px-4 text-sm sm:text-base text-[#20213A] placeholder:text-[#20213A]/40 outline-none"
                    aria-label="Search tools"
                  />
                  <kbd className="hidden sm:flex items-center gap-0.5 px-2 py-1 rounded-lg bg-[#F3EEFF] border border-[#7C3AED]/15 text-[10px] font-semibold text-[#20213A]/50">
                    <Command className="w-3 h-3" /> K
                  </kbd>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    type="submit"
                    className="ml-2 sm:ml-3 px-4 sm:px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] text-white text-sm font-semibold shadow-lg shadow-[#7C3AED]/30 hover:shadow-[#7C3AED]/50 transition-shadow flex items-center gap-1.5"
                  >
                    <span className="hidden sm:inline">Search</span>
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </div>
              </form>

              <div className="mt-3 flex flex-wrap items-center justify-center lg:justify-start gap-2">
                <span className="text-xs font-medium text-[#20213A]/40">Popular:</span>
                {POPULAR_SEARCHES.map((term) => (
                  <button
                    key={term}
                    onClick={() => {
                      setSearchQuery(term);
                      onSearchSubmit?.();
                    }}
                    className="px-3 py-1 rounded-full text-xs font-medium text-[#7C3AED] bg-[#7C3AED]/8 hover:bg-[#7C3AED]/15 transition-colors border border-[#7C3AED]/10"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </motion.div>
          </div>

          {/* RIGHT: Floating glassmorphism UI cluster */}
          <div className="relative h-[420px] sm:h-[460px] lg:h-[520px] hidden sm:block">
            <motion.div
              initial={{ opacity: 0, y: 30, rotate: -2 }}
              animate={
                reduced
                  ? { opacity: 1, y: 0, rotate: -2 }
                  : { opacity: 1, y: [0, -12, 0], rotate: [-2, -1, -2] }
              }
              transition={{
                duration: 0.8,
                delay: 0.2,
                ease: [0.22, 1, 0.36, 1],
                ...(reduced ? {} : { repeat: Infinity, repeatDuration: 8 }),
              }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] sm:w-[360px] rounded-3xl bg-white/70 backdrop-blur-2xl border border-white/60 shadow-[0_30px_80px_-20px_rgba(124,58,237,0.35)] p-6"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#A78BFA] flex items-center justify-center shadow-lg shadow-[#7C3AED]/30">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#7C3AED] uppercase tracking-wider">
                    AI Powered
                  </p>
                  <p className="text-sm font-bold text-[#20213A]">
                    Auto Reel Maker
                  </p>
                </div>
              </div>
              <div className="space-y-2.5">
                {[
                  { label: "Smart clip selection", value: "Ready" },
                  { label: "Vertical video format", value: "9:16" },
                  { label: "Video export", value: "MP4" },
                ].map((row, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-white/80 border border-[#7C3AED]/8"
                  >
                    <span className="text-xs font-medium text-[#20213A]/60">
                      {row.label}
                    </span>
                    <span className="text-xs font-bold text-[#7C3AED]">
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Floating badge — top right */}
            <motion.div
              initial={{ opacity: 0, y: -20, x: 20 }}
              animate={{ opacity: 1, y: 0, x: 0 }}
              transition={{ duration: 0.8, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="absolute top-6 right-2 sm:right-6 flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/80 backdrop-blur-xl border border-white/60 shadow-[0_12px_40px_-12px_rgba(124,58,237,0.3)]"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#7C3AED] to-[#A78BFA] flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-[10px] font-semibold text-[#20213A]/50 uppercase tracking-wider">
                  Trusted by
                </p>
                <p className="text-sm font-bold text-[#20213A]">50K+ users</p>
              </div>
            </motion.div>

            {/* Floating pill — bottom left */}
            <motion.div
              initial={{ opacity: 0, y: 20, x: -20 }}
              animate={{ opacity: 1, y: 0, x: 0 }}
              transition={{ duration: 0.8, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="absolute bottom-6 left-2 sm:left-6 flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/80 backdrop-blur-xl border border-white/60 shadow-[0_12px_40px_-12px_rgba(124,58,237,0.3)]"
            >
              <Shield className="w-4 h-4 text-[#7C3AED]" />
              <span className="text-xs font-bold text-[#20213A]">
                Privacy First · Local Processing
              </span>
            </motion.div>

            {/* Decorative sparkle */}
            <motion.div
              animate={reduced ? {} : { scale: [1, 1.2, 1], opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-20 left-2 sm:left-6 w-12 h-12 rounded-2xl bg-gradient-to-br from-[#7C3AED]/20 to-[#A78BFA]/20 backdrop-blur-sm border border-white/40 flex items-center justify-center"
            >
              <Zap className="w-5 h-5 text-[#7C3AED]" />
            </motion.div>
          </div>
        </div>

        {/* Stats row — full width */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={5}
          className="mt-16 grid grid-cols-3 gap-4 sm:gap-8 max-w-3xl mx-auto"
        >
          {[
            { icon: Zap, value: "13+", label: "Smart Tools" },
            { icon: Layers, value: "All-in-One", label: "One Workspace" },
            { icon: Shield, value: "Privacy", label: "User Focused" },
          ].map((s) => (
            <div key={s.label} className="flex flex-col items-center text-center">
              <div className="w-11 h-11 rounded-xl bg-[#7C3AED]/10 flex items-center justify-center mb-2">
                <s.icon className="w-5 h-5 text-[#7C3AED]" />
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-[#20213A]">
                {s.value}
              </div>
              <div className="text-xs sm:text-sm text-[#20213A]/50">{s.label}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  CUSTOM CURSOR (upgraded — dot + ring + variants + reduced-motion)  */
/* ------------------------------------------------------------------ */

function CustomCursor() {
  const [position, setPosition] = useState({ x: -100, y: -100 });
  const [variant, setVariant] = useState("default"); // default | hover | text
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return;

    const isDesktop = window.matchMedia("(pointer: fine)").matches;
    if (!isDesktop) return;

    const handleMouseMove = (e) => {
      setPosition({ x: e.clientX, y: e.clientY });
      setVisible(true);

      const target = e.target;
      if (!(target instanceof Element)) return;

      const isText =
        target.closest("input, textarea, [contenteditable='true']") &&
        !target.closest("button, a");

      const isInteractive = target.closest(
        "button, a, [role='button'], input[type='submit'], summary, label[for], input[type='checkbox'], input[type='radio'], input[type='file']"
      );

      if (isText) setVariant("text");
      else if (isInteractive) setVariant("hover");
      else setVariant("default");
    };

    const handleMouseLeave = () => setVisible(false);
    const handleMouseEnter = () => setVisible(true);
    const handleMouseDown = () => setPressed(true);
    const handleMouseUp = () => setPressed(false);

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mouseenter", handleMouseEnter);
    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mouseup", handleMouseUp);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("mouseenter", handleMouseEnter);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [reduced]);

  if (reduced) return null;

  const sizeByVariant = {
    default: 22,
    hover: 40,
    text: 16,
  };
  const size = sizeByVariant[variant];

  return (
    <div
      className="hidden md:block fixed top-0 left-0 pointer-events-none z-[9999]"
      style={{
        transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
        opacity: visible ? 1 : 0,
        transition: "opacity 0.2s ease",
      }}
      aria-hidden="true"
    >
      {/* Outer ring */}
      <div
        className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition-all duration-200 ease-out"
        style={{
          width: size,
          height: size,
          borderColor: variant === "hover" ? "#7C3AED" : "rgba(124,58,237,0.55)",
          backgroundColor:
            variant === "hover"
              ? "rgba(124,58,237,0.12)"
              : "rgba(124,58,237,0.04)",
          boxShadow:
            variant === "hover"
              ? "0 0 24px 2px rgba(124,58,237,0.4)"
              : "0 0 16px 0px rgba(124,58,237,0.25)",
          transform: `translate(-50%, -50%) scale(${pressed ? 0.85 : 1})`,
        }}
      />

      {/* Center dot */}
      <div
        className="absolute -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#7C3AED] transition-transform duration-150 ease-out"
        style={{
          transform: `translate(-50%, -50%) scale(${variant === "hover" ? 1.5 : pressed ? 2 : 1
            })`,
          boxShadow: "0 0 10px 2px rgba(124,58,237,0.6)",
        }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  VIDEO SHOWCASE (with loading + graceful fallback)                  */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/*  VIDEO SHOWCASE — premium redesign                                  */
/*  Preserves: autoPlay / muted / loop / playsInline, onLoadedData,    */
/*  onCanPlay, onError, /nexora-promo.mp4, videoReady + videoError     */
/*  Adds: real play/pause toggle button (videoRef), richer framing     */
/* ------------------------------------------------------------------ */

function VideoShowcase() {
  const [videoError, setVideoError] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const videoRef = useRef(null);
  const reduced = usePrefersReducedMotion();

  const handleTogglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().then(() => setIsPlaying(true)).catch(() => { });
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  return (
    <section className="relative py-20 lg:py-28 overflow-hidden">
      {/* --------------------------------------------------------------
          Layered lavender background — soft, premium, not cluttered
          -------------------------------------------------------------- */}
      <div className="absolute inset-0 bg-gradient-to-b from-white via-[#F3EEFF] to-white" />
      <motion.div
        animate={reduced ? {} : { scale: [1, 1.15, 1], opacity: [0.35, 0.55, 0.35] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] rounded-full bg-gradient-to-br from-[#7C3AED]/10 via-[#A78BFA]/10 to-transparent blur-3xl pointer-events-none"
      />
      <div
        className="absolute inset-0 opacity-[0.25] pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(#7C3AED 1px, transparent 1px)",
          backgroundSize: "32px 32px",
          maskImage: "radial-gradient(ellipse at center, black 10%, transparent 60%)",
          WebkitMaskImage: "radial-gradient(ellipse at center, black 10%, transparent 60%)",
        }}
      />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* --------------------------------------------------------------
            Header — eyebrow + headline + subtitle
            -------------------------------------------------------------- */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="text-center mb-12 lg:mb-16"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-sm border border-[#7C3AED]/15 shadow-sm mb-5">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#7C3AED] opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#7C3AED]" />
            </span>
            <Play className="w-3 h-3 text-[#7C3AED]" />
            <span className="text-[11px] sm:text-xs font-semibold text-[#7C3AED] uppercase tracking-wider">
              See NEXORA in action
            </span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold tracking-tight text-[#20213A] mb-5 leading-[1.1]">
            Built for{" "}
            <span className="relative inline-block">
              <span className="bg-gradient-to-r from-[#7C3AED] via-[#A78BFA] to-[#C4B5FD] bg-clip-text text-transparent">
                modern creators
              </span>
              <motion.svg
                viewBox="0 0 300 12"
                className="absolute -bottom-1 left-0 w-full h-2.5"
                initial={{ pathLength: 0, opacity: 0 }}
                whileInView={{ pathLength: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.1, ease: "easeInOut" }}
              >
                <path
                  d="M2 8 Q 75 2, 150 7 T 298 6"
                  stroke="#A78BFA"
                  strokeWidth="3"
                  fill="none"
                  strokeLinecap="round"
                />
              </motion.svg>
            </span>
          </h2>

          <p className="text-base sm:text-lg text-[#20213A]/55 max-w-2xl mx-auto leading-relaxed">
            Watch how NEXORA brings your favorite tools together in one fast,
            private, beautifully crafted workspace.
          </p>
        </motion.div>

        {/* --------------------------------------------------------------
            Video frame — large, cinematic, glassmorphism
            -------------------------------------------------------------- */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="relative max-w-5xl mx-auto"
        >
          {/* Glow halo behind frame */}
          <div className="absolute -inset-8 bg-gradient-to-r from-[#7C3AED]/30 via-[#A78BFA]/30 to-[#C4B5FD]/30 rounded-[2.5rem] blur-3xl opacity-70 pointer-events-none" />

          {/* Outer glass ring */}
          <div className="relative rounded-[2rem] p-1.5 sm:p-2 bg-gradient-to-br from-white/90 via-[#F3EEFF]/80 to-white/90 backdrop-blur-2xl shadow-[0_40px_100px_-30px_rgba(124,58,237,0.45)] border border-white/70">
            {/* Inner frame */}
            <div className="relative rounded-[1.5rem] overflow-hidden bg-white/80 border border-white/60">
              {/* Browser chrome */}
              <div className="flex items-center gap-3 px-4 sm:px-5 py-3 sm:py-3.5 bg-gradient-to-b from-white/90 to-[#F3EEFF]/70 border-b border-[#7C3AED]/8">
                <div className="flex items-center gap-1.5 shrink-0">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]" />
                  <div className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]" />
                  <div className="w-2.5 h-2.5 rounded-full bg-[#28C840]" />
                </div>

                <div className="flex-1 mx-2 sm:mx-4 min-w-0">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/90 border border-[#7C3AED]/10">
                    <Lock className="w-3 h-3 text-[#7C3AED]/60 shrink-0" />
                    <span className="text-[11px] sm:text-xs font-medium text-[#20213A]/55 truncate font-mono">
                      nexora.app / showcase
                    </span>
                  </div>
                </div>

                <div className="hidden sm:flex items-center gap-2 shrink-0">
                  <span className="text-[10px] font-semibold text-[#7C3AED]/70 uppercase tracking-wider">
                    Live preview
                  </span>
                </div>
              </div>

              {/* Video canvas */}
              <div className="relative aspect-video bg-gradient-to-br from-[#F3EEFF] via-white to-[#F3EEFF] overflow-hidden">
                {!videoError ? (
                  <>
                    <video
                      ref={videoRef}
                      className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${videoReady ? "opacity-100" : "opacity-0"
                        }`}
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="auto"
                      onLoadedData={() => setVideoReady(true)}
                      onCanPlay={() => setVideoReady(true)}
                      onError={() => setVideoError(true)}
                      onPlay={() => setIsPlaying(true)}
                      onPause={() => setIsPlaying(false)}
                    >
                      <source src="/nexora-promo.mp4" type="video/mp4" />
                      Your browser does not support HTML video.
                    </video>

                    {/* Loading shimmer */}
                    {!videoReady && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="flex flex-col items-center gap-4 text-center">
                          <div className="relative">
                            <div className="w-16 h-16 rounded-2xl bg-white/80 backdrop-blur-sm border border-[#7C3AED]/15 flex items-center justify-center shadow-lg shadow-[#7C3AED]/20">
                              <Loader2 className="w-8 h-8 text-[#7C3AED] animate-spin" />
                            </div>
                            <div className="absolute inset-0 rounded-2xl bg-[#7C3AED]/20 blur-xl -z-10 animate-pulse" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-[#20213A]">
                              Preparing showcase video
                            </p>
                            <p className="text-xs text-[#20213A]/50 mt-1">
                              Streaming from your device
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Custom floating play/pause toggle — appears on hover */}
                    {videoReady && (
                      <motion.button
                        type="button"
                        onClick={handleTogglePlay}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.92 }}
                        className="group absolute bottom-5 right-5 w-12 h-12 rounded-full bg-white/90 backdrop-blur-md border border-white/70 shadow-[0_12px_40px_-12px_rgba(124,58,237,0.5)] flex items-center justify-center transition-all duration-200 opacity-0 hover:opacity-100 focus:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]/40"
                        aria-label={isPlaying ? "Pause video" : "Play video"}
                        style={{ opacity: 1 }}
                      >
                        {isPlaying ? (
                          <span className="flex items-center gap-0.5">
                            <span className="w-1 h-4 rounded-sm bg-[#7C3AED]" />
                            <span className="w-1 h-4 rounded-sm bg-[#7C3AED]" />
                          </span>
                        ) : (
                          <Play className="w-5 h-5 text-[#7C3AED] ml-0.5" fill="#7C3AED" />
                        )}
                      </motion.button>
                    )}
                  </>
                ) : (
                  /* Fallback */
                  <div className="absolute inset-0 flex items-center justify-center px-6">
                    <div className="flex flex-col items-center gap-4 text-center max-w-md">
                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#7C3AED] to-[#A78BFA] flex items-center justify-center shadow-lg shadow-[#7C3AED]/30">
                        <Video className="w-8 h-8 text-white" />
                      </div>
                      <div>
                        <p className="text-base font-bold text-[#20213A]">
                          Showcase video unavailable
                        </p>
                        <p className="text-sm text-[#20213A]/55 mt-1">
                          The promotional video could not be loaded. Make sure{" "}
                          <code className="text-[#7C3AED] font-mono text-xs bg-[#F3EEFF] px-1.5 py-0.5 rounded">
                            public/nexora-promo.mp4
                          </code>{" "}
                          exists and uses a browser-compatible MP4 codec (H.264).
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Soft bottom vignette for premium depth */}
                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#20213A]/30 via-[#20213A]/10 to-transparent pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Floating decorative orbs — subtle, not distracting */}
          <motion.div
            animate={reduced ? {} : { y: [0, -8, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="hidden lg:block absolute -top-6 -left-6 w-20 h-20 rounded-2xl bg-white/70 backdrop-blur-xl border border-white/70 shadow-[0_12px_40px_-12px_rgba(124,58,237,0.35)] pointer-events-none"
          >
            <div className="w-full h-full flex items-center justify-center">
              <Play className="w-6 h-6 text-[#7C3AED]" />
            </div>
          </motion.div>

          <motion.div
            animate={reduced ? {} : { y: [0, 8, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
            className="hidden lg:block absolute -bottom-6 -right-6 w-20 h-20 rounded-2xl bg-gradient-to-br from-[#7C3AED] to-[#A78BFA] shadow-[0_12px_40px_-12px_rgba(124,58,237,0.5)] pointer-events-none flex items-center justify-center"
          >
            <Sparkles className="w-7 h-7 text-white" />
          </motion.div>
        </motion.div>

        {/* Caption row */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 mt-8 text-xs text-[#20213A]/45"
        >
          <span className="inline-flex items-center gap-1.5">
            <Play className="w-3 h-3 text-[#7C3AED]" />
            Autoplay
          </span>
          <span className="w-1 h-1 rounded-full bg-[#7C3AED]/30" />
          <span>Muted</span>
          <span className="w-1 h-1 rounded-full bg-[#7C3AED]/30" />
          <span>Looping preview</span>
        </motion.div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  CATEGORIES                                                         */
/* ------------------------------------------------------------------ */

function CategorySection({ activeCategory, setActiveCategory }) {
  return (
    <section id="categories" className="relative py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="flex flex-wrap items-center justify-center gap-3"
        >
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = activeCategory === cat.id;
            return (
              <motion.button
                key={cat.id}
                variants={fadeUp}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 border ${active
                  ? "bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] text-white border-transparent shadow-lg shadow-[#7C3AED]/30"
                  : "bg-white text-[#20213A]/70 border-[#7C3AED]/10 hover:border-[#7C3AED]/30 hover:text-[#7C3AED] hover:shadow-md hover:shadow-[#7C3AED]/10"
                  }`}
              >
                <Icon className="w-4 h-4" style={{ color: active ? "#fff" : cat.color }} />
                {cat.name}
              </motion.button>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  TOOL CARD                                                          */
/* ------------------------------------------------------------------ */

function ToolCard({ tool, index, onOpen }) {
  const Icon = tool.icon;

  const handleCardClick = () => {
    onOpen?.(tool);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleCardClick();
    }
  };

  return (
    <motion.div
      variants={fadeUp}
      custom={index}
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      onClick={handleCardClick}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      aria-label={`Open ${tool.name}`}
      className="group relative bg-white rounded-2xl p-6 border border-[#7C3AED]/10 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.12)] hover:shadow-[0_16px_48px_-12px_rgba(124,58,237,0.28)] hover:border-[#7C3AED]/25 transition-all duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]/40"
    >
      {tool.popular && (
        <div className="absolute top-4 right-4 px-2 py-0.5 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] text-[10px] font-bold text-white uppercase tracking-wider">
          Popular
        </div>
      )}

      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
        style={{ backgroundColor: `${tool.color}15` }}
      >
        <Icon className="w-6 h-6" style={{ color: tool.color }} strokeWidth={2.2} />
      </div>

      <div className="mb-2">
        <span
          className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md"
          style={{ backgroundColor: `${tool.color}12`, color: tool.color }}
        >
          {tool.category}
        </span>
      </div>

      <h3 className="text-lg font-bold text-[#20213A] mb-2 group-hover:text-[#7C3AED] transition-colors">
        {tool.name}
      </h3>

      <p className="text-sm text-[#20213A]/55 leading-relaxed mb-4 line-clamp-2">
        {tool.description}
      </p>

      <div className="flex flex-wrap gap-1.5 mb-5">
        {tool.tags.map((tag) => (
          <span
            key={tag}
            className="px-2 py-0.5 rounded-md bg-[#F3EEFF] text-[10px] font-medium text-[#20213A]/50"
          >
            {tag}
          </span>
        ))}
      </div>

      <motion.button
        whileHover={{ x: 4 }}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          handleCardClick();
        }}
        className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#F3EEFF] hover:bg-gradient-to-r hover:from-[#7C3AED] hover:to-[#A78BFA] text-[#7C3AED] hover:text-white text-sm font-semibold transition-all duration-300 group/btn"
      >
        <span>Open Tool</span>
        <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
      </motion.button>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  TOOLS SECTION                                                      */
/* ------------------------------------------------------------------ */

function ToolsSection({ filteredTools, activeCategory, onOpenTool }) {
  return (
    <section id="tools" className="relative py-12 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="text-center mb-12"
        >
          <SectionEyebrow icon={Wand2}>Explore Tools</SectionEyebrow>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#20213A] mb-4">
            {activeCategory === "all"
              ? "Powerful tools for every task"
              : `${CATEGORIES.find((c) => c.id === activeCategory)?.name} Tools`}
          </h2>
          <p className="text-base sm:text-lg text-[#20213A]/55 max-w-2xl mx-auto">
            {activeCategory === "all"
              ? "Discover a curated collection of premium tools designed to boost your productivity."
              : `Browse our ${CATEGORIES.find((c) => c.id === activeCategory)?.name.toLowerCase()} tools and find exactly what you need.`}
          </p>
        </motion.div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory}
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredTools.map((tool, i) => (
              <ToolCard
                key={tool.id}
                tool={tool}
                index={i}
                onOpen={onOpenTool}
              />
            ))}
          </motion.div>
        </AnimatePresence>

        {filteredTools.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="w-16 h-16 rounded-2xl bg-[#7C3AED]/10 flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-[#7C3AED]" />
            </div>
            <h3 className="text-xl font-bold text-[#20213A] mb-2">No tools found</h3>
            <p className="text-sm text-[#20213A]/50">
              Try adjusting your search or selecting a different category.
            </p>
          </motion.div>
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  ABOUT                                                              */
/* ------------------------------------------------------------------ */

function AboutSection() {
  const scrollToTools = () => {
    const toolsSection = document.getElementById("tools");
    if (toolsSection) {
      toolsSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const features = [
    {
      icon: Shield,
      title: "Privacy First",
      description:
        "All tools run locally in your browser. Your data never leaves your device.",
      color: "#7C3AED",
    },
    {
      icon: Zap,
      title: "Lightning Fast",
      description:
        "Optimized for speed with instant results. No waiting, no loading screens.",
      color: "#A78BFA",
    },
    {
      icon: Heart,
      title: "Always Free",
      description:
        "Premium quality tools without subscriptions, paywalls, or hidden fees.",
      color: "#55C7E8",
    },
    {
      icon: Layers,
      title: "Unified Workspace",
      description:
        "Everything you need in one place. No more switching between tabs.",
      color: "#C4B5FD",
    },
  ];

  return (
    <section id="about" className="relative py-16 lg:py-24 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#F3EEFF]/60 to-transparent pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
          >
            <SectionEyebrow icon={Star}>About NEXORA</SectionEyebrow>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#20213A] mb-6">
              Built for creators,{" "}
              <span className="bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] bg-clip-text text-transparent">
                loved by developers
              </span>
            </h2>
            <p className="text-base sm:text-lg text-[#20213A]/60 leading-relaxed mb-6">
              NEXORA was born from a simple idea: everyone deserves access to
              professional-grade tools without the complexity or cost. We've
              combined the most useful utilities into one elegant, fast, and
              privacy-focused platform.
            </p>
            <p className="text-base text-[#20213A]/50 leading-relaxed mb-8">
              Whether you're a developer debugging JSON, a designer crafting
              palettes, or someone who just needs a quick QR code — NEXORA has
              you covered.
            </p>

            <div className="flex flex-wrap gap-3">
              <motion.button
                type="button"
                onClick={scrollToTools}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] text-white text-sm font-semibold shadow-lg shadow-[#7C3AED]/30 hover:shadow-[#7C3AED]/50 transition-shadow flex items-center gap-2"
              >
                Explore Tools
                <ArrowRight className="w-4 h-4" />
              </motion.button>
              <motion.button
                type="button"
                onClick={() =>
                  window.open(
                    "https://github.com/your-username",
                    "_blank",
                    "noopener,noreferrer"
                  )
                }
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="px-6 py-3 rounded-xl bg-white text-[#20213A] text-sm font-semibold border border-[#7C3AED]/15 hover:border-[#7C3AED]/30 hover:shadow-md hover:shadow-[#7C3AED]/10 transition-all flex items-center gap-2"
              >
                <Code className="w-4 h-4" />
                View on GitHub
              </motion.button>
            </div>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div
                  key={f.title}
                  variants={fadeUp}
                  custom={i}
                  whileHover={{ y: -4 }}
                  className="bg-white rounded-2xl p-5 border border-[#7C3AED]/8 shadow-[0_4px_20px_-8px_rgba(124,58,237,0.12)] hover:shadow-[0_12px_36px_-8px_rgba(124,58,237,0.22)] transition-all duration-300"
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                    style={{ backgroundColor: `${f.color}15` }}
                  >
                    <Icon className="w-5 h-5" style={{ color: f.color }} />
                  </div>
                  <h3 className="text-base font-bold text-[#20213A] mb-1.5">{f.title}</h3>
                  <p className="text-sm text-[#20213A]/55 leading-relaxed">{f.description}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  CTA                                                                */
/* ------------------------------------------------------------------ */

function CTASection() {
  const scrollToTools = () => {
    const toolsSection = document.getElementById("tools");
    if (toolsSection) {
      toolsSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section className="relative py-16 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#7C3AED] via-[#8B5CF6] to-[#A78BFA] p-8 sm:p-12 lg:p-16 text-center"
        >
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-white/10 blur-2xl" />
            <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-[#C4B5FD]/30 blur-2xl" />
            <div
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage:
                  "radial-gradient(circle, white 1px, transparent 1px)",
                backgroundSize: "32px 32px",
              }}
            />
          </div>

          <div className="relative">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white mb-4">
              Ready to supercharge your workflow?
            </h2>
            <p className="text-base sm:text-lg text-white/80 max-w-2xl mx-auto mb-8">
              Join thousands of users who trust NEXORA for their daily tasks.
              No sign-up required — just start using tools instantly.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <motion.button
                type="button"
                onClick={scrollToTools}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-white text-[#7C3AED] text-sm font-bold shadow-xl shadow-black/10 hover:shadow-black/20 transition-shadow flex items-center justify-center gap-2"
              >
                Get Started Free
                <ArrowRight className="w-4 h-4" />
              </motion.button>
              <motion.button
                type="button"
                onClick={scrollToTools}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-white/15 backdrop-blur-sm text-white text-sm font-semibold border border-white/25 hover:bg-white/25 transition-colors"
              >
                Browse All Tools
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  FOOTER                                                             */
/* ------------------------------------------------------------------ */

function Footer() {
  const footerLinks = {
    Product: ["All Tools", "Categories", "Pricing", "Changelog"],
    Company: ["About", "Blog", "Careers", "Contact"],
    Resources: ["Documentation", "API", "Community", "Support"],
    Legal: ["Privacy Policy", "Terms of Service", "Cookie Policy", "Licenses"],
  };

  return (
    <footer className="relative bg-white border-t border-[#7C3AED]/8 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8 mb-12">
          <div className="col-span-2">
            <Logo />
            <p className="mt-4 text-sm text-[#20213A]/50 leading-relaxed max-w-xs">
              Premium all-in-one smart platform for developers, designers, and
              creators. Fast, free, and privacy-first.
            </p>
            <div className="flex items-center gap-2 mt-5">
              {[
                { icon: Code, label: "GitHub" },
                { icon: MessageCircle, label: "Twitter" },
                { icon: BriefcaseBusiness, label: "LinkedIn" },
                { icon: Mail, label: "Email" },
              ].map((s) => (
                <a
                  key={s.label}
                  href="#"
                  aria-label={s.label}
                  className="w-9 h-9 rounded-xl bg-[#F3EEFF] flex items-center justify-center text-[#20213A]/50 hover:text-[#7C3AED] hover:bg-[#7C3AED]/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]/40"
                >
                  <s.icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h4 className="text-sm font-bold text-[#20213A] mb-4">{title}</h4>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      className="text-sm text-[#20213A]/50 hover:text-[#7C3AED] transition-colors"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pt-8 border-t border-[#7C3AED]/8 flex flex-col items-center gap-3 text-center sm:flex-row sm:justify-between sm:text-left">
          <p className="text-xs text-[#20213A]/40">
            © 2026 NEXORA. All rights reserved.
          </p>
          <p className="text-xs text-[#20213A]/50 font-medium inline-flex items-center gap-1">
            Created by Brijesh Parmar
            <Heart className="w-3.5 h-3.5 text-[#7C3AED] fill-[#7C3AED]" />
          </p>
        </div>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/*  TOOL VIEW SHELL                                                    */
/* ------------------------------------------------------------------ */

function ToolView({ title, children, onBack }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="min-h-screen bg-white"
    >
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-[#7C3AED]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-[72px] flex items-center justify-between">
          <motion.button
            whileHover={{ x: -3 }}
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F3EEFF] hover:bg-[#7C3AED]/10 text-[#20213A] hover:text-[#7C3AED] text-sm font-semibold transition-colors border border-[#7C3AED]/10"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </motion.button>
          <Logo />
          <div className="w-[140px]" aria-hidden />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <h1 className="sr-only">{title}</h1>
        {children}
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  HOMEPAGE BODY — extracted so it can be rendered on `/` and other  */
/*  non-Learning-Hub URLs, or preserved as a fallback for unknown    */
/*  routes without duplicating the markup.                            */
/* ------------------------------------------------------------------ */

function HomepageBody({
  searchQuery,
  setSearchQuery,
  activeCategory,
  setActiveCategory,
  filteredTools,
  handleSearchSubmit,
  handleOpenTool,
  setAuthModal,
}) {
  return (
    <>
      <main>
        <Hero
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onSearchSubmit={handleSearchSubmit}
          onOpenSignup={() => setAuthModal("signup")}
        />
        <VideoShowcase />
        <CategorySection
          activeCategory={activeCategory}
          setActiveCategory={setActiveCategory}
        />
        <ToolsSection
          filteredTools={filteredTools}
          activeCategory={activeCategory}
          onOpenTool={handleOpenTool}
        />
        <AboutSection />
        <CTASection />
      </main>
      <Footer />
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  MAIN APP — single default export                                   */
/* ------------------------------------------------------------------ */

export default function App() {
  const [activePage, setActivePage] = useState("home");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [activeToolId, setActiveToolId] = useState(null);

  const [authModal, setAuthModal] = useState(null);
  const [user, setUser] = useState(null);
  const [pendingTool, setPendingTool] = useState(null);

  const location = useLocation();
  const navigate = useNavigate();

  /* Identify whether the current URL is a Learning Hub route so the
     homepage sections are not rendered alongside the Learning Hub. */
  const isLearningHubRoute =
    location.pathname === "/learning" ||
    location.pathname.startsWith("/learn/") ||
    location.pathname.startsWith("/course/") ||
    location.pathname.startsWith("/quiz/") ||
    location.pathname.startsWith("/certificate/");

  useEffect(() => {
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        console.error("Session error:", error.message);
        return;
      }

      setUser(data.session?.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const filteredTools = useMemo(() => {
    let result = TOOLS;

    if (activeCategory !== "all") {
      result = result.filter((t) => t.category === activeCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.tags.some((tag) => tag.toLowerCase().includes(q)) ||
          t.category.toLowerCase().includes(q)
      );
    }

    return result;
  }, [searchQuery, activeCategory]);

  const handleSearchSubmit = () => {
    setHasSubmitted(true);
    const el = document.getElementById("tools");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(() => {
    if (searchQuery.trim() && hasSubmitted) {
      setActiveCategory("all");
    }
  }, [searchQuery, hasSubmitted]);

  useEffect(() => {
    if (authModal) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [authModal]);

  useEffect(() => {
    if (user && pendingTool) {
      const tool = pendingTool;

      setPendingTool(null);
      setAuthModal(null);

      if (TOOL_COMPONENTS[tool.id]) {
        setActiveToolId(tool.id);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  }, [user, pendingTool]);

  const handleOpenTool = (tool) => {
    if (!tool) return;

    if (!TOOL_COMPONENTS[tool.id]) {
      console.warn(`No component registered for tool id: ${tool.id}`);
      return;
    }

    setActiveToolId(tool.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBackToHome = () => {
    setActiveToolId(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* ---------------------------------------------------------------- */
  /*  ACTIVE TOOL — takes over the whole screen (unchanged behavior)   */
  /* ---------------------------------------------------------------- */
  if (activeToolId) {
    const ActiveComponent = TOOL_COMPONENTS[activeToolId];
    const activeTool = TOOLS.find((t) => t.id === activeToolId);

    if (!ActiveComponent) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-white p-6">
          <div className="text-center max-w-md">
            <div className="w-16 h-16 rounded-2xl bg-red-100 flex items-center justify-center mx-auto mb-4">
              <ArrowLeft className="w-8 h-8 text-red-600" />
            </div>
            <h1 className="text-xl font-bold text-[#20213A] mb-2">
              Tool not found
            </h1>
            <p className="text-sm text-[#20213A]/60 mb-6">
              The tool "{activeToolId}" is not available.
            </p>
            <button
              type="button"
              onClick={handleBackToHome}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] text-white text-sm font-semibold shadow-lg shadow-[#7C3AED]/30"
            >
              Back to Home
            </button>
          </div>
        </div>
      );
    }

    return (
      <>
        <CustomCursor />

        <ToolView title={activeTool?.name || "Tool"} onBack={handleBackToHome}>
          <ActiveComponent />
        </ToolView>
      </>
    );
  }

  /* ---------------------------------------------------------------- */
  /*  LEARNING HUB ROUTES — full-screen page (no homepage chrome)     */
  /* ---------------------------------------------------------------- */
  if (isLearningHubRoute) {
    return (
      <div className="min-h-screen bg-white text-[#20213A] antialiased selection:bg-[#7C3AED]/20 selection:text-[#20213A]">
        <CustomCursor />

        <Routes>
          <Route path="/learning" element={<LearningHubPage />} />
          <Route path="/learn/:categorySlug" element={<CategoryPage />} />
          <Route path="/course/:courseSlug" element={<CoursePage />} />
          <Route path="/quiz/:courseSlug" element={<QuizPage />} />
          <Route path="/quiz/:courseSlug/final" element={<QuizPage />} />
          <Route path="/certificate/:courseSlug" element={<CertificatePage />} />
        </Routes>
      </div>
    );
  }

  /* ---------------------------------------------------------------- */
  /*  HOMEPAGE (default for `/` and unknown URLs)                     */
  /* ---------------------------------------------------------------- */
  return (
    <div className="min-h-screen bg-white text-[#20213A] antialiased selection:bg-[#7C3AED]/20 selection:text-[#20213A]">
      <CustomCursor />
      <Navbar
        onOpenLogin={() => setAuthModal("login")}
        onOpenSignup={() => setAuthModal("signup")}
        onOpenHome={() => {
          setActivePage("home");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onOpenLearning={() => navigate("/learning")}
      />

      <HomepageBody
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
        filteredTools={filteredTools}
        handleSearchSubmit={handleSearchSubmit}
        handleOpenTool={handleOpenTool}
        setAuthModal={setAuthModal}
      />

      <AnimatePresence>
        {authModal && (
          <AuthModal
            key={authModal}
            mode={authModal}
            onClose={() => setAuthModal(null)}
            onSwitch={(nextMode) => setAuthModal(nextMode)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}