import { type ExternalBlob, createActor } from "@/backend";
import type { ProfileInput, UserProfile } from "@/backend";
import {
  DailyPracticeTime,
  FitnessGoal,
  Gender,
  YogaExperience,
} from "@/backend";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { type AuthUserProfile, useAuth } from "@/context/AuthContext";
import { createFileRoute } from "@tanstack/react-router";
import { Save, User } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
});

const CAFFEINE_HOST =
  (import.meta.env.VITE_CAFFEINE_HOST as string) || "http://localhost:4943";

function createProfileActor() {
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

function profileToFormData(profile: UserProfile): AuthUserProfile {
  return {
    fullName: profile.fullName,
    age: profile.age ? Number(profile.age) : 0,
    gender: profile.gender || "",
    height: profile.height ? Number(profile.height) : 0,
    weight: profile.weight ? Number(profile.weight) : 0,
    fitnessGoal: profile.fitnessGoal || "",
    yogaExperience: profile.yogaExperience || "",
    dailyPracticeTime: profile.dailyPracticeTime || "",
  };
}

function parseGender(value: string): Gender | undefined {
  if (!value) return undefined;
  if (value === "Male") return Gender.male;
  if (value === "Female") return Gender.female;
  if (value === "Other") return Gender.other;
  return Gender.preferNotToSay;
}

function parseFitnessGoal(value: string): FitnessGoal | undefined {
  if (!value) return undefined;
  if (value === "Weight Loss") return FitnessGoal.weightLoss;
  if (value === "Muscle Gain") return FitnessGoal.strength;
  if (value === "Flexibility") return FitnessGoal.flexibility;
  if (value === "Stress Relief") return FitnessGoal.stressRelief;
  if (value === "General Fitness") return FitnessGoal.generalFitness;
  return FitnessGoal.generalFitness;
}

function parseYogaExperience(value: string): YogaExperience | undefined {
  if (!value) return undefined;
  if (value === "Beginner") return YogaExperience.beginner;
  if (value === "Intermediate") return YogaExperience.intermediate;
  return YogaExperience.advanced;
}

function parseDailyPracticeTime(value: string): DailyPracticeTime | undefined {
  if (!value) return undefined;
  if (value === "Less than 15 minutes") return DailyPracticeTime.lessThan15Min;
  if (value === "15-30 minutes") return DailyPracticeTime.min15to30;
  if (value === "30-60 minutes") return DailyPracticeTime.min30to60;
  return DailyPracticeTime.moreThan60Min;
}

function formDataToProfileInput(data: AuthUserProfile): ProfileInput {
  return {
    fullName: data.fullName,
    age: data.age ? BigInt(data.age) : undefined,
    gender: parseGender(data.gender),
    height: data.height ? BigInt(data.height) : undefined,
    weight: data.weight ? BigInt(data.weight) : undefined,
    fitnessGoal: parseFitnessGoal(data.fitnessGoal),
    yogaExperience: parseYogaExperience(data.yogaExperience),
    dailyPracticeTime: parseDailyPracticeTime(data.dailyPracticeTime),
  };
}

function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [formData, setFormData] = useState<AuthUserProfile>({
    fullName: user?.profile?.fullName || "",
    age: user?.profile?.age || 0,
    gender: user?.profile?.gender || "",
    height: user?.profile?.height || 0,
    weight: user?.profile?.weight || 0,
    fitnessGoal: user?.profile?.fitnessGoal || "",
    yogaExperience: user?.profile?.yogaExperience || "",
    dailyPracticeTime: user?.profile?.dailyPracticeTime || "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function fetchProfile() {
      setIsLoading(true);
      try {
        const actor = createProfileActor();
        const profile = await actor.getMyProfile();
        if (!cancelled && profile) {
          const data = profileToFormData(profile);
          setFormData(data);
          updateProfile(data);
        }
      } catch {
        // ignore fetch errors
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    fetchProfile();
    return () => {
      cancelled = true;
    };
  }, [updateProfile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const actor = createProfileActor();
      const hasExisting = await actor.hasProfile();
      const input = formDataToProfileInput(formData);
      let result: UserProfile | null;
      if (hasExisting) {
        result = await actor.updateProfile(input);
      } else {
        result = await actor.createProfile(input);
      }
      if (result) {
        const data = profileToFormData(result);
        setFormData(data);
        updateProfile(data);
        toast.success("Profile saved successfully!");
      } else {
        toast.error("Failed to save profile.");
      }
    } catch {
      toast.error("An error occurred while saving.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="flex flex-col">
        {/* Hero */}
        <section className="bg-gradient-hero py-12">
          <div className="container px-4 md:px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex items-center gap-3"
            >
              <div className="flex size-12 items-center justify-center rounded-full bg-primary/10">
                <User className="size-6 text-primary" />
              </div>
              <div>
                <h1 className="font-display text-3xl font-bold text-foreground">
                  Profile Setup
                </h1>
                <p className="text-muted-foreground">
                  Complete your wellness profile
                </p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Form */}
        <section className="py-12">
          <div className="container px-4 md:px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="mx-auto max-w-2xl"
            >
              <form
                onSubmit={handleSubmit}
                className="rounded-xl border bg-card p-8 shadow-soft"
                data-ocid="profile.form"
              >
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input
                      id="fullName"
                      placeholder="Enter your full name"
                      value={formData.fullName}
                      onChange={(e) =>
                        setFormData({ ...formData, fullName: e.target.value })
                      }
                      disabled={isLoading}
                      data-ocid="profile.full_name_input"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="age">Age</Label>
                    <Input
                      id="age"
                      type="number"
                      placeholder="Your age"
                      value={formData.age || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          age: Number(e.target.value),
                        })
                      }
                      disabled={isLoading}
                      data-ocid="profile.age_input"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gender">Gender</Label>
                    <Select
                      value={formData.gender}
                      onValueChange={(value) =>
                        setFormData({ ...formData, gender: value })
                      }
                      disabled={isLoading}
                    >
                      <SelectTrigger
                        id="gender"
                        data-ocid="profile.gender_select"
                      >
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                        <SelectItem value="Prefer not to say">
                          Prefer not to say
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="height">Height (cm)</Label>
                    <Input
                      id="height"
                      type="number"
                      placeholder="Height in cm"
                      value={formData.height || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          height: Number(e.target.value),
                        })
                      }
                      disabled={isLoading}
                      data-ocid="profile.height_input"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="weight">Weight (kg)</Label>
                    <Input
                      id="weight"
                      type="number"
                      placeholder="Weight in kg"
                      value={formData.weight || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          weight: Number(e.target.value),
                        })
                      }
                      disabled={isLoading}
                      data-ocid="profile.weight_input"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="fitnessGoal">Fitness Goal</Label>
                    <Select
                      value={formData.fitnessGoal}
                      onValueChange={(value) =>
                        setFormData({ ...formData, fitnessGoal: value })
                      }
                      disabled={isLoading}
                    >
                      <SelectTrigger
                        id="fitnessGoal"
                        data-ocid="profile.fitness_goal_select"
                      >
                        <SelectValue placeholder="Select goal" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Weight Loss">Weight Loss</SelectItem>
                        <SelectItem value="Muscle Gain">Muscle Gain</SelectItem>
                        <SelectItem value="Flexibility">Flexibility</SelectItem>
                        <SelectItem value="Stress Relief">
                          Stress Relief
                        </SelectItem>
                        <SelectItem value="General Fitness">
                          General Fitness
                        </SelectItem>
                        <SelectItem value="Maintain Fitness">
                          Maintain Fitness
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="yogaExperience">Yoga Experience</Label>
                    <Select
                      value={formData.yogaExperience}
                      onValueChange={(value) =>
                        setFormData({ ...formData, yogaExperience: value })
                      }
                      disabled={isLoading}
                    >
                      <SelectTrigger
                        id="yogaExperience"
                        data-ocid="profile.yoga_experience_select"
                      >
                        <SelectValue placeholder="Select experience" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Beginner">Beginner</SelectItem>
                        <SelectItem value="Intermediate">
                          Intermediate
                        </SelectItem>
                        <SelectItem value="Advanced">Advanced</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dailyPracticeTime">
                      Daily Practice Time
                    </Label>
                    <Select
                      value={formData.dailyPracticeTime}
                      onValueChange={(value) =>
                        setFormData({ ...formData, dailyPracticeTime: value })
                      }
                      disabled={isLoading}
                    >
                      <SelectTrigger
                        id="dailyPracticeTime"
                        data-ocid="profile.practice_time_select"
                      >
                        <SelectValue placeholder="Select time" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Less than 15 minutes">
                          Less than 15 minutes
                        </SelectItem>
                        <SelectItem value="15-30 minutes">
                          15-30 minutes
                        </SelectItem>
                        <SelectItem value="30-60 minutes">
                          30-60 minutes
                        </SelectItem>
                        <SelectItem value="60+ minutes">60+ minutes</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="mt-6">
                  <Button
                    type="submit"
                    className="gap-2"
                    disabled={isLoading || isSaving}
                    data-ocid="profile.save_button"
                  >
                    <Save className="size-4" />
                    {isSaving ? "Saving..." : "Save Profile"}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        </section>
      </div>
    </ProtectedRoute>
  );
}
