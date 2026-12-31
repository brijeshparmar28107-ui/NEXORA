import { useState, useMemo, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Award,
    Printer,
    Download,
    X,
    Check,
    User,
    Calendar,
    Hash,
    Sparkles,
    ShieldCheck,
    Info,
    Lock,
    GraduationCap,
    Star,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  CERTIFICATE ID UTILITY                                             */
/* ------------------------------------------------------------------ */

/**
 * Generate a stable, human-readable certificate ID.
 * Format: NEXORA-<COURSE>-<INITIALS>-<STAMP>
 * Example: NEXORA-HTML-AS-4K9Z
 */
export function generateCertificateId(courseName, studentName) {
    const cleanCourse = (courseName || "COURSE")
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "")
        .slice(0, 6) || "COURSE";

    const initials = (studentName || "STUDENT")
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "")
        .slice(0, 2) || "ST";

    const stamp = Date.now().toString(36).toUpperCase().slice(-4);

    return `NEXORA-${cleanCourse}-${initials}-${stamp}`;
}

/* ------------------------------------------------------------------ */
/*  DATE HELPERS                                                       */
/* ------------------------------------------------------------------ */

function formatCompletionDate(input) {
    try {
        const date = input ? new Date(input) : new Date();
        if (isNaN(date.getTime())) return new Date().toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
        return date.toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    } catch {
        return new Date().toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    }
}

/* ------------------------------------------------------------------ */
/*  PRINT STYLES — injected once per mount                             */
/* ------------------------------------------------------------------ */

function PrintStyles() {
    return (
        <style>{`
      @media print {
        @page {
          size: A4 landscape;
          margin: 0;
        }
        html, body {
          width: 100%;
          height: 100%;
          background: #ffffff !important;
          margin: 0 !important;
          padding: 0 !important;
        }
        body * {
          visibility: hidden !important;
        }
        .nexora-certificate-print,
        .nexora-certificate-print * {
          visibility: visible !important;
        }
        .nexora-certificate-print {
          position: fixed !important;
          top: 0 !important;
          left: 0 !important;
          width: 100vw !important;
          height: 100vh !important;
          max-width: none !important;
          max-height: none !important;
          margin: 0 !important;
          padding: 0 !important;
          border-radius: 0 !important;
          box-shadow: none !important;
          overflow: hidden !important;
        }
        .nexora-certificate-print .cert-inner {
          width: 100% !important;
          height: 100% !important;
          max-width: none !important;
          margin: 0 !important;
          border-radius: 0 !important;
          padding: 2rem !important;
          display: flex !important;
          flex-direction: column !important;
          justify-content: space-between !important;
          background: #ffffff !important;
        }
        .nexora-certificate-print .no-print {
          display: none !important;
        }
        .nexora-certificate-print .print-only {
          display: block !important;
        }
      }
      @media screen {
        .nexora-certificate-print .print-only {
          display: none;
        }
      }
    `}</style>
    );
}

/* ------------------------------------------------------------------ */
/*  MAIN COMPONENT                                                     */
/* ------------------------------------------------------------------ */

export default function Certificate({
    courseName,
    studentName: studentNameProp,
    certificateId,
    completionDate,
    courseLevel,
    courseCategory,
    onClose,
    showNameForm = true,
}) {
    /* Safe course name */
    const courseTitle = courseName || "NEXORA Course";

    /* Whether parent supplied a fixed name — if not, allow editing */
    const [studentName, setStudentName] = useState(
        studentNameProp || ""
    );
    const [nameError, setNameError] = useState("");
    const [isEditing, setIsEditing] = useState(!studentNameProp);

    /* Keep in sync if parent updates the prop */
    useEffect(() => {
        if (studentNameProp) {
            setStudentName(studentNameProp);
            setIsEditing(false);
        }
    }, [studentNameProp]);

    /* Generate or use provided certificate ID */
    const resolvedId = useMemo(() => {
        if (certificateId) return certificateId;
        if (studentName && studentName.trim()) {
            return generateCertificateId(courseTitle, studentName);
        }
        return "NEXORA-PENDING";
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [certificateId, courseTitle, studentName]);

    /* Resolve completion date */
    const formattedDate = useMemo(
        () => formatCompletionDate(completionDate),
        [completionDate]
    );

    /* Confirm name handler */
    const handleSaveName = () => {
        const trimmed = (studentName || "").trim();
        if (trimmed.length < 2) {
            setNameError("Please enter your full name (at least 2 characters).");
            return;
        }
        setNameError("");
        setStudentName(trimmed);
        setIsEditing(false);
    };

    /* Print / save as PDF handler */
    const handlePrint = () => {
        if (!studentName || studentName.trim().length < 2) {
            setNameError("Please enter your full name before printing.");
            setIsEditing(true);
            return;
        }
        window.print();
    };

    const printRef = useRef(null);

    /* ================================================================
       RENDER
       ================================================================ */

    return (
        <>
            <PrintStyles />

            <div className="w-full max-w-5xl mx-auto">
                {/* ----------------------------------------------------------
            NAME ENTRY (only when needed) — hidden when printing
            ---------------------------------------------------------- */}
                {showNameForm && isEditing && (
                    <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="no-print mb-6 bg-white rounded-2xl border border-[#7C3AED]/15 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.15)] p-5 sm:p-6"
                    >
                        <div className="flex items-start gap-3 mb-4">
                            <div className="w-10 h-10 rounded-xl bg-[#F3EEFF] flex items-center justify-center shrink-0">
                                <User className="w-5 h-5 text-[#7C3AED]" />
                            </div>
                            <div>
                                <h3 className="text-base sm:text-lg font-bold text-[#20213A]">
                                    Enter your name for the certificate
                                </h3>
                                <p className="text-sm text-[#20213A]/55 mt-0.5">
                                    This name will appear on the printed certificate. You can
                                    change it before printing.
                                </p>
                            </div>
                        </div>

                        <label
                            htmlFor="certificate-student-name"
                            className="block text-xs font-bold text-[#20213A]/60 uppercase tracking-wider mb-2"
                        >
                            Full Name
                        </label>
                        <div className="flex flex-col sm:flex-row gap-3">
                            <input
                                id="certificate-student-name"
                                type="text"
                                value={studentName}
                                onChange={(e) => {
                                    setStudentName(e.target.value);
                                    if (nameError) setNameError("");
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") handleSaveName();
                                }}
                                placeholder="Enter your full name"
                                autoComplete="name"
                                maxLength={60}
                                className={`flex-1 rounded-xl border bg-[#F3EEFF]/60 px-4 py-3 text-sm text-[#20213A] placeholder:text-[#20213A]/35 outline-none focus:bg-white focus:ring-4 focus:ring-[#7C3AED]/10 transition-all ${nameError
                                        ? "border-red-300 focus:border-red-400"
                                        : "border-[#7C3AED]/15 focus:border-[#7C3AED]/40"
                                    }`}
                            />
                            <button
                                type="button"
                                onClick={handleSaveName}
                                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] text-white text-sm font-bold shadow-lg shadow-[#7C3AED]/30 hover:shadow-[#7C3AED]/50 transition-shadow"
                            >
                                <Check className="w-4 h-4" />
                                Save Name
                            </button>
                        </div>
                        {nameError && (
                            <p className="mt-2 text-xs text-red-600 font-medium">
                                {nameError}
                            </p>
                        )}
                    </motion.div>
                )}

                {/* ----------------------------------------------------------
            THE CERTIFICATE
            ---------------------------------------------------------- */}
                <div
                    ref={printRef}
                    className="nexora-certificate-print relative w-full bg-white rounded-2xl shadow-[0_20px_60px_-15px_rgba(124,58,237,0.25)] overflow-hidden"
                    aria-label={`Certificate of completion for ${courseTitle}`}
                >
                    {/* Outer decorative border */}
                    <div className="absolute inset-2 sm:inset-3 rounded-2xl border-2 border-[#7C3AED]/20 pointer-events-none" />
                    <div className="absolute inset-4 sm:inset-5 rounded-xl border border-[#C4B5FD]/50 pointer-events-none" />

                    {/* Corner ornaments — gold */}
                    <div className="absolute top-4 left-4 w-12 h-12 border-t-2 border-l-2 border-[#D4AF37] rounded-tl-lg pointer-events-none" />
                    <div className="absolute top-4 right-4 w-12 h-12 border-t-2 border-r-2 border-[#D4AF37] rounded-tr-lg pointer-events-none" />
                    <div className="absolute bottom-4 left-4 w-12 h-12 border-b-2 border-l-2 border-[#D4AF37] rounded-bl-lg pointer-events-none" />
                    <div className="absolute bottom-4 right-4 w-12 h-12 border-b-2 border-r-2 border-[#D4AF37] rounded-br-lg pointer-events-none" />

                    {/* Soft corner glows */}
                    <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-[#7C3AED]/8 blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-[#D4AF37]/8 blur-3xl pointer-events-none" />

                    {/* Watermark */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-[0.025] pointer-events-none select-none">
                        <span className="text-[10rem] sm:text-[14rem] font-bold text-[#7C3AED] tracking-tighter">
                            NEXORA
                        </span>
                    </div>

                    {/* Content */}
                    <div className="cert-inner relative p-6 sm:p-10 lg:p-14">
                        {/* ============================================================
                TOP — Branding + Seal
                ============================================================ */}
                        <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-4 mb-6 sm:mb-8">
                            {/* Brand */}
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#A78BFA] flex items-center justify-center shadow-lg shadow-[#7C3AED]/30 shrink-0">
                                    <Sparkles
                                        className="w-6 h-6 sm:w-7 sm:h-7 text-white"
                                        strokeWidth={2.2}
                                    />
                                </div>
                                <div>
                                    <p className="text-lg sm:text-xl font-bold tracking-tight text-[#20213A]">
                                        NEX<span className="text-[#7C3AED]">ORA</span>
                                    </p>
                                    <p className="text-[10px] sm:text-xs font-semibold text-[#20213A]/50 uppercase tracking-[0.15em]">
                                        Learning Platform
                                    </p>
                                </div>
                            </div>

                            {/* Gold seal */}
                            <div className="relative">
                                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-[#D4AF37] via-[#F5D97E] to-[#B8941F] flex items-center justify-center shadow-lg shadow-[#D4AF37]/30 ring-4 ring-white">
                                    <Award
                                        className="w-8 h-8 sm:w-10 sm:h-10 text-white"
                                        strokeWidth={2.2}
                                    />
                                </div>
                                <div className="absolute -bottom-1 -right-1 w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#7C3AED] flex items-center justify-center ring-2 ring-white shadow-md">
                                    <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white fill-white" />
                                </div>
                            </div>
                        </div>

                        {/* ============================================================
                HEADING
                ============================================================ */}
                        <div className="text-center mb-6 sm:mb-8">
                            <p className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.4em] text-[#7C3AED] mb-3">
                                Certificate of Completion
                            </p>
                            <div className="flex items-center justify-center gap-3 mb-4">
                                <div className="h-px w-10 sm:w-16 bg-gradient-to-r from-transparent to-[#D4AF37]" />
                                <Star className="w-4 h-4 text-[#D4AF37] fill-[#D4AF37]" />
                                <div className="h-px w-10 sm:w-16 bg-gradient-to-l from-transparent to-[#D4AF37]" />
                            </div>
                            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#20213A] leading-tight">
                                This is to certify that
                            </h1>
                        </div>

                        {/* ============================================================
                RECIPIENT NAME
                ============================================================ */}
                        <div className="text-center mb-6 sm:mb-8">
                            <div className="inline-block max-w-full px-4 sm:px-8">
                                <p
                                    className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#7C3AED] leading-tight break-words"
                                    style={{ fontFamily: "Georgia, serif" }}
                                >
                                    {studentName && studentName.trim()
                                        ? studentName
                                        : "Student Name"}
                                </p>
                                <div className="mt-3 h-0.5 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent" />
                            </div>
                            <p className="mt-4 text-sm sm:text-base text-[#20213A]/65">
                                has successfully completed the course
                            </p>
                        </div>

                        {/* ============================================================
                COURSE NAME
                ============================================================ */}
                        <div className="text-center mb-6 sm:mb-8">
                            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#20213A]/50 mb-2">
                                Course
                            </p>
                            <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-[#20213A] tracking-tight">
                                {courseTitle}
                            </p>
                            {(courseLevel || courseCategory) && (
                                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                                    {courseLevel && (
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#F3EEFF] border border-[#7C3AED]/15 text-[11px] font-bold text-[#7C3AED] uppercase tracking-wider">
                                            <GraduationCap className="w-3.5 h-3.5" />
                                            {courseLevel}
                                        </span>
                                    )}
                                    {courseCategory && (
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#F3EEFF] border border-[#7C3AED]/15 text-[11px] font-bold text-[#7C3AED] uppercase tracking-wider">
                                            <Star className="w-3.5 h-3.5" />
                                            {courseCategory}
                                        </span>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* ============================================================
                DIVIDER
                ============================================================ */}
                        <div className="flex items-center justify-center gap-2 mb-6 sm:mb-8">
                            <div className="h-px flex-1 max-w-xs bg-gradient-to-r from-transparent to-[#7C3AED]/20" />
                            <Sparkles className="w-4 h-4 text-[#7C3AED]" />
                            <div className="h-px flex-1 max-w-xs bg-gradient-to-l from-transparent to-[#7C3AED]/20" />
                        </div>

                        {/* ============================================================
                FOOTER — Date, Certificate ID, Signature
                ============================================================ */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6 mb-6 sm:mb-8">
                            {/* Date */}
                            <div className="text-center">
                                <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-[#20213A]/45 mb-2">
                                    <Calendar className="w-3.5 h-3.5 text-[#7C3AED]" />
                                    Date of Completion
                                </div>
                                <p className="text-sm sm:text-base font-semibold text-[#20213A]">
                                    {formattedDate}
                                </p>
                            </div>

                            {/* Certificate ID */}
                            <div className="text-center">
                                <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-[#20213A]/45 mb-2">
                                    <Hash className="w-3.5 h-3.5 text-[#7C3AED]" />
                                    Certificate ID
                                </div>
                                <p className="text-sm sm:text-base font-mono font-semibold text-[#20213A] break-all">
                                    {resolvedId}
                                </p>
                            </div>

                            {/* Authorized signature */}
                            <div className="text-center">
                                <div className="flex items-center justify-center mb-2">
                                    <span
                                        className="text-2xl sm:text-3xl text-[#20213A] leading-none"
                                        style={{ fontFamily: "'Brush Script MT', cursive, Georgia" }}
                                    >
                                        NEXORA
                                    </span>
                                </div>
                                <div className="h-px w-32 sm:w-40 mx-auto bg-[#20213A]/30" />
                                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#20213A]/45 mt-2">
                                    Authorized Signature
                                </p>
                            </div>
                        </div>

                        {/* ============================================================
                DISCLAIMER
                ============================================================ */}
                        <div className="rounded-xl bg-[#F3EEFF]/50 border border-[#7C3AED]/10 p-3 sm:p-4">
                            <div className="flex items-start gap-2">
                                <Info className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#7C3AED] shrink-0 mt-0.5" />
                                <p className="text-[10px] sm:text-[11px] text-[#20213A]/60 leading-relaxed">
                                    <strong className="text-[#20213A]">Certification notice:</strong>{" "}
                                    This certificate verifies completion of the NEXORA{" "}
                                    <strong>{courseTitle}</strong> learning module. It reflects
                                    the recipient's progress within the NEXORA Learning Platform.
                                    NEXORA certificates are{" "}
                                    <strong>
                                        not accredited professional certifications
                                    </strong>{" "}
                                    and are not recognized by any accreditation body. To verify
                                    authenticity, reference the Certificate ID above in your
                                    NEXORA account.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ----------------------------------------------------------
            ACTIONS — hidden when printing
            ---------------------------------------------------------- */}
                <div className="no-print mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <button
                        type="button"
                        onClick={handlePrint}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] text-white text-sm font-bold shadow-lg shadow-[#7C3AED]/30 hover:shadow-[#7C3AED]/50 transition-shadow"
                    >
                        <Printer className="w-4 h-4" />
                        Download / Print Certificate
                    </button>

                    {studentName && !isEditing && showNameForm && (
                        <button
                            type="button"
                            onClick={() => setIsEditing(true)}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#20213A] text-sm font-bold border border-[#7C3AED]/20 hover:border-[#7C3AED]/40 hover:bg-[#F3EEFF] transition-all"
                        >
                            <User className="w-4 h-4 text-[#7C3AED]" />
                            Edit Name
                        </button>
                    )}

                    {onClose && (
                        <button
                            type="button"
                            onClick={onClose}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#20213A] text-sm font-bold border border-[#7C3AED]/20 hover:border-[#7C3AED]/40 hover:bg-[#F3EEFF] transition-all"
                        >
                            <X className="w-4 h-4 text-[#7C3AED]" />
                            Close
                        </button>
                    )}
                </div>

                {/* Helper hint — hidden when printing */}
                <p className="no-print text-center text-xs text-[#20213A]/45 mt-3">
                    Tip: Use your browser's print dialog and choose{" "}
                    <strong>Save as PDF</strong> to download the certificate.
                </p>
            </div>
        </>
    );
}