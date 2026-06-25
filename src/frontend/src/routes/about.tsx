import { createFileRoute } from "@tanstack/react-router";
import { Award, Heart, Target, Users } from "lucide-react";
import { motion } from "motion/react";

export const Route = createFileRoute("/about")({
  component: AboutPage,
});

const values = [
  {
    icon: Heart,
    title: "Holistic Wellness",
    description:
      "We believe in nurturing both mind and body through integrated yoga practices that promote overall wellbeing.",
  },
  {
    icon: Target,
    title: "Personalized Growth",
    description:
      "Every practitioner is unique. Our courses adapt to your pace, goals, and experience level.",
  },
  {
    icon: Users,
    title: "Inclusive Community",
    description:
      "Yoga is for everyone. We welcome practitioners of all ages, backgrounds, and fitness levels.",
  },
  {
    icon: Award,
    title: "Expert Guidance",
    description:
      "Learn from carefully curated content based on traditional yoga principles and modern understanding.",
  },
];

function AboutPage() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="bg-gradient-hero py-20">
        <div className="container px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mx-auto max-w-3xl text-center"
          >
            <h1 className="font-display text-4xl font-bold tracking-tight text-foreground md:text-5xl text-balance">
              About <span className="text-primary">Yogima</span>
            </h1>
            <p className="mt-4 text-lg text-muted-foreground text-balance">
              Yogima is a premium yoga learning platform dedicated to making
              authentic yoga practices accessible to everyone. We combine
              traditional wisdom with modern teaching methods to create a
              transformative learning experience.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-20">
        <div className="container px-4 md:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <h2 className="font-display text-3xl font-bold text-foreground">
                Our Mission
              </h2>
              <p className="mt-4 text-muted-foreground">
                To empower individuals worldwide to discover the life-changing
                benefits of yoga through accessible, high-quality instruction
                that honors tradition while embracing innovation.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-muted/30 py-20">
        <div className="container px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mb-12 text-center"
          >
            <h2 className="font-display text-3xl font-bold text-foreground">
              Our Values
            </h2>
            <p className="mt-3 text-muted-foreground">
              The principles that guide everything we do
            </p>
          </motion.div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="rounded-xl border bg-card p-6 text-center shadow-soft transition-smooth hover:shadow-elevated"
              >
                <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-lg bg-primary/10">
                  <value.icon className="size-6 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground">{value.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {value.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="py-20">
        <div className="container px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mx-auto max-w-3xl"
          >
            <h2 className="font-display text-3xl font-bold text-foreground text-center">
              Our Story
            </h2>
            <div className="mt-8 space-y-4 text-muted-foreground">
              <p>
                Yogima was born from a simple belief: that everyone deserves
                access to quality yoga instruction. What started as a small
                passion project has grown into a comprehensive platform serving
                practitioners across the globe.
              </p>
              <p>
                Our curriculum is carefully structured to take you from your
                very first pose to advanced practices, with each course building
                upon the last. We focus on proper alignment, breath awareness,
                and mindful movement to ensure a safe and effective practice.
              </p>
              <p>
                Whether you are seeking stress relief, physical fitness,
                spiritual growth, or all of the above, Yogima provides the
                guidance and community to support your journey.
              </p>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
