import LearningHub from "../components/learning/LearningHub";
import LearningLayout from "../components/learning/LearningLayout";

/**
 * LearningHubPage
 *
 * Route-level wrapper for the new Learning Hub home page.
 *
 * This component does exactly three things:
 *   1. Mounts the new <LearningHub /> homepage component.
 *   2. Wraps it in the shared <LearningLayout /> (nav + footer + content container).
 *   3. Accepts and forwards optional auth-related props if a parent provides them.
 *
 * It intentionally contains NO data, NO state, and NO business logic.
 * All data (categories, courses, progress) is sourced from the existing
 * data layer inside <LearningHub /> itself.
 *
 * Usage (once a route is added in a future step):
 *
 *   <Route
 *     path="/learning"
 *     element={
 *       <LearningHubPage
 *         user={user}
 *         onRequireAuth={() => setAuthModal("login")}
 *       />
 *     }
 *   />
 */
export default function LearningHubPage({ user, onRequireAuth } = {}) {
    return (
        <LearningLayout>
            <LearningHub user={user} onRequireAuth={onRequireAuth} />
        </LearningLayout>
    );
}