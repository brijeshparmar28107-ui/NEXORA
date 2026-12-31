import { useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { Award, Home, Compass } from "lucide-react";

import CertificatePage from "../components/learning/CertificatePage";
import LearningLayout from "../components/learning/LearningLayout";
import { getCourseBySlug } from "../data/courseData";

/**
 * CertificatePage (route wrapper)
 *
 * Reads `courseSlug` from the URL, looks up the course using the
 * existing `getCourseBySlug` helper, and renders the new
 * <CertificatePage /> component inside the shared <LearningLayout />.
 *
 * If the slug does not resolve to a known course, a friendly
 * Course Not Found screen is shown with a link back to /learning.
 *
 * This file contains NO data of its own — everything comes from
 * courseData.js via the existing helper and from the inner
 * <CertificatePage /> component, which reads progress + quiz results
 * directly from localStorage and Supabase.
 */
export default function CertificatePageRoute() {
    const { courseSlug } = useParams();

    /* Look up the course from existing helper */
    const course = useMemo(() => {
        if (!courseSlug) return undefined;
        return getCourseBySlug(courseSlug);
    }, [courseSlug]);

    /* ---------------------------------------------------------------- */
    /*  COURSE NOT FOUND                                                  */
    /* ---------------------------------------------------------------- */
    if (!course) {
        return (
            <LearningLayout backTo="/learning" backLabel="All Learning Paths">
                <div className="max-w-2xl mx-auto">
                    <div className="rounded-3xl bg-white border border-[#7C3AED]/10 shadow-[0_4px_24px_-8px_rgba(124,58,237,0.12)] p-10 sm:p-16 text-center">
                        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#F3EEFF] to-white border border-[#7C3AED]/15 flex items-center justify-center mx-auto mb-5">
                            <Award className="w-9 h-9 text-[#7C3AED]" />
                        </div>

                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7C3AED] mb-2">
                            404 — Course Not Found
                        </p>

                        <h1 className="text-2xl sm:text-3xl font-bold text-[#20213A] mb-3">
                            We couldn't find that course
                        </h1>

                        <p className="text-sm text-[#20213A]/60 max-w-md mx-auto mb-8 leading-relaxed">
                            {courseSlug ? (
                                <>
                                    The course{" "}
                                    <span className="font-mono font-semibold text-[#20213A] bg-[#F3EEFF] px-1.5 py-0.5 rounded">
                                        {courseSlug}
                                    </span>{" "}
                                    doesn't exist on NEXORA, so no certificate
                                    can be issued. It may have been renamed, or
                                    the URL might have a typo.
                                </>
                            ) : (
                                "The course you're looking for isn't available, so no certificate can be issued."
                            )}
                        </p>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                            <Link
                                to="/learning"
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] text-white text-sm font-bold shadow-lg shadow-[#7C3AED]/30 hover:shadow-[#7C3AED]/50 transition-shadow"
                            >
                                <Compass className="w-4 h-4" />
                                Browse all learning paths
                            </Link>
                            <Link
                                to="/"
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#20213A] text-sm font-bold border border-[#7C3AED]/20 hover:border-[#7C3AED]/40 hover:bg-[#F3EEFF] transition-all"
                            >
                                <Home className="w-4 h-4 text-[#7C3AED]" />
                                NEXORA Home
                            </Link>
                        </div>
                    </div>
                </div>
            </LearningLayout>
        );
    }

    /* ---------------------------------------------------------------- */
    /*  COURSE FOUND — render the presentational component                */
    /* ---------------------------------------------------------------- */
    return (
        <LearningLayout
            backTo={`/course/${course.slug}`}
            backLabel="Back to course"
        >
            <CertificatePage course={course} courseSlug={courseSlug} />
        </LearningLayout>
    );
}