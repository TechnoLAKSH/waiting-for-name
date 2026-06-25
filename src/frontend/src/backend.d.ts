import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface UserProfile {
    age?: bigint;
    weight?: bigint;
    height?: bigint;
    dailyPracticeTime?: DailyPracticeTime;
    fitnessGoal?: FitnessGoal;
    userId: UserId;
    fullName: string;
    updatedAt: Timestamp;
    gender?: Gender;
    yogaExperience?: YogaExperience;
}
export interface ContactFormInput {
    subject: string;
    name: string;
    email: string;
    message: string;
}
export type Timestamp = bigint;
export interface ContactSubmission {
    id: bigint;
    subject: string;
    name: string;
    submittedAt: Timestamp;
    email: Email;
    message: string;
}
export interface UserAccount {
    id: UserId;
    emailVerified: boolean;
    username: Username;
    createdAt: Timestamp;
    role: Role;
    email: Email;
    passwordHash: string;
}
export interface NextLesson {
    lessonId: LessonId;
    difficulty: Difficulty;
    lessonTitle: string;
    courseTitle: string;
    courseId: CourseId;
}
export interface Course {
    id: CourseId;
    title: string;
    difficulty: Difficulty;
    createdAt: Timestamp;
    description: string;
    updatedAt: Timestamp;
    durationMinutes: bigint;
    image?: ExternalBlob;
}
export interface Lesson {
    id: LessonId;
    title: string;
    video?: ExternalBlob;
    createdAt: Timestamp;
    description: string;
    durationMinutes: bigint;
    videoUrl?: string;
    courseId: CourseId;
    orderIndex: bigint;
}
export interface UserWithProfile {
    account: UserAccount;
    profile?: UserProfile;
}
export interface RegisterInput {
    username: string;
    password: string;
    email: string;
}
export type CourseId = bigint;
export interface ChatMessage {
    id: bigint;
    content: string;
    userId: UserId;
    role: Variant_user_assistant;
    timestamp: Timestamp;
}
export type Username = string;
export interface PlatformStats {
    activeUsers: bigint;
    totalLessons: bigint;
    totalCompletions: bigint;
    totalContactSubmissions: bigint;
    totalUsers: bigint;
    totalCourses: bigint;
}
export type AuthResult = {
    __kind__: "error";
    error: string;
} | {
    __kind__: "success";
    success: {
        token: string;
        userId: UserId;
        role: Role;
    };
};
export type Email = string;
export interface LoginInput {
    username: string;
    password: string;
}
export type LessonId = bigint;
export interface LessonInput {
    title: string;
    video?: ExternalBlob;
    description: string;
    durationMinutes: bigint;
    videoUrl?: string;
    courseId: CourseId;
    orderIndex: bigint;
}
export interface CourseInput {
    title: string;
    difficulty: Difficulty;
    description: string;
    durationMinutes: bigint;
    image?: ExternalBlob;
}
export type UserId = Principal;
export interface UnlockStatus {
    isLocked: boolean;
    courseId: CourseId;
    reason?: string;
}
export interface CourseProgress {
    startedAt: Timestamp;
    totalLessons: bigint;
    userId: UserId;
    completedLessons: bigint;
    courseId: CourseId;
    lastAccessedAt: Timestamp;
}
export interface LessonProgress {
    lessonId: LessonId;
    completedAt?: Timestamp;
    userId: UserId;
    completed: boolean;
    courseId: CourseId;
}
export interface ProfileInput {
    age?: bigint;
    weight?: bigint;
    height?: bigint;
    dailyPracticeTime?: DailyPracticeTime;
    fitnessGoal?: FitnessGoal;
    fullName: string;
    gender?: Gender;
    yogaExperience?: YogaExperience;
}
export interface ProgressSummary {
    totalLessonsCompleted: bigint;
    overallProgressPercent: bigint;
    practiceHoursEstimate: bigint;
    totalCoursesStarted: bigint;
    totalCoursesCompleted: bigint;
    currentStreak: bigint;
}
export enum DailyPracticeTime {
    lessThan15Min = "lessThan15Min",
    min30to60 = "min30to60",
    min15to30 = "min15to30",
    moreThan60Min = "moreThan60Min"
}
export enum FitnessGoal {
    generalFitness = "generalFitness",
    weightLoss = "weightLoss",
    stressRelief = "stressRelief",
    flexibility = "flexibility",
    strength = "strength"
}
export enum Gender {
    other = "other",
    female = "female",
    male = "male",
    preferNotToSay = "preferNotToSay"
}
export enum Role {
    admin = "admin",
    user = "user"
}
export enum Variant_user_assistant {
    user = "user",
    assistant = "assistant"
}
export enum YogaExperience {
    intermediate = "intermediate",
    beginner = "beginner",
    advanced = "advanced"
}
export interface backendInterface {
    clearChatHistory(): Promise<boolean>;
    createCourse(input: CourseInput): Promise<Course>;
    createLesson(input: LessonInput): Promise<Lesson>;
    createProfile(input: ProfileInput): Promise<UserProfile>;
    deleteCourse(courseId: bigint): Promise<boolean>;
    deleteLesson(lessonId: bigint): Promise<boolean>;
    getAllUsers(): Promise<Array<UserWithProfile>>;
    getChatHistory(): Promise<Array<ChatMessage>>;
    getContactSubmissions(): Promise<Array<ContactSubmission>>;
    getContinueWatching(): Promise<NextLesson | null>;
    getCourse(courseId: bigint): Promise<Course | null>;
    getCourseUnlockStatus(courseId: bigint): Promise<UnlockStatus | null>;
    getCurrentUser(): Promise<UserAccount | null>;
    getLesson(lessonId: bigint): Promise<Lesson | null>;
    getMyCourseProgress(courseId: bigint): Promise<CourseProgress | null>;
    getMyCourseUnlockStatus(courseId: bigint): Promise<UnlockStatus | null>;
    getMyDashboardStats(): Promise<ProgressSummary>;
    getMyLessonProgress(lessonId: bigint): Promise<LessonProgress | null>;
    getMyProfile(): Promise<UserProfile | null>;
    getMyProgressSummary(): Promise<Array<CourseProgress>>;
    getPlatformStats(): Promise<PlatformStats>;
    hasProfile(): Promise<boolean>;
    listContactSubmissions(): Promise<Array<ContactSubmission>>;
    listCourses(): Promise<Array<Course>>;
    listCoursesByDifficulty(difficulty: Difficulty): Promise<Array<Course>>;
    listLessons(courseId: bigint): Promise<Array<Lesson>>;
    login(input: LoginInput): Promise<AuthResult>;
    markLessonComplete(lessonId: bigint, courseId: bigint, totalLessons: bigint): Promise<LessonProgress>;
    markLessonIncomplete(lessonId: bigint, courseId: bigint, totalLessons: bigint): Promise<LessonProgress>;
    register(input: RegisterInput): Promise<AuthResult>;
    requestPasswordReset(email: string): Promise<void>;
    resetPassword(token: string, newPassword: string): Promise<AuthResult>;
    sendChatMessage(content: string): Promise<ChatMessage>;
    submitContactForm(input: ContactFormInput): Promise<ContactSubmission>;
    updateCourse(courseId: bigint, input: CourseInput): Promise<Course | null>;
    updateLesson(lessonId: bigint, input: LessonInput): Promise<Lesson | null>;
    updateProfile(input: ProfileInput): Promise<UserProfile | null>;
    verifyEmailToken(token: string): Promise<boolean>;
}
