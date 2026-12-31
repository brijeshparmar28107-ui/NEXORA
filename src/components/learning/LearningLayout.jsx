import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    Home,
    BookOpen,
    ArrowLeft,
    Menu,
    X,
    Sparkles,
    GraduationCap,
    Compass,
    ChevronRight,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  PRINT STYLES                                                       */
/*  Hides nav, mobile menu, and footer when printing any page inside.  */
/* ------------------------------------------------------------------ */

function PrintStyles() {
    return (
        <style>{`
            @media print {
                .ll-no-print { display: none !important; }
                .ll-page { background: white !important; }
            }
        `}</style>
    );
}

/* ------------------------------------------------------------------ */
/*  BRAND MARK                                                         */
/* ------------------------------------------------------------------ */

function BrandMark({ to = "/learning", compact = false }) {
    return (
        <Link
            to={to}
            className="group flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]/40 rounded-xl px-1"
            aria-label="NEXORA Learning Hub"
        >
            <div className="relative">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#1E2A5A] via-[#2B3B7C] to-[#7C3AED] flex items-center justify-center shadow-lg shadow-[#1E2A5A]/25 group-hover:shadow-[#7C3AED]/40 transition-shadow duration-300">
                    <GraduationCap
                        className="w-5 h-5 text-white"
                        strokeWidth={2.2}
                    />
                </div>
                <div className="absolute -inset-1 rounded-xl bg-[#7C3AED]/20 blur-lg -z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </div>
            {!compact && (
                <div className="flex flex-col leading-none">
                    <span className="text-lg font-extrabold tracking-tight text-[#1E2A5A]">
                        NEX<span className="text-[#7C3AED]">ORA</span>
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#20213A]/50 mt-0.5">
                        Learning Hub
                    </span>
                </div>
            )}
        </Link>
    );
}

/* ------------------------------------------------------------------ */
/*  DESKTOP NAV LINK                                                   */
/* ------------------------------------------------------------------ */

function NavLink({ to, icon: Icon, children, active }) {
    return (
        <Link
            to={to}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]/40 ${active
                    ? "bg-gradient-to-r from-[#1E2A5A] to-[#2B3B7C] text-white shadow-md shadow-[#1E2A5A]/25"
                    : "text-[#20213A]/70 hover:text-[#7C3AED] hover:bg-[#7C3AED]/8"
                }`}
        >
            {Icon && <Icon className="w-4 h-4" strokeWidth={2.2} />}
            {children}
        </Link>
    );
}

/* ------------------------------------------------------------------ */
/*  MOBILE NAV ITEM                                                    */
/* ------------------------------------------------------------------ */

function MobileNavItem({ to, icon: Icon, children, active, onClick }) {
    return (
        <Link
            to={to}
            onClick={onClick}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${active
                    ? "bg-gradient-to-r from-[#1E2A5A] to-[#2B3B7C] text-white shadow-md shadow-[#1E2A5A]/25"
                    : "text-[#20213A]/80 hover:bg-[#7C3AED]/8 hover:text-[#7C3AED]"
                }`}
        >
            {Icon && <Icon className="w-4 h-4 shrink-0" strokeWidth={2.2} />}
            <span className="flex-1">{children}</span>
            {active && <ChevronRight className="w-4 h-4 shrink-0" />}
        </Link>
    );
}

/* ------------------------------------------------------------------ */
/*  MAIN LAYOUT                                                        */
/* ------------------------------------------------------------------ */

export default function LearningLayout({ children, backTo, backLabel }) {
    const location = useLocation();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    const pathname = location.pathname || "";
    const isHubHome =
        pathname === "/learning" || pathname === "/learning/";
    const isCategory = pathname.startsWith("/learn/");
    const isCourse = pathname.startsWith("/course/");
    const isQuiz = pathname.startsWith("/quiz/");
    const isCertificate = pathname.startsWith("/certificate/");

    /* Close mobile menu when route changes */
    useEffect(() => {
        setMobileOpen(false);
    }, [pathname]);

    /* Escape closes mobile menu */
    useEffect(() => {
        const onKey = (e) => {
            if (e.key === "Escape") setMobileOpen(false);
        };
        if (mobileOpen) {
            window.addEventListener("keydown", onKey);
            return () => window.removeEventListener("keydown", onKey);
        }
    }, [mobileOpen]);

    /* Lock body scroll while mobile menu is open */
    useEffect(() => {
        if (!mobileOpen) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = prev;
        };
    }, [mobileOpen]);

    /* Subtle shadow when scrolled */
    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    /* Optional back button — shown when backTo is passed and we're not on hub home */
    const showBack = Boolean(backTo) && !isHubHome;
    const backText = backLabel || "Back";

    return (
        <div className="ll-page min-h-screen flex flex-col bg-gradient-to-b from-white via-[#F5F3FF] to-white text-[#20213A]">
            <PrintStyles />

            {/* ============================================================ */}
            {/*  SKIP LINK                                                    */}
            {/* ============================================================ */}
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-[#1E2A5A] focus:text-white focus:text-sm focus:font-semibold focus:shadow-lg"
            >
                Skip to main content
            </a>

            {/* ============================================================ */}
            {/*  NAVBAR                                                       */}
            {/* ============================================================ */}
            <header
                className={`ll-no-print sticky top-0 z-40 transition-all duration-300 ${scrolled
                        ? "bg-white/90 backdrop-blur-xl border-b border-[#1E2A5A]/10 shadow-[0_8px_24px_-12px_rgba(30,42,90,0.2)]"
                        : "bg-white/70 backdrop-blur-lg border-b border-transparent"
                    }`}
            >
                <nav
                    className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-[72px] flex items-center justify-between gap-3"
                    aria-label="Learning Hub navigation"
                >
                    {/* Left cluster: brand + optional back button */}
                    <div className="flex items-center gap-3 min-w-0">
                        <BrandMark to="/learning" />

                        {showBack && (
                            <Link
                                to={backTo}
                                className="hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#F3EEFF] hover:bg-[#7C3AED]/10 text-[#20213A] hover:text-[#7C3AED] text-sm font-semibold transition-colors border border-[#7C3AED]/10"
                            >
                                <ArrowLeft className="w-4 h-4" />
                                <span className="max-w-[160px] truncate">
                                    {backText}
                                </span>
                            </Link>
                        )}
                    </div>

                    {/* Center: desktop nav links */}
                    <div className="hidden md:flex items-center gap-1">
                        <NavLink
                            to="/learning"
                            icon={BookOpen}
                            active={isHubHome}
                        >
                            Learning Home
                        </NavLink>
                        <NavLink
                            to="/"
                            icon={Home}
                            active={false}
                        >
                            Home
                        </NavLink>
                    </div>

                    {/* Right: mobile toggle */}
                    <div className="flex items-center gap-2">
                        {/* Small quick-back button on mobile when backTo is provided */}
                        {showBack && (
                            <Link
                                to={backTo}
                                className="sm:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F3EEFF] text-[#20213A] text-xs font-semibold border border-[#7C3AED]/10"
                                aria-label={backText}
                            >
                                <ArrowLeft className="w-4 h-4" />
                            </Link>
                        )}

                        <button
                            type="button"
                            onClick={() => setMobileOpen((v) => !v)}
                            className="md:hidden w-10 h-10 rounded-xl flex items-center justify-center text-[#20213A] hover:bg-[#7C3AED]/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]/40"
                            aria-label={
                                mobileOpen
                                    ? "Close menu"
                                    : "Open menu"
                            }
                            aria-expanded={mobileOpen}
                            aria-controls="learning-mobile-menu"
                        >
                            {mobileOpen ? (
                                <X className="w-5 h-5" />
                            ) : (
                                <Menu className="w-5 h-5" />
                            )}
                        </button>
                    </div>
                </nav>

                {/* ============================================================ */}
                {/*  MOBILE MENU (slide-down)                                     */}
                {/* ============================================================ */}
                <AnimatePresence>
                    {mobileOpen && (
                        <motion.div
                            id="learning-mobile-menu"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                            className="md:hidden overflow-hidden border-t border-[#1E2A5A]/8 bg-white/95 backdrop-blur-xl"
                        >
                            <div className="px-4 py-4 space-y-1 max-h-[calc(100vh-4rem)] overflow-y-auto">
                                {showBack && (
                                    <MobileNavItem
                                        to={backTo}
                                        icon={ArrowLeft}
                                        active={false}
                                        onClick={() => setMobileOpen(false)}
                                    >
                                        {backText}
                                    </MobileNavItem>
                                )}

                                <MobileNavItem
                                    to="/learning"
                                    icon={BookOpen}
                                    active={isHubHome}
                                    onClick={() => setMobileOpen(false)}
                                >
                                    Learning Home
                                </MobileNavItem>

                                <MobileNavItem
                                    to="/"
                                    icon={Home}
                                    active={false}
                                    onClick={() => setMobileOpen(false)}
                                >
                                    Home
                                </MobileNavItem>

                                {/* Contextual navigation (shown when inside a section) */}
                                {(isCategory || isCourse || isQuiz || isCertificate) && (
                                    <div className="pt-3 mt-3 border-t border-[#1E2A5A]/8">
                                        <p className="px-4 text-[10px] font-bold uppercase tracking-[0.15em] text-[#20213A]/45 mb-2">
                                            Quick links
                                        </p>
                                        <MobileNavItem
                                            to="/learning"
                                            icon={Compass}
                                            active={false}
                                            onClick={() => setMobileOpen(false)}
                                        >
                                            All Learning Paths
                                        </MobileNavItem>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </header>

            {/* ============================================================ */}
            {/*  MAIN CONTENT                                                 */}
            {/* ============================================================ */}
            <main
                id="main-content"
                className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10"
            >
                {children}
            </main>

            {/* ============================================================ */}
            {/*  FOOTER (hidden in print)                                     */}
            {/* ============================================================ */}
            <footer className="ll-no-print mt-8 border-t border-[#1E2A5A]/8 bg-gradient-to-b from-white to-[#F5F3FF]">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                        {/* Brand */}
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1E2A5A] via-[#2B3B7C] to-[#7C3AED] flex items-center justify-center shadow-lg shadow-[#1E2A5A]/20">
                                <Sparkles
                                    className="w-5 h-5 text-white"
                                    strokeWidth={2.2}
                                />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-[#1E2A5A]">
                                    NEX<span className="text-[#7C3AED]">ORA</span>{" "}
                                    <span className="text-[#20213A]/70 font-semibold">
                                        Learning Hub
                                    </span>
                                </p>
                                <p className="text-xs text-[#20213A]/50">
                                    Free, self-paced IT learning.
                                </p>
                            </div>
                        </div>

                        {/* Quick links */}
                        <nav
                            aria-label="Footer navigation"
                            className="flex flex-wrap items-center justify-center gap-2"
                        >
                            <Link
                                to="/learning"
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#20213A]/70 hover:text-[#7C3AED] hover:bg-[#7C3AED]/8 transition-colors"
                            >
                                Learning Home
                            </Link>
                            <Link
                                to="/"
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#20213A]/70 hover:text-[#7C3AED] hover:bg-[#7C3AED]/8 transition-colors"
                            >
                                NEXORA Home
                            </Link>
                        </nav>

                        {/* Copyright */}
                        <p className="text-xs text-[#20213A]/45 text-center md:text-right">
                            © {new Date().getFullYear()} NEXORA. All rights
                            reserved.
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
}