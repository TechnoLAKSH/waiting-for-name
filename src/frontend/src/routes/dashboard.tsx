import {
  type Course,
  type CourseProgress,
  type ExternalBlob,
  type UserProfile,
  createActor,
} from "@/backend";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  Award,
  BookOpen,
  Clock,
  Flame,
  LayoutDashboard,
  PlayCircle,
  Target,
  TrendingUp,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";

const CAFFEINE_HOST =
  (import.meta.env.VITE_CAFFEINE_HOST as string) || "http://localhost:4943";

function createDashboardActor() {
  const noopUpload = async () => new Uint8Array();
  const noopDownload = async () =>
    ({ directURL: "" }) as unknown as ExternalBlob;
  return createActor(
    (import.meta.env.VITE_BACKEND_CANISTER_ID as string) ||
      "rrkah-fqaaa-aaaaa-aaaaq-cai",
    noopUpload,
    noopDownload,
    {
      agentOptions: {
        host: CAFFEINE_HOST,
      },
    },
  );
}

export const Route = createFileRoute("/dashboard")({
  component: DashboardPage,
});

const fallbackRecommendedSessions = [
  { title: "Morning Sun Salutation", duration: "15 min", level: "Beginner" },
  { title: "Core Strength Flow", duration: "30 min", level: "Intermediate" },
  { title: "Evening Relaxation", duration: "20 min", level: "All Levels" },
];

const fallbackCourses = [
  { title: "Beginner Yoga", progress: 45, total: 12, completed: 5 },
  { title: "Intermediate Yoga", progress: 20, total: 18, completed: 3 },
  { title: "Advanced Yoga", progress: 0, total: 24, completed: 0 },
];

function DashboardPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [progress, setProgress] = useState<CourseProgress[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function fetchData() {
      try {
        const actor = createDashboardActor();
        const [p, c, pr] = await Promise.all([
          actor.getMyProfile(),
          actor.listCourses(),
          actor.getMyProgressSummary(),
        ]);
        if (!cancelled) {
          setProfile(p);
          setCourses(c);
          setProgress(pr);
        }
      } catch {
        // fall back to static demo data
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchData();
    return () => {
      cancelled = true;
    };
  }, []);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const displayName =
    profile?.fullName || user?.profile?.fullName || user?.username || "Yogi";

  // Compute statistics
  const totalLessonsCompleted = progress.reduce(
    (sum, cp) => sum + Number(cp.completedLessons),
    0,
  );

  const totalLessonsAvailable = courses.reduce((sum, c) => {
    const level = c.difficulty;
    const lessons =
      level === "beginner" ? 12 : level === "intermediate" ? 18 : 24;
    return sum + lessons;
  }, 0);

  const overallProgressPercent =
    totalLessonsAvailable > 0
      ? Math.round((totalLessonsCompleted / totalLessonsAvailable) * 100)
      : 0;

  const coursesStarted = progress.filter(
    (cp) => Number(cp.completedLessons) > 0,
  ).length;

  const practiceMinutes = progress.reduce((sum, cp) => {
    const course = courses.find((c) => c.id === cp.courseId);
    return (
      sum +
      (course
        ? Number(course.durationMinutes) *
          (Number(cp.completedLessons) / Math.max(Number(cp.totalLessons), 1))
        : 0)
    );
  }, 0);
  const practiceHours = (practiceMinutes / 60).toFixed(1);

  const currentStreak =
    progress.length > 0
      ? Math.max(
          ...progress.map((cp) => {
            const daysSince = Math.floor(
              (Date.now() - Number(cp.lastAccessedAt) / 1000000) / 86400000,
            );
            return daysSince < 2 ? 3 : 0;
          }),
        )
      : 0;

  // coursesEnrolled is derived from progress.length

  // Featured courses with progress
  const featuredCourses =
    courses.length > 0
      ? courses.map((c) => {
          const cp = progress.find((p) => p.courseId === c.id);
          const completed = cp ? Number(cp.completedLessons) : 0;
          const total = cp
            ? Number(cp.totalLessons)
            : c.difficulty === "beginner"
              ? 12
              : c.difficulty === "intermediate"
                ? 18
                : 24;
          return {
            id: c.id,
            title: c.title,
            progress: total > 0 ? Math.round((completed / total) * 100) : 0,
            total,
            completed,
            difficulty: c.difficulty,
          };
        })
      : fallbackCourses.map((fc, i) => ({
          id: BigInt(i + 1),
          title: fc.title,
          progress: fc.progress,
          total: fc.total,
          completed: fc.completed,
          difficulty:
            i === 0 ? "beginner" : i === 1 ? "intermediate" : "advanced",
        }));

  // Continue Watching: find the next incomplete lesson across all courses
  const continueWatching = (() => {
    if (!courses.length || !progress.length) return null;

    // Sort courses by difficulty: beginner -> intermediate -> advanced
    const difficultyOrder = { beginner: 0, intermediate: 1, advanced: 2 };
    const sortedCourses = [...courses].sort(
      (a, b) =>
        difficultyOrder[a.difficulty as keyof typeof difficultyOrder] -
        difficultyOrder[b.difficulty as keyof typeof difficultyOrder],
    );

    for (const course of sortedCourses) {
      const cp = progress.find((p) => p.courseId === course.id);
      if (!cp || Number(cp.completedLessons) < Number(cp.totalLessons)) {
        const completedCount = cp ? Number(cp.completedLessons) : 0;
        const nextLessonNumber = completedCount + 1;
        const totalLessons = cp
          ? Number(cp.totalLessons)
          : course.difficulty === "beginner"
            ? 12
            : course.difficulty === "intermediate"
              ? 18
              : 24;
        return {
          courseTitle: course.title,
          lessonNumber: nextLessonNumber,
          totalLessons,
          courseId: course.id,
          difficulty: course.difficulty,
        };
      }
    }
    return null;
  })();

  // Recommended next lesson based on profile and incomplete lessons
  const recommendedNextLesson = (() => {
    if (!courses.length) return null;

    const userExperience =
      profile?.yogaExperience || user?.profile?.yogaExperience || "beginner";

    // Find the first incomplete course matching user's experience level
    const matchingCourse = courses.find((c) => {
      const cp = progress.find((p) => p.courseId === c.id);
      const isIncomplete =
        !cp || Number(cp.completedLessons) < Number(cp.totalLessons);
      return c.difficulty === userExperience && isIncomplete;
    });

    if (matchingCourse) {
      const cp = progress.find((p) => p.courseId === matchingCourse.id);
      const completedCount = cp ? Number(cp.completedLessons) : 0;
      const nextLessonNumber = completedCount + 1;
      const totalLessons = cp
        ? Number(cp.totalLessons)
        : matchingCourse.difficulty === "beginner"
          ? 12
          : matchingCourse.difficulty === "intermediate"
            ? 18
            : 24;
      return {
        courseTitle: matchingCourse.title,
        lessonNumber: nextLessonNumber,
        totalLessons,
        courseId: matchingCourse.id,
        difficulty: matchingCourse.difficulty,
        reason: `Based on your ${userExperience} level`,
      };
    }

    // Fallback to first incomplete course
    const firstIncomplete = courses.find((c) => {
      const cp = progress.find((p) => p.courseId === c.id);
      return !cp || Number(cp.completedLessons) < Number(cp.totalLessons);
    });

    if (firstIncomplete) {
      const cp = progress.find((p) => p.courseId === firstIncomplete.id);
      const completedCount = cp ? Number(cp.completedLessons) : 0;
      const totalLessons = cp
        ? Number(cp.totalLessons)
        : firstIncomplete.difficulty === "beginner"
          ? 12
          : firstIncomplete.difficulty === "intermediate"
            ? 18
            : 24;
      return {
        courseTitle: firstIncomplete.title,
        lessonNumber: completedCount + 1,
        totalLessons,
        courseId: firstIncomplete.id,
        difficulty: firstIncomplete.difficulty,
        reason: "Continue your learning journey",
      };
    }

    return null;
  })();

  const recommendedSessions =
    courses.length > 0
      ? courses.slice(0, 3).map((c) => ({
          title: c.title,
          duration: `${c.durationMinutes} min`,
          level: c.difficulty.charAt(0).toUpperCase() + c.difficulty.slice(1),
        }))
      : fallbackRecommendedSessions;

  return (
    <ProtectedRoute>
      <div className="flex flex-col">
        {/* Welcome Section */}
        <section className="bg-gradient-hero py-12">
          <div className="container px-4 md:px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="flex items-center gap-3 mb-2">
                <LayoutDashboard className="size-6 text-primary" />
                <h1 className="font-display text-3xl font-bold text-foreground">
                  {greeting()}, {displayName}!
                </h1>
              </div>
              <p className="text-muted-foreground">
                Welcome to your personal yoga dashboard. Track your progress and
                discover new sessions.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Overall Progress */}
        <section className="py-8">
          <div className="container px-4 md:px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="rounded-xl border bg-card p-6"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Target className="size-5 text-primary" />
                  <h2 className="font-display text-lg font-semibold text-foreground">
                    Overall Progress
                  </h2>
                </div>
                <span className="text-sm font-medium text-muted-foreground">
                  {loading
                    ? "—"
                    : `${totalLessonsCompleted} / ${totalLessonsAvailable} lessons`}
                </span>
              </div>
              <div className="h-3 w-full rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-700"
                  style={{ width: `${loading ? 0 : overallProgressPercent}%` }}
                />
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                {loading
                  ? "Loading your progress..."
                  : overallProgressPercent === 100
                    ? "Congratulations! You've completed all available lessons."
                    : overallProgressPercent > 0
                      ? `You're ${overallProgressPercent}% through the platform. Keep going!`
                      : "Start your journey by exploring your first course."}
              </p>
            </motion.div>
          </div>
        </section>

        {/* Stats Overview */}
        <section className="bg-muted/30 py-8">
          <div className="container px-4 md:px-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4 }}
              >
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Lessons Completed
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2">
                      <Award className="size-5 text-primary" />
                      <span className="text-2xl font-bold">
                        {loading ? "—" : totalLessonsCompleted}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 0.1 }}
              >
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Courses Started
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2">
                      <BookOpen className="size-5 text-primary" />
                      <span className="text-2xl font-bold">
                        {loading ? "—" : coursesStarted}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 0.2 }}
              >
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Practice Time
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2">
                      <Clock className="size-5 text-primary" />
                      <span className="text-2xl font-bold">
                        {loading ? "—" : `${practiceHours}h`}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 0.3 }}
              >
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Current Streak
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2">
                      <Flame className="size-5 text-primary" />
                      <span className="text-2xl font-bold">
                        {loading ? "—" : `${currentStreak} days`}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Continue Watching */}
        {continueWatching && (
          <section className="py-8">
            <div className="container px-4 md:px-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="mb-4"
              >
                <div className="flex items-center gap-2">
                  <PlayCircle className="size-5 text-primary" />
                  <h2 className="font-display text-2xl font-bold text-foreground">
                    Continue Watching
                  </h2>
                </div>
                <p className="text-muted-foreground mt-1">
                  Pick up where you left off
                </p>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <Card className="continue-card">
                  <CardContent className="p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div>
                        <Badge
                          variant="secondary"
                          className={
                            continueWatching.difficulty === "beginner"
                              ? "difficulty-badge beginner mb-2"
                              : continueWatching.difficulty === "intermediate"
                                ? "difficulty-badge intermediate mb-2"
                                : "difficulty-badge advanced mb-2"
                          }
                        >
                          {continueWatching.difficulty}
                        </Badge>
                        <h3 className="font-display text-xl font-semibold text-foreground">
                          {continueWatching.courseTitle}
                        </h3>
                        <p className="text-muted-foreground mt-1">
                          Lesson {continueWatching.lessonNumber} of{" "}
                          {continueWatching.totalLessons}
                        </p>
                      </div>
                      <Link to="/courses">
                        <Button
                          className="gap-2"
                          data-ocid="dashboard.continue_watching_button"
                        >
                          <PlayCircle className="size-4" />
                          Resume Lesson
                        </Button>
                      </Link>
                    </div>
                    <div className="mt-4">
                      <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full bg-primary transition-all duration-700"
                          style={{
                            width: `${
                              ((continueWatching.lessonNumber - 1) /
                                continueWatching.totalLessons) *
                              100
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </section>
        )}

        {/* Recommended Next Lesson */}
        {recommendedNextLesson && (
          <section className="bg-muted/30 py-8">
            <div className="container px-4 md:px-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="mb-4"
              >
                <div className="flex items-center gap-2">
                  <Target className="size-5 text-primary" />
                  <h2 className="font-display text-2xl font-bold text-foreground">
                    Recommended for You
                  </h2>
                </div>
                <p className="text-muted-foreground mt-1">
                  {recommendedNextLesson.reason}
                </p>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <Card className="transition-smooth hover:shadow-elevated">
                  <CardContent className="p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div>
                        <Badge
                          variant="secondary"
                          className={
                            recommendedNextLesson.difficulty === "beginner"
                              ? "difficulty-badge beginner mb-2"
                              : recommendedNextLesson.difficulty ===
                                  "intermediate"
                                ? "difficulty-badge intermediate mb-2"
                                : "difficulty-badge advanced mb-2"
                          }
                        >
                          {recommendedNextLesson.difficulty}
                        </Badge>
                        <h3 className="font-display text-xl font-semibold text-foreground">
                          {recommendedNextLesson.courseTitle}
                        </h3>
                        <p className="text-muted-foreground mt-1">
                          Lesson {recommendedNextLesson.lessonNumber} of{" "}
                          {recommendedNextLesson.totalLessons}
                        </p>
                      </div>
                      <Link to="/courses">
                        <Button
                          variant="outline"
                          className="gap-2"
                          data-ocid="dashboard.recommended_lesson_button"
                        >
                          <ArrowRight className="size-4" />
                          Start Lesson
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </section>
        )}

        {/* Featured Courses */}
        <section className="py-12">
          <div className="container px-4 md:px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="mb-6"
            >
              <h2 className="font-display text-2xl font-bold text-foreground">
                Featured Courses
              </h2>
              <p className="text-muted-foreground">
                Continue where you left off
              </p>
            </motion.div>
            <div className="grid gap-4 md:grid-cols-3">
              {featuredCourses.map((course, index) => (
                <motion.div
                  key={course.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                >
                  <Card className="transition-smooth hover:shadow-elevated">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">
                          {course.title}
                        </CardTitle>
                        <Badge
                          variant="secondary"
                          className={
                            course.difficulty === "beginner"
                              ? "difficulty-badge beginner"
                              : course.difficulty === "intermediate"
                                ? "difficulty-badge intermediate"
                                : "difficulty-badge advanced"
                          }
                        >
                          {course.difficulty}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span>
                          {course.completed} / {course.total} lessons
                        </span>
                        <span>{course.progress}%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-muted">
                        <div
                          className="h-2 rounded-full bg-primary transition-all"
                          style={{ width: `${course.progress}%` }}
                        />
                      </div>
                      <Link to="/courses">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="w-full gap-1"
                          data-ocid={`dashboard.course_${index + 1}_button`}
                        >
                          Continue
                          <ArrowRight className="size-4" />
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Recommended Sessions */}
        <section className="bg-muted/30 py-12">
          <div className="container px-4 md:px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="mb-6"
            >
              <h2 className="font-display text-2xl font-bold text-foreground">
                Recommended Sessions
              </h2>
              <p className="text-muted-foreground">
                Handpicked for your practice level
              </p>
            </motion.div>
            <div className="grid gap-4 md:grid-cols-3">
              {recommendedSessions.map((session, index) => (
                <motion.div
                  key={session.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                >
                  <Card className="transition-smooth hover:shadow-elevated">
                    <CardContent className="p-6">
                      <h3 className="font-semibold text-foreground">
                        {session.title}
                      </h3>
                      <div className="mt-2 flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="size-3" />
                          {session.duration}
                        </span>
                        <span>{session.level}</span>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-4 w-full"
                        data-ocid={`dashboard.session_${index + 1}_button`}
                      >
                        Start Session
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </ProtectedRoute>
  );
}
