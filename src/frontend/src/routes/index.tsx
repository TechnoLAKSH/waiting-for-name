import { Button } from "@/components/ui/button";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Heart, Sparkles, Zap } from "lucide-react";
import { motion } from "motion/react";

export const Route = createFileRoute("/")({
  component: HomePage,
});

const features = [
  {
    icon: Sparkles,
    title: "Beginner Friendly",
    description:
      "Start your yoga journey with easy-to-follow guided sessions designed for newcomers.",
  },
  {
    icon: Heart,
    title: "Mind & Body",
    description:
      "Balance your mental and physical wellbeing through ancient practices adapted for modern life.",
  },
  {
    icon: Zap,
    title: "Progressive Learning",
    description:
      "Advance from basic poses to complex sequences with structured course pathways.",
  },
];

const courses = [
  {
    title: "Beginner Yoga",
    level: "Beginner",
    duration: "4 Weeks",
    description:
      "Learn foundational poses, breathing techniques, and basic sequences.",
    color:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300",
  },
  {
    title: "Intermediate Yoga",
    level: "Intermediate",
    duration: "6 Weeks",
    description:
      "Build strength and flexibility with dynamic flows and deeper stretches.",
    color:
      "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300",
  },
  {
    title: "Advanced Yoga",
    level: "Advanced",
    duration: "8 Weeks",
    description:
      "Master complex asanas, inversions, and advanced pranayama techniques.",
    color: "bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-300",
  },
];

function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative flex min-h-[80vh] items-center bg-gradient-hero">
        <div className="container px-4 py-20 md:px-6">
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="flex flex-col gap-6"
            >
              <div className="inline-flex w-fit items-center rounded-full border bg-card px-3 py-1 text-sm font-medium text-muted-foreground">
                <Sparkles className="mr-2 size-4 text-accent" />
                Premium Yoga Learning
              </div>
              <h1 className="font-display text-4xl font-bold tracking-tight text-foreground md:text-5xl lg:text-6xl text-balance">
                Find Your Inner <span className="text-primary">Balance</span>
              </h1>
              <p className="max-w-[600px] text-lg text-muted-foreground text-balance">
                Discover the transformative power of yoga with Yogima. From
                beginner basics to advanced practices, embark on a journey of
                wellness and mindfulness.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/courses">
                  <Button
                    size="lg"
                    className="gap-2"
                    data-ocid="hero.explore_courses_button"
                  >
                    Explore Courses
                    <ArrowRight className="size-4" />
                  </Button>
                </Link>
                <Link to="/about">
                  <Button
                    variant="outline"
                    size="lg"
                    data-ocid="hero.learn_more_button"
                  >
                    Learn More
                  </Button>
                </Link>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
              className="hidden lg:flex items-center justify-center"
            >
              <div className="relative">
                <div className="absolute -inset-4 rounded-3xl bg-gradient-to-br from-primary/10 to-accent/10 blur-2xl" />
                <div className="relative flex aspect-square w-full max-w-md items-center justify-center rounded-3xl border bg-card p-8 shadow-elevated">
                  <div className="text-center">
                    <div className="mx-auto mb-4 flex size-20 items-center justify-center rounded-full bg-primary/10">
                      <Sparkles className="size-10 text-primary" />
                    </div>
                    <h3 className="font-display text-2xl font-bold text-foreground">
                      Yogima
                    </h3>
                    <p className="mt-2 text-muted-foreground">
                      Your path to wellness begins here
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-muted/30 py-20">
        <div className="container px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mb-12 text-center"
          >
            <h2 className="font-display text-3xl font-bold text-foreground md:text-4xl">
              Why Choose Yogima
            </h2>
            <p className="mt-3 text-muted-foreground">
              A holistic approach to yoga and wellness
            </p>
          </motion.div>
          <div className="grid gap-6 md:grid-cols-3">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="rounded-xl border bg-card p-6 shadow-soft transition-smooth hover:shadow-elevated"
              >
                <div className="mb-4 flex size-12 items-center justify-center rounded-lg bg-primary/10">
                  <feature.icon className="size-6 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Courses Preview Section */}
      <section className="py-20">
        <div className="container px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mb-12 text-center"
          >
            <h2 className="font-display text-3xl font-bold text-foreground md:text-4xl">
              Our Courses
            </h2>
            <p className="mt-3 text-muted-foreground">
              Structured pathways for every skill level
            </p>
          </motion.div>
          <div className="grid gap-6 md:grid-cols-3">
            {courses.map((course, index) => (
              <motion.div
                key={course.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="group rounded-xl border bg-card p-6 shadow-soft transition-smooth hover:shadow-elevated"
              >
                <div
                  className={cn(
                    "mb-4 inline-flex rounded-full px-3 py-1 text-xs font-medium",
                    course.color,
                  )}
                >
                  {course.level}
                </div>
                <h3 className="font-display text-xl font-bold text-foreground">
                  {course.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {course.description}
                </p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    {course.duration}
                  </span>
                  <Link to="/courses">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="gap-1"
                      data-ocid={`home.course_${index + 1}_button`}
                    >
                      View
                      <ArrowRight className="size-4" />
                    </Button>
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-muted/30 py-20">
        <div className="container px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center text-center"
          >
            <h2 className="font-display text-3xl font-bold text-foreground md:text-4xl text-balance">
              Ready to Begin Your Journey?
            </h2>
            <p className="mt-3 max-w-[600px] text-muted-foreground text-balance">
              Join thousands of practitioners who have transformed their lives
              through yoga with Yogima.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/register">
                <Button size="lg" data-ocid="hero.cta_register_button">
                  Get Started
                </Button>
              </Link>
              <Link to="/contact">
                <Button
                  variant="outline"
                  size="lg"
                  data-ocid="hero.cta_contact_button"
                >
                  Contact Us
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

import { cn } from "@/lib/utils";
