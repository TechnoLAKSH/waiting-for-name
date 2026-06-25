import { createActor } from "@/backend";
import type { Course, CourseProgress, Lesson, LessonProgress } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/context/AuthContext";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Lock,
  Play,
  Star,
  Unlock,
  Users,
  Video,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useMemo, useState } from "react";

export const Route = createFileRoute("/courses")({
  component: CoursesPage,
});

const CAFFEINE_HOST =
  (import.meta.env.VITE_CAFFEINE_HOST as string) || "http://localhost:4943";

function createCourseActor() {
  const noopUpload = async () => new Uint8Array();
  const noopDownload = async () =>
    ({ directURL: "" }) as unknown as import("@/backend").ExternalBlob;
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

const demoCourses: Course[] = [
  {
    id: 1n,
    title: "Beginner Yoga",
    difficulty: "beginner",
    createdAt: 0n,
    updatedAt: 0n,
    description:
      "Perfect for those new to yoga. Learn foundational poses, breathing techniques (pranayama), and basic sequences that build strength and flexibility.",
    durationMinutes: 240n,
  },
  {
    id: 2n,
    title: "Intermediate Yoga",
    difficulty: "intermediate",
    createdAt: 0n,
    updatedAt: 0n,
    description:
      "Take your practice deeper with dynamic flows, challenging poses, and advanced breathing techniques. Build core strength and improve balance.",
    durationMinutes: 360n,
  },
  {
    id: 3n,
    title: "Advanced Yoga",
    difficulty: "advanced",
    createdAt: 0n,
    updatedAt: 0n,
    description:
      "Master complex asanas, inversions, arm balances, and advanced pranayama. For experienced practitioners seeking to deepen their practice.",
    durationMinutes: 480n,
  },
];

const demoLessons: Record<string, Lesson[]> = {
  "1": [
    {
      id: 1n,
      title: "Introduction to Yoga",
      description: "Learn the basics of yoga practice and philosophy.",
      durationMinutes: 20n,
      courseId: 1n,
      orderIndex: 0n,
      createdAt: 0n,
    },
    {
      id: 2n,
      title: "Mountain Pose & Standing Poses",
      description: "Master foundational standing poses for alignment.",
      durationMinutes: 25n,
      courseId: 1n,
      orderIndex: 1n,
      createdAt: 0n,
    },
    {
      id: 3n,
      title: "Breathing Techniques",
      description: "Introduction to pranayama and breath control.",
      durationMinutes: 15n,
      courseId: 1n,
      orderIndex: 2n,
      createdAt: 0n,
    },
    {
      id: 4n,
      title: "Gentle Flow Sequence",
      description: "A gentle flow connecting poses with breath.",
      durationMinutes: 30n,
      courseId: 1n,
      orderIndex: 3n,
      createdAt: 0n,
    },
    {
      id: 5n,
      title: "Relaxation & Meditation",
      description: "Learn to relax deeply and begin meditation practice.",
      durationMinutes: 20n,
      courseId: 1n,
      orderIndex: 4n,
      createdAt: 0n,
    },
    {
      id: 6n,
      title: "Sun Salutations A",
      description: "The classic sun salutation sequence.",
      durationMinutes: 25n,
      courseId: 1n,
      orderIndex: 5n,
      createdAt: 0n,
    },
    {
      id: 7n,
      title: "Hip Openers",
      description: "Gentle hip opening poses for flexibility.",
      durationMinutes: 20n,
      courseId: 1n,
      orderIndex: 6n,
      createdAt: 0n,
    },
    {
      id: 8n,
      title: "Balance Basics",
      description: "Introduction to balancing poses.",
      durationMinutes: 20n,
      courseId: 1n,
      orderIndex: 7n,
      createdAt: 0n,
    },
    {
      id: 9n,
      title: "Twists & Detox",
      description: "Gentle twisting poses for spinal health.",
      durationMinutes: 25n,
      courseId: 1n,
      orderIndex: 8n,
      createdAt: 0n,
    },
    {
      id: 10n,
      title: "Final Integration",
      description: "Putting it all together in a complete practice.",
      durationMinutes: 30n,
      courseId: 1n,
      orderIndex: 9n,
      createdAt: 0n,
    },
    {
      id: 11n,
      title: "Review & Practice",
      description: "Review all poses and practice independently.",
      durationMinutes: 25n,
      courseId: 1n,
      orderIndex: 10n,
      createdAt: 0n,
    },
    {
      id: 12n,
      title: "Moving Forward",
      description: "Tips for continuing your yoga journey.",
      durationMinutes: 15n,
      courseId: 1n,
      orderIndex: 11n,
      createdAt: 0n,
    },
  ],
  "2": [
    {
      id: 13n,
      title: "Vinyasa Foundations",
      description: "Understanding the flow of vinyasa yoga.",
      durationMinutes: 30n,
      courseId: 2n,
      orderIndex: 0n,
      createdAt: 0n,
    },
    {
      id: 14n,
      title: "Warrior Series Deep Dive",
      description: "Advanced warrior pose variations.",
      durationMinutes: 35n,
      courseId: 2n,
      orderIndex: 1n,
      createdAt: 0n,
    },
    {
      id: 15n,
      title: "Core Power Flow",
      description: "Build core strength with dynamic sequences.",
      durationMinutes: 30n,
      courseId: 2n,
      orderIndex: 2n,
      createdAt: 0n,
    },
    {
      id: 16n,
      title: "Backbends & Heart Openers",
      description: "Safe and deep backbending practice.",
      durationMinutes: 35n,
      courseId: 2n,
      orderIndex: 3n,
      createdAt: 0n,
    },
    {
      id: 17n,
      title: "Arm Balance Preparations",
      description: "Build strength for arm balances.",
      durationMinutes: 30n,
      courseId: 2n,
      orderIndex: 4n,
      createdAt: 0n,
    },
    {
      id: 18n,
      title: "Inversion Prep",
      description: "Preparation for headstand and handstand.",
      durationMinutes: 35n,
      courseId: 2n,
      orderIndex: 5n,
      createdAt: 0n,
    },
    {
      id: 19n,
      title: "Pranayama Advanced",
      description: "Advanced breathing techniques.",
      durationMinutes: 25n,
      courseId: 2n,
      orderIndex: 6n,
      createdAt: 0n,
    },
    {
      id: 20n,
      title: "Hip & Hamstring Deep Dive",
      description: "Deep flexibility work for lower body.",
      durationMinutes: 35n,
      courseId: 2n,
      orderIndex: 7n,
      createdAt: 0n,
    },
    {
      id: 21n,
      title: "Twists & binds",
      description: "Advanced twisting and binding poses.",
      durationMinutes: 30n,
      courseId: 2n,
      orderIndex: 8n,
      createdAt: 0n,
    },
    {
      id: 22n,
      title: "Peak Pose Workshop",
      description: "Working toward a challenging peak pose.",
      durationMinutes: 40n,
      courseId: 2n,
      orderIndex: 9n,
      createdAt: 0n,
    },
    {
      id: 23n,
      title: "Sequencing Principles",
      description: "Learn to create your own sequences.",
      durationMinutes: 30n,
      courseId: 2n,
      orderIndex: 10n,
      createdAt: 0n,
    },
    {
      id: 24n,
      title: "Integration Practice",
      description: "Full intermediate-level practice.",
      durationMinutes: 45n,
      courseId: 2n,
      orderIndex: 11n,
      createdAt: 0n,
    },
    {
      id: 25n,
      title: "Teaching Foundations",
      description: "Basics of teaching yoga to others.",
      durationMinutes: 25n,
      courseId: 2n,
      orderIndex: 12n,
      createdAt: 0n,
    },
    {
      id: 26n,
      title: "Self-Practice Guide",
      description: "Developing a home practice routine.",
      durationMinutes: 30n,
      courseId: 2n,
      orderIndex: 13n,
      createdAt: 0n,
    },
    {
      id: 27n,
      title: "Moving to Advanced",
      description: "Preparation for advanced practice.",
      durationMinutes: 25n,
      courseId: 2n,
      orderIndex: 14n,
      createdAt: 0n,
    },
    {
      id: 28n,
      title: "Review & Assessment",
      description: "Review all intermediate material.",
      durationMinutes: 30n,
      courseId: 2n,
      orderIndex: 15n,
      createdAt: 0n,
    },
    {
      id: 29n,
      title: "Final Flow",
      description: "A celebratory final practice.",
      durationMinutes: 40n,
      courseId: 2n,
      orderIndex: 16n,
      createdAt: 0n,
    },
    {
      id: 30n,
      title: "Next Steps",
      description: "Guidance for continuing your journey.",
      durationMinutes: 20n,
      courseId: 2n,
      orderIndex: 17n,
      createdAt: 0n,
    },
  ],
  "3": [
    {
      id: 31n,
      title: "Advanced Vinyasa",
      description: "Complex and creative vinyasa sequences.",
      durationMinutes: 45n,
      courseId: 3n,
      orderIndex: 0n,
      createdAt: 0n,
    },
    {
      id: 32n,
      title: "Handstand Mastery",
      description: "Develop a solid handstand practice.",
      durationMinutes: 40n,
      courseId: 3n,
      orderIndex: 1n,
      createdAt: 0n,
    },
    {
      id: 33n,
      title: "Forearm Stand & Variations",
      description: "Master pincha mayurasana and variations.",
      durationMinutes: 40n,
      courseId: 3n,
      orderIndex: 2n,
      createdAt: 0n,
    },
    {
      id: 34n,
      title: "Arm Balance Flow",
      description: "Seamless transitions between arm balances.",
      durationMinutes: 45n,
      courseId: 3n,
      orderIndex: 3n,
      createdAt: 0n,
    },
    {
      id: 35n,
      title: "Deep Backbends",
      description: "Advanced backbending with safety.",
      durationMinutes: 40n,
      courseId: 3n,
      orderIndex: 4n,
      createdAt: 0n,
    },
    {
      id: 36n,
      title: "Splits & Flexibility",
      description: "Work toward full splits and beyond.",
      durationMinutes: 35n,
      courseId: 3n,
      orderIndex: 5n,
      createdAt: 0n,
    },
    {
      id: 37n,
      title: "Advanced Pranayama",
      description: "Complex breathing and energy control.",
      durationMinutes: 30n,
      courseId: 3n,
      orderIndex: 6n,
      createdAt: 0n,
    },
    {
      id: 38n,
      title: "Meditation Deep Dive",
      description: "Extended meditation and mindfulness.",
      durationMinutes: 35n,
      courseId: 3n,
      orderIndex: 7n,
      createdAt: 0n,
    },
    {
      id: 39n,
      title: "Strength & Conditioning",
      description: "Yoga-specific strength training.",
      durationMinutes: 40n,
      courseId: 3n,
      orderIndex: 8n,
      createdAt: 0n,
    },
    {
      id: 40n,
      title: "Creative Sequencing",
      description: "Design artistic and effective sequences.",
      durationMinutes: 35n,
      courseId: 3n,
      orderIndex: 9n,
      createdAt: 0n,
    },
    {
      id: 41n,
      title: "Therapeutic Yoga",
      description: "Using yoga for healing and therapy.",
      durationMinutes: 40n,
      courseId: 3n,
      orderIndex: 10n,
      createdAt: 0n,
    },
    {
      id: 42n,
      title: "Yoga Philosophy",
      description: "Deep study of yoga philosophy and texts.",
      durationMinutes: 30n,
      courseId: 3n,
      orderIndex: 11n,
      createdAt: 0n,
    },
    {
      id: 43n,
      title: "Teaching Advanced",
      description: "Teaching advanced students effectively.",
      durationMinutes: 35n,
      courseId: 3n,
      orderIndex: 12n,
      createdAt: 0n,
    },
    {
      id: 44n,
      title: "Personal Sadhana",
      description: "Developing a dedicated personal practice.",
      durationMinutes: 30n,
      courseId: 3n,
      orderIndex: 13n,
      createdAt: 0n,
    },
    {
      id: 45n,
      title: "Workshop Design",
      description: "Creating and leading yoga workshops.",
      durationMinutes: 35n,
      courseId: 3n,
      orderIndex: 14n,
      createdAt: 0n,
    },
    {
      id: 46n,
      title: "Mentorship",
      description: "Guiding others on their yoga path.",
      durationMinutes: 30n,
      courseId: 3n,
      orderIndex: 15n,
      createdAt: 0n,
    },
    {
      id: 47n,
      title: "Final Intensive",
      description: "A complete advanced intensive practice.",
      durationMinutes: 60n,
      courseId: 3n,
      orderIndex: 16n,
      createdAt: 0n,
    },
    {
      id: 48n,
      title: "Graduation Flow",
      description: "Celebrating your advanced achievement.",
      durationMinutes: 45n,
      courseId: 3n,
      orderIndex: 17n,
      createdAt: 0n,
    },
    {
      id: 49n,
      title: "Lifelong Practice",
      description: "Sustaining an advanced practice for life.",
      durationMinutes: 30n,
      courseId: 3n,
      orderIndex: 18n,
      createdAt: 0n,
    },
    {
      id: 50n,
      title: "Teaching Mastery",
      description: "Becoming a master yoga teacher.",
      durationMinutes: 35n,
      courseId: 3n,
      orderIndex: 19n,
      createdAt: 0n,
    },
    {
      id: 51n,
      title: "Community Leadership",
      description: "Leading yoga communities with wisdom.",
      durationMinutes: 30n,
      courseId: 3n,
      orderIndex: 20n,
      createdAt: 0n,
    },
    {
      id: 52n,
      title: "Final Project",
      description: "Complete your advanced certification project.",
      durationMinutes: 40n,
      courseId: 3n,
      orderIndex: 21n,
      createdAt: 0n,
    },
    {
      id: 53n,
      title: "Graduation",
      description: "Celebrate your advanced yoga mastery.",
      durationMinutes: 30n,
      courseId: 3n,
      orderIndex: 22n,
      createdAt: 0n,
    },
    {
      id: 54n,
      title: "Continuing Education",
      description: "Paths for ongoing advanced study.",
      durationMinutes: 25n,
      courseId: 3n,
      orderIndex: 23n,
      createdAt: 0n,
    },
  ],
};

function courseMeta(course: Course) {
  const level = course.difficulty;
  const lessons =
    demoLessons[course.id.toString()]?.length ??
    (level === "beginner" ? 12 : level === "intermediate" ? 18 : 24);
  const duration = `${Math.ceil(Number(course.durationMinutes) / 60)} Weeks`;
  const students =
    level === "beginner" ? 1240 : level === "intermediate" ? 856 : 432;
  const rating =
    level === "beginner" ? 4.8 : level === "intermediate" ? 4.9 : 4.7;
  const topics =
    level === "beginner"
      ? [
          "Basic Poses",
          "Breathing Techniques",
          "Gentle Flows",
          "Meditation Basics",
        ]
      : level === "intermediate"
        ? ["Vinyasa Flows", "Balance Poses", "Core Strength", "Backbends"]
        : [
            "Inversions",
            "Arm Balances",
            "Advanced Pranayama",
            "Meditation Deep Dive",
          ];
  const color =
    level === "beginner"
      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300"
      : level === "intermediate"
        ? "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300"
        : "bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-300";
  const borderColor =
    level === "beginner"
      ? "border-emerald-200 dark:border-emerald-800"
      : level === "intermediate"
        ? "border-amber-200 dark:border-amber-800"
        : "border-rose-200 dark:border-rose-800";
  return {
    level,
    lessons,
    duration,
    students,
    rating,
    topics,
    color,
    borderColor,
  };
}

function useCourses() {
  return useQuery<Course[]>({
    queryKey: ["courses"],
    queryFn: async () => {
      const actor = createCourseActor();
      try {
        const result = await actor.listCourses();
        if (result && result.length > 0) return result;
      } catch {
        // fall through to demo
      }
      return demoCourses;
    },
  });
}

function useCourseLessons(courseId: bigint) {
  return useQuery<Lesson[]>({
    queryKey: ["lessons", courseId.toString()],
    queryFn: async () => {
      const actor = createCourseActor();
      try {
        const result = await actor.listLessons(courseId);
        if (result && result.length > 0) return result;
      } catch {
        // fall through to demo
      }
      return demoLessons[courseId.toString()] ?? [];
    },
  });
}

function useCourseProgress(courseId: bigint, enabled: boolean) {
  return useQuery<CourseProgress | null>({
    queryKey: ["courseProgress", courseId.toString()],
    queryFn: async () => {
      const actor = createCourseActor();
      return actor.getMyCourseProgress(courseId);
    },
    enabled,
  });
}

function useAllProgress(enabled: boolean) {
  return useQuery<CourseProgress[]>({
    queryKey: ["allProgress"],
    queryFn: async () => {
      const actor = createCourseActor();
      return actor.getMyProgressSummary();
    },
    enabled,
  });
}

function useLessonProgress(lessonId: bigint, enabled: boolean) {
  return useQuery<LessonProgress | null>({
    queryKey: ["lessonProgress", lessonId.toString()],
    queryFn: async () => {
      const actor = createCourseActor();
      return actor.getMyLessonProgress(lessonId);
    },
    enabled,
  });
}

function useMarkLessonComplete() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      lessonId,
      courseId,
      totalLessons,
    }: {
      lessonId: bigint;
      courseId: bigint;
      totalLessons: bigint;
    }) => {
      const actor = createCourseActor();
      return actor.markLessonComplete(lessonId, courseId, totalLessons);
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({
        queryKey: ["lessonProgress", vars.lessonId.toString()],
      });
      queryClient.invalidateQueries({
        queryKey: ["courseProgress", vars.courseId.toString()],
      });
    },
  });
}

function useMarkLessonIncomplete() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      lessonId,
      courseId,
      totalLessons,
    }: {
      lessonId: bigint;
      courseId: bigint;
      totalLessons: bigint;
    }) => {
      const actor = createCourseActor();
      return actor.markLessonIncomplete(lessonId, courseId, totalLessons);
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({
        queryKey: ["lessonProgress", vars.lessonId.toString()],
      });
      queryClient.invalidateQueries({
        queryKey: ["courseProgress", vars.courseId.toString()],
      });
    },
  });
}

function CourseCard({
  course,
  index,
  onClick,
  isLocked,
  progress,
  isAuthenticated,
}: {
  course: Course;
  index: number;
  onClick: () => void;
  isLocked: boolean;
  progress: CourseProgress | undefined;
  isAuthenticated: boolean;
}) {
  const meta = courseMeta(course);
  const completedCount = Number(progress?.completedLessons ?? 0n);
  const totalLessons = Number(progress?.totalLessons ?? BigInt(meta.lessons));
  const progressPercent =
    totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <Card
        className={`h-full transition-smooth hover:shadow-elevated cursor-pointer ${meta.borderColor} ${isLocked ? "opacity-60" : ""}`}
        onClick={onClick}
        data-ocid={`courses.item.${index + 1}`}
      >
        <CardHeader>
          <div className="flex items-center justify-between">
            <Badge variant="secondary" className={meta.color}>
              {meta.level}
            </Badge>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Star className="size-4 fill-amber-400 text-amber-400" />
              {meta.rating}
            </div>
          </div>
          <CardTitle className="font-display text-xl mt-2">
            {course.title}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">{course.description}</p>
          <div className="flex flex-wrap gap-2">
            {meta.topics.map((topic) => (
              <span
                key={topic}
                className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground"
              >
                {topic}
              </span>
            ))}
          </div>

          {/* Progress bar for authenticated users */}
          {isAuthenticated && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  {completedCount} / {totalLessons} lessons
                </span>
                <span>{progressPercent}%</span>
              </div>
              <Progress value={progressPercent} className="h-1.5" />
            </div>
          )}

          <div className="flex items-center gap-4 text-sm text-muted-foreground border-t pt-4">
            <span className="flex items-center gap-1">
              <BookOpen className="size-4" />
              {meta.lessons} lessons
            </span>
            <span className="flex items-center gap-1">
              <Clock className="size-4" />
              {meta.duration}
            </span>
            <span className="flex items-center gap-1">
              <Users className="size-4" />
              {meta.students}
            </span>
          </div>

          {isLocked ? (
            <Button
              variant="outline"
              className="w-full gap-1"
              disabled
              data-ocid={`courses.locked_${index + 1}_button`}
            >
              <Lock className="size-4" />
              Locked
            </Button>
          ) : (
            <Button
              className="w-full gap-1"
              data-ocid={`courses.enroll_${index + 1}_button`}
            >
              {progressPercent > 0 ? "Continue" : "Start Learning"}
              <ArrowRight className="size-4" />
            </Button>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

function VideoPlayer({
  lesson,
  onClose,
}: {
  lesson: Lesson;
  onClose: () => void;
}) {
  const videoUrl = lesson.videoUrl || "";
  const hasVideo = videoUrl && videoUrl.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      data-ocid="courses.video_modal"
    >
      <div className="relative w-full max-w-4xl rounded-xl bg-card p-4 shadow-2xl">
        <Button
          variant="ghost"
          size="icon"
          className="absolute -top-2 -right-2 z-10 rounded-full bg-background shadow-md"
          onClick={onClose}
          data-ocid="courses.video_close_button"
        >
          <X className="size-4" />
        </Button>
        <h3 className="font-display text-lg font-semibold mb-3">
          {lesson.title}
        </h3>
        <div className="video-player-container aspect-video bg-black flex items-center justify-center">
          {hasVideo ? (
            <video
              src={videoUrl}
              controls
              autoPlay
              className="w-full h-full rounded-lg"
              data-ocid="courses.video_player"
            >
              <track kind="captions" src="" label="English" />
            </video>
          ) : (
            <div className="text-center p-8">
              <Video className="mx-auto size-12 text-muted-foreground/50 mb-3" />
              <p className="text-muted-foreground">Video content coming soon</p>
              <p className="text-sm text-muted-foreground mt-1">
                {lesson.description}
              </p>
            </div>
          )}
        </div>
        <div className="mt-3 flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="size-4" />
            {lesson.durationMinutes} minutes
          </span>
        </div>
      </div>
    </motion.div>
  );
}

function CourseDetail({
  course,
  onBack,
  isLocked,
}: {
  course: Course;
  onBack: () => void;
  isLocked: boolean;
}) {
  const { isAuthenticated } = useAuth();
  const { data: lessons, isLoading: lessonsLoading } = useCourseLessons(
    course.id,
  );
  const { data: progress } = useCourseProgress(course.id, isAuthenticated);
  const markComplete = useMarkLessonComplete();
  const markIncomplete = useMarkLessonIncomplete();
  const meta = courseMeta(course);
  const [activeVideoLesson, setActiveVideoLesson] = useState<Lesson | null>(
    null,
  );

  const completedCount = Number(progress?.completedLessons ?? 0n);
  const totalLessons = Number(progress?.totalLessons ?? BigInt(meta.lessons));
  const progressPercent =
    totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  const handleToggleLesson = useCallback(
    (lessonId: bigint, completed: boolean) => {
      if (!isAuthenticated) return;
      if (completed) {
        markIncomplete.mutate({
          lessonId,
          courseId: course.id,
          totalLessons: BigInt(totalLessons),
        });
      } else {
        markComplete.mutate({
          lessonId,
          courseId: course.id,
          totalLessons: BigInt(totalLessons),
        });
      }
    },
    [isAuthenticated, course.id, totalLessons, markComplete, markIncomplete],
  );

  const handlePlayVideo = useCallback(
    (lesson: Lesson) => {
      if (isLocked) return;
      setActiveVideoLesson(lesson);
    },
    [isLocked],
  );

  return (
    <div className="flex flex-col">
      {activeVideoLesson && (
        <VideoPlayer
          lesson={activeVideoLesson}
          onClose={() => setActiveVideoLesson(null)}
        />
      )}

      <section className="bg-gradient-hero py-12">
        <div className="container px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Button
              variant="ghost"
              size="sm"
              className="mb-4 gap-1"
              onClick={onBack}
              data-ocid="courses.back_button"
            >
              <ArrowLeft className="size-4" />
              Back to Courses
            </Button>
            <div className="flex items-center gap-3 mb-3">
              <Badge variant="secondary" className={meta.color}>
                {meta.level}
              </Badge>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Star className="size-4 fill-amber-400 text-amber-400" />
                {meta.rating}
              </div>
              {isLocked && (
                <Badge variant="outline" className="gap-1">
                  <Lock className="size-3" />
                  Locked
                </Badge>
              )}
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-foreground md:text-4xl text-balance">
              {course.title}
            </h1>
            <p className="mt-3 text-lg text-muted-foreground max-w-2xl text-balance">
              {course.description}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <BookOpen className="size-4" />
                {meta.lessons} lessons
              </span>
              <span className="flex items-center gap-1">
                <Clock className="size-4" />
                {meta.duration}
              </span>
              <span className="flex items-center gap-1">
                <Users className="size-4" />
                {meta.students} students
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-12">
        <div className="container px-4 md:px-6">
          {isLocked ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="mb-8 rounded-xl border bg-muted/50 p-8 text-center"
              data-ocid="courses.locked_message"
            >
              <Lock className="mx-auto size-10 text-muted-foreground/50 mb-3" />
              <h3 className="font-display text-xl font-semibold text-foreground mb-2">
                Course Locked
              </h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                Complete all lessons in the previous level to unlock this
                course. Keep practicing and you&apos;ll get there!
              </p>
            </motion.div>
          ) : (
            isAuthenticated && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="mb-8 rounded-xl border bg-card p-6"
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-foreground">
                    Your Progress
                  </h3>
                  <span className="text-sm text-muted-foreground">
                    {completedCount} / {totalLessons} lessons
                  </span>
                </div>
                <Progress
                  value={progressPercent}
                  className="h-2"
                  data-ocid="courses.progress_bar"
                />
                <p className="mt-2 text-sm text-muted-foreground">
                  {progressPercent === 100
                    ? "Congratulations! You've completed this course."
                    : progressPercent > 0
                      ? "Keep going! You're making great progress."
                      : "Start your journey by completing your first lesson."}
                </p>
              </motion.div>
            )
          )}

          <h2 className="font-display text-2xl font-bold text-foreground mb-6">
            Lessons
          </h2>

          {lessonsLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton
                  key={`skeleton-lesson-${i + 1}-loading`}
                  className="h-16 w-full"
                />
              ))}
            </div>
          ) : !lessons || lessons.length === 0 ? (
            <div
              className="text-center py-12"
              data-ocid="courses.lessons_empty_state"
            >
              <BookOpen className="mx-auto size-10 text-muted-foreground/50 mb-3" />
              <p className="text-muted-foreground">
                No lessons available for this course yet.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {lessons.map((lesson, idx) => (
                <LessonRow
                  key={lesson.id.toString()}
                  lesson={lesson}
                  index={idx}
                  isAuthenticated={isAuthenticated}
                  courseId={course.id}
                  totalLessons={BigInt(totalLessons)}
                  onToggle={handleToggleLesson}
                  onPlay={handlePlayVideo}
                  isLocked={isLocked}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function LessonRow({
  lesson,
  index,
  isAuthenticated,
  courseId,
  totalLessons,
  onToggle,
  onPlay,
  isLocked,
}: {
  lesson: Lesson;
  index: number;
  isAuthenticated: boolean;
  courseId: bigint;
  totalLessons: bigint;
  onToggle: (lessonId: bigint, completed: boolean) => void;
  onPlay: (lesson: Lesson) => void;
  isLocked: boolean;
}) {
  const { data: progress } = useLessonProgress(lesson.id, isAuthenticated);
  const completed = progress?.completed ?? false;
  void courseId;
  void totalLessons;

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className={`flex items-center gap-4 rounded-lg border p-4 transition-smooth hover:shadow-soft ${completed ? "bg-accent/5 border-accent/20" : "bg-card"}`}
      data-ocid={`courses.lesson.item.${index + 1}`}
    >
      <button
        type="button"
        onClick={() => onPlay(lesson)}
        disabled={isLocked}
        className={`flex size-10 shrink-0 items-center justify-center rounded-full transition-smooth ${completed ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary"} ${isLocked ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
        aria-label={`Play ${lesson.title}`}
        data-ocid={`courses.lesson.play_button.${index + 1}`}
      >
        {completed ? (
          <CheckCircle2 className="size-5" />
        ) : (
          <Play className="size-5" />
        )}
      </button>
      <div className="min-w-0 flex-1">
        <h4 className="font-medium text-foreground truncate">{lesson.title}</h4>
        <p className="text-sm text-muted-foreground truncate">
          {lesson.description}
        </p>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <span className="flex items-center gap-1 text-sm text-muted-foreground">
          <Clock className="size-4" />
          {lesson.durationMinutes}m
        </span>
        {isAuthenticated && !isLocked && (
          <Checkbox
            checked={completed}
            onCheckedChange={() => onToggle(lesson.id, completed)}
            data-ocid={`courses.lesson.checkbox.${index + 1}`}
            aria-label={`Mark lesson ${lesson.title} as ${completed ? "incomplete" : "complete"}`}
          />
        )}
      </div>
    </motion.div>
  );
}

function ContinueWatching({
  onSelectCourse,
}: {
  onSelectCourse: (course: Course) => void;
}) {
  const { isAuthenticated } = useAuth();
  const { data: courses } = useCourses();
  const { data: allProgress } = useAllProgress(isAuthenticated);

  const nextLesson = useMemo(() => {
    if (!courses || !allProgress || allProgress.length === 0) return null;

    for (const course of courses) {
      const progress = allProgress.find(
        (p) => p.courseId.toString() === course.id.toString(),
      );
      if (progress) {
        const completed = Number(progress.completedLessons);
        const total = Number(progress.totalLessons);
        if (completed < total) {
          return { course, completed, total };
        }
      }
    }
    return null;
  }, [courses, allProgress]);

  if (!isAuthenticated || !nextLesson) return null;

  const percent = Math.round((nextLesson.completed / nextLesson.total) * 100);

  return (
    <section className="py-8">
      <div className="container px-4 md:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-4"
        >
          <h2 className="font-display text-2xl font-bold text-foreground">
            Continue Watching
          </h2>
          <p className="text-muted-foreground">Pick up where you left off</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <Card
            className="cursor-pointer transition-smooth hover:shadow-elevated overflow-hidden"
            onClick={() => onSelectCourse(nextLesson.course)}
            data-ocid="courses.continue_card"
          >
            <div className="flex flex-col md:flex-row">
              <div className="bg-gradient-warm p-6 md:w-64 flex items-center justify-center">
                <div className="text-center">
                  <Play className="mx-auto size-10 text-primary mb-2" />
                  <p className="text-sm font-medium text-foreground">Resume</p>
                </div>
              </div>
              <div className="flex-1 p-6">
                <h3 className="font-display text-xl font-semibold text-foreground">
                  {nextLesson.course.title}
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Lesson {nextLesson.completed + 1} of {nextLesson.total}
                </p>
                <div className="mt-4 space-y-1">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{nextLesson.completed} completed</span>
                    <span>{percent}%</span>
                  </div>
                  <Progress value={percent} className="h-2" />
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}

function CoursesPage() {
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const { data: courses, isLoading } = useCourses();
  const { isAuthenticated } = useAuth();
  const { data: allProgress } = useAllProgress(isAuthenticated);

  const isCourseLocked = useCallback(
    (course: Course): boolean => {
      if (!isAuthenticated || !allProgress) return false;

      const level = course.difficulty;
      if (level === "beginner") return false;

      const beginnerProgress = allProgress.find((p) => {
        const c = courses?.find(
          (co) => co.id.toString() === p.courseId.toString(),
        );
        return c?.difficulty === "beginner";
      });

      if (level === "intermediate") {
        const beginnerCompleted = beginnerProgress
          ? Number(beginnerProgress.completedLessons) >=
            Number(beginnerProgress.totalLessons)
          : false;
        return !beginnerCompleted;
      }

      if (level === "advanced") {
        const intermediateProgress = allProgress.find((p) => {
          const c = courses?.find(
            (co) => co.id.toString() === p.courseId.toString(),
          );
          return c?.difficulty === "intermediate";
        });
        const intermediateCompleted = intermediateProgress
          ? Number(intermediateProgress.completedLessons) >=
            Number(intermediateProgress.totalLessons)
          : false;
        return !intermediateCompleted;
      }

      return false;
    },
    [isAuthenticated, allProgress, courses],
  );

  if (selectedCourse) {
    return (
      <CourseDetail
        course={selectedCourse}
        onBack={() => setSelectedCourse(null)}
        isLocked={isCourseLocked(selectedCourse)}
      />
    );
  }

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="bg-gradient-hero py-16">
        <div className="container px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mx-auto max-w-3xl text-center"
          >
            <h1 className="font-display text-4xl font-bold tracking-tight text-foreground md:text-5xl text-balance">
              Yoga <span className="text-primary">Courses</span>
            </h1>
            <p className="mt-4 text-lg text-muted-foreground text-balance">
              Structured learning paths designed to take you from your first
              pose to advanced mastery. Complete each level to unlock the next.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Continue Watching */}
      <ContinueWatching onSelectCourse={setSelectedCourse} />

      {/* Courses Grid */}
      <section className="py-16">
        <div className="container px-4 md:px-6">
          {isLoading ? (
            <div className="grid gap-6 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton
                  key={`skeleton-course-${i + 1}-loading`}
                  className="h-80 w-full"
                />
              ))}
            </div>
          ) : !courses || courses.length === 0 ? (
            <div className="text-center py-12" data-ocid="courses.empty_state">
              <BookOpen className="mx-auto size-10 text-muted-foreground/50 mb-3" />
              <p className="text-muted-foreground">
                No courses available at the moment.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-3">
              {courses.map((course, index) => {
                const progress = allProgress?.find(
                  (p) => p.courseId.toString() === course.id.toString(),
                );
                return (
                  <CourseCard
                    key={course.id.toString()}
                    course={course}
                    index={index}
                    onClick={() => setSelectedCourse(course)}
                    isLocked={isCourseLocked(course)}
                    progress={progress}
                    isAuthenticated={isAuthenticated}
                  />
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Unlock Info */}
      {isAuthenticated && (
        <section className="bg-muted/30 py-12">
          <div className="container px-4 md:px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="mx-auto max-w-3xl text-center"
            >
              <div className="flex items-center justify-center gap-2 mb-3">
                <Unlock className="size-6 text-primary" />
                <h2 className="font-display text-2xl font-bold text-foreground">
                  Unlock System
                </h2>
              </div>
              <p className="text-muted-foreground">
                Complete all lessons in each level to unlock the next. Your
                progress is saved automatically.
              </p>
            </motion.div>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {[
                {
                  level: "Beginner",
                  status: "Available",
                  icon: BookOpen,
                  desc: "Start your journey here. All beginner courses are open.",
                },
                {
                  level: "Intermediate",
                  status: "Locked",
                  icon: Lock,
                  desc: "Complete all Beginner lessons to unlock Intermediate courses.",
                },
                {
                  level: "Advanced",
                  status: "Locked",
                  icon: Lock,
                  desc: "Complete all Intermediate lessons to unlock Advanced courses.",
                },
              ].map((item, index) => (
                <motion.div
                  key={item.level}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="rounded-xl border bg-card p-6 text-center"
                >
                  <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-primary/10">
                    <item.icon className="size-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground">
                    {item.level}
                  </h3>
                  <Badge variant="outline" className="mt-2">
                    {item.status}
                  </Badge>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {item.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Course Path */}
      <section className="py-16">
        <div className="container px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mx-auto max-w-3xl text-center"
          >
            <h2 className="font-display text-3xl font-bold text-foreground">
              Your Learning Path
            </h2>
            <p className="mt-3 text-muted-foreground">
              Progress through our structured curriculum at your own pace
            </p>
          </motion.div>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Foundation",
                desc: "Master the basics with proper alignment and breath awareness",
              },
              {
                step: "02",
                title: "Growth",
                desc: "Build strength and flexibility with dynamic sequences",
              },
              {
                step: "03",
                title: "Mastery",
                desc: "Achieve advanced poses and deep meditative states",
              },
            ].map((item, index) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="text-center"
              >
                <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-primary/10 font-display text-2xl font-bold text-primary">
                  {item.step}
                </div>
                <h3 className="font-semibold text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
