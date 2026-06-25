import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Map "mo:core/Map";
import List "mo:core/List";
import Types "../types";
import CourseTypes "../types/course";
import CommonTypes "../types/common";
import Iter "mo:core/Iter";
import Int "mo:core/Int";

module {
  public type Course = CourseTypes.Course;
  public type Lesson = CourseTypes.Lesson;
  public type CourseInput = CourseTypes.CourseInput;
  public type LessonInput = CourseTypes.LessonInput;
  public type Difficulty = CommonTypes.Difficulty;

  public func createCourse(
    courses : Map.Map<Nat, Course>,
    nextCourseId : { var value : Nat },
    input : CourseInput,
  ) : Course {
    let id = nextCourseId.value;
    nextCourseId.value += 1;
    let now = Int.abs(Time.now());
    let course : Course = {
      id;
      title = input.title;
      description = input.description;
      difficulty = input.difficulty;
      durationMinutes = input.durationMinutes;
      image = input.image;
      createdAt = now;
      updatedAt = now;
    };
    courses.add(id, course);
    course
  };

  public func updateCourse(
    courses : Map.Map<Nat, Course>,
    courseId : Nat,
    input : CourseInput,
  ) : ?Course {
    switch (courses.get(courseId)) {
      case (?existing) {
        let now = Int.abs(Time.now());
        let updated : Course = {
          existing with
          title = input.title;
          description = input.description;
          difficulty = input.difficulty;
          durationMinutes = input.durationMinutes;
          image = input.image;
          updatedAt = now;
        };
        courses.add(courseId, updated);
        ?updated
      };
      case null { null };
    }
  };

  public func deleteCourse(
    courses : Map.Map<Nat, Course>,
    lessons : Map.Map<Nat, Lesson>,
    courseId : Nat,
  ) : Bool {
    switch (courses.get(courseId)) {
      case (?_) {
        courses.remove(courseId);
        // Also delete all lessons belonging to this course
        let toDelete = Iter.toArray(
          Iter.map(
            lessons.entries().filter(
              func((_, lesson)) { lesson.courseId == courseId }
            ),
            func((id, _)) { id }
          )
        );
        for (id in toDelete.vals()) {
          lessons.remove(id);
        };
        true
      };
      case null { false };
    }
  };

  public func getCourse(courses : Map.Map<Nat, Course>, courseId : Nat) : ?Course {
    courses.get(courseId)
  };

  public func listCourses(courses : Map.Map<Nat, Course>) : [Course] {
    Iter.toArray(
      courses.entries().map<(Nat, Course), Course>(
        func((_, course)) { course }
      )
    )
  };

  public func listCoursesByDifficulty(courses : Map.Map<Nat, Course>, difficulty : Difficulty) : [Course] {
    Iter.toArray(
      Iter.map<(Nat, Course), Course>(
        courses.entries().filter<(Nat, Course)>(
          func((_, course)) { course.difficulty == difficulty }
        ),
        func((_, course)) { course }
      )
    )
  };

  public func createLesson(
    lessons : Map.Map<Nat, Lesson>,
    nextLessonId : { var value : Nat },
    input : LessonInput,
  ) : Lesson {
    let id = nextLessonId.value;
    nextLessonId.value += 1;
    let now = Int.abs(Time.now());
    let lesson : Lesson = {
      id;
      courseId = input.courseId;
      title = input.title;
      description = input.description;
      durationMinutes = input.durationMinutes;
      video = input.video;
      videoUrl = input.videoUrl;
      orderIndex = input.orderIndex;
      createdAt = now;
    };
    lessons.add(id, lesson);
    lesson
  };

  public func updateLesson(
    lessons : Map.Map<Nat, Lesson>,
    lessonId : Nat,
    input : LessonInput,
  ) : ?Lesson {
    switch (lessons.get(lessonId)) {
      case (?existing) {
        let updated : Lesson = {
          existing with
          courseId = input.courseId;
          title = input.title;
          description = input.description;
          durationMinutes = input.durationMinutes;
                video = input.video;
                videoUrl = input.videoUrl;
          orderIndex = input.orderIndex;
        };
        lessons.add(lessonId, updated);
        ?updated
      };
      case null { null };
    }
  };

  public func deleteLesson(lessons : Map.Map<Nat, Lesson>, lessonId : Nat) : Bool {
    switch (lessons.get(lessonId)) {
      case (?_) { lessons.remove(lessonId); true };
      case null { false };
    }
  };

  public func getLesson(lessons : Map.Map<Nat, Lesson>, lessonId : Nat) : ?Lesson {
    lessons.get(lessonId)
  };

  public func listLessonsForCourse(lessons : Map.Map<Nat, Lesson>, courseId : Nat) : [Lesson] {
    Iter.toArray(
      Iter.map<(Nat, Lesson), Lesson>(
        lessons.entries().filter<(Nat, Lesson)>(
          func((_, lesson)) { lesson.courseId == courseId }
        ),
        func((_, lesson)) { lesson }
      )
    )
  };

  public func seedCourses(
    courses : Map.Map<Nat, Course>,
    lessons : Map.Map<Nat, Lesson>,
    nextCourseId : { var value : Nat },
    nextLessonId : { var value : Nat },
  ) {
    if (courses.size() > 0) {
      return;
    };

    let now = Int.abs(Time.now());

    // Beginner Yoga Course
    let beginnerCourseId = nextCourseId.value;
    nextCourseId.value += 1;
    let beginnerCourse : Course = {
      id = beginnerCourseId;
      title = "Beginner Yoga";
      description = "Start your yoga journey with foundational poses, breathing techniques, and relaxation practices. Perfect for newcomers.";
      difficulty = #beginner;
      durationMinutes = 360;
      image = null;
      createdAt = now;
      updatedAt = now;
    };
    courses.add(beginnerCourseId, beginnerCourse);

    let beginnerLessons = [
      ("Introduction to Yoga", "Learn the basics of yoga practice, history, and benefits.", 15, "https://www.youtube.com/embed/5Peo-ivmupE"),
      ("Mountain Pose & Standing Basics", "Master the foundation of all standing poses with proper alignment.", 20, "https://www.youtube.com/embed/biKJNOl8_1Q"),
      ("Child's Pose & Resting Poses", "Discover restorative poses for relaxation and recovery.", 15, "https://www.youtube.com/embed/2MJGg-dNl0c"),
      ("Downward Dog & Forward Folds", "Build strength and flexibility with these essential poses.", 25, "https://www.youtube.com/embed/ECiMhe4EYpE"),
      ("Warrior I & II Foundations", "Develop strength and stability with warrior poses.", 30, "https://www.youtube.com/embed/0fL3l5tS9bQ"),
      ("Seated Poses & Hip Openers", "Improve flexibility and release tension in the hips.", 25, "https://www.youtube.com/embed/3y2N7z8x8vQ"),
      ("Sun Salutation A", "Flow through this classic sequence to build heat and stamina.", 20, "https://www.youtube.com/embed/8AakpDDv7kU"),
      ("Breathing Techniques (Pranayama)", "Learn ujjayi, diaphragmatic breathing, and breath control.", 15, "https://www.youtube.com/embed/8z9z8z8z8z8"),
      ("Gentle Flow Practice", "Put it all together in a gentle, flowing sequence.", 30, "https://www.youtube.com/embed/9a0a9a0a0a0"),
      ("Relaxation & Savasana", "Deep relaxation techniques and proper savasana practice.", 15, "https://www.youtube.com/embed/1b1b1b1b1b1"),
      ("Balance Poses Basics", "Develop focus and stability with simple balance poses.", 20, "https://www.youtube.com/embed/2c2c2c2c2c2"),
      ("Beginner Full Class", "A complete 45-minute class combining all beginner techniques.", 45, "https://www.youtube.com/embed/3d3d3d3d3d3"),
    ];

    for (i in Nat.range(0, beginnerLessons.size())) {
      let (title, desc, duration, url) = beginnerLessons[i];
      let lessonId = nextLessonId.value;
      nextLessonId.value += 1;
      let lesson : Lesson = {
        id = lessonId;
        courseId = beginnerCourseId;
        title = title;
        description = desc;
        durationMinutes = duration;
        video = null;
        videoUrl = ?url;
        orderIndex = i + 1;
        createdAt = now;
      };
      lessons.add(lessonId, lesson);
    };

    // Intermediate Yoga Course
    let intermediateCourseId = nextCourseId.value;
    nextCourseId.value += 1;
    let intermediateCourse : Course = {
      id = intermediateCourseId;
      title = "Intermediate Yoga";
      description = "Deepen your practice with challenging poses, advanced flows, and refined techniques.";
      difficulty = #intermediate;
      durationMinutes = 540;
      image = null;
      createdAt = now;
      updatedAt = now;
    };
    courses.add(intermediateCourseId, intermediateCourse);

    let intermediateLessons = [
      ("Sun Salutation B & Variations", "Advanced sun salutations with chair pose and warrior flows.", 25, "https://www.youtube.com/embed/4e4e4e4e4e4"),
      ("Twists & Detoxification", "Deep twisting poses for spinal health and detox.", 30, "https://www.youtube.com/embed/5f5f5f5f5f5"),
      ("Backbends & Heart Openers", "Safely progress into deeper backbends and heart-opening poses.", 35, "https://www.youtube.com/embed/6g6g6g6g6g6"),
      ("Arm Balance Foundations", "Build strength and technique for crow pose and arm balances.", 30, "https://www.youtube.com/embed/7h7h7h7h7h7"),
      ("Inversions: Headstand Prep", "Prepare for headstand with safe progression techniques.", 25, "https://www.youtube.com/embed/8i8i8i8i8i8"),
      ("Hip Opening Deep Dive", "Advanced hip openers and pigeon pose variations.", 30, "https://www.youtube.com/embed/9j9j9j9j9j9"),
      ("Core Strength Flow", "Build a strong core with dynamic yoga sequences.", 25, "https://www.youtube.com/embed/0k0k0k0k0k0"),
      ("Standing Split & Hanumanasana Prep", "Work towards splits with progressive stretching.", 30, "https://www.youtube.com/embed/1l1l1l1l1l1"),
      ("Pranayama & Breath Retention", "Advanced breathing techniques and kumbhaka practice.", 20, "https://www.youtube.com/embed/2m2m2m2m2m2"),
      ("Vinyasa Flow Techniques", "Learn smooth transitions and vinyasa sequencing.", 35, "https://www.youtube.com/embed/3n3n3n3n3n3"),
      ("Shoulder Stand & Plow Pose", "Safe inversion practice with shoulder stand and plow.", 25, "https://www.youtube.com/embed/4o4o4o4o4o4"),
      ("Intermediate Full Class", "A complete 60-minute intermediate practice.", 60, "https://www.youtube.com/embed/5p5p5p5p5p5"),
      ("Balance & Focus", "Advanced balance poses including half moon and eagle.", 30, "https://www.youtube.com/embed/6q6q6q6q6q6"),
      ("Spinal Flexibility", "Comprehensive spine mobility and flexibility work.", 25, "https://www.youtube.com/embed/7r7r7r7r7r7"),
      ("Meditation & Mindfulness", "Guided meditation and mindfulness techniques.", 20, "https://www.youtube.com/embed/8s8s8s8s8s8"),
      ("Power Yoga Intro", "Build strength and endurance with power yoga sequences.", 35, "https://www.youtube.com/embed/9t9t9t9t9t9"),
      ("Yin Yoga Basics", "Slow, deep stretching with yin yoga principles.", 30, "https://www.youtube.com/embed/0u0u0u0u0u0"),
      ("Intermediate Integration", "Combine all intermediate skills in a flowing practice.", 45, "https://www.youtube.com/embed/1v1v1v1v1v1"),
    ];

    for (i in Nat.range(0, intermediateLessons.size())) {
      let (title, desc, duration, url) = intermediateLessons[i];
      let lessonId = nextLessonId.value;
      nextLessonId.value += 1;
      let lesson : Lesson = {
        id = lessonId;
        courseId = intermediateCourseId;
        title = title;
        description = desc;
        durationMinutes = duration;
        video = null;
        videoUrl = ?url;
        orderIndex = i + 1;
        createdAt = now;
      };
      lessons.add(lessonId, lesson);
    };

    // Advanced Yoga Course
    let advancedCourseId = nextCourseId.value;
    nextCourseId.value += 1;
    let advancedCourse : Course = {
      id = advancedCourseId;
      title = "Advanced Yoga";
      description = "Master advanced asanas, complex sequences, and deepen your mind-body connection.";
      difficulty = #advanced;
      durationMinutes = 720;
      image = null;
      createdAt = now;
      updatedAt = now;
    };
    courses.add(advancedCourseId, advancedCourse);

    let advancedLessons = [
      ("Advanced Sun Salutations", "Complex variations and advanced transitions.", 30, "https://www.youtube.com/embed/2w2w2w2w2w2"),
      ("Handstand Mastery", "Progressions and techniques for freestanding handstand.", 35, "https://www.youtube.com/embed/3x3x3x3x3x3"),
      ("Forearm Stand & Scorpion", "Advanced inversions with forearm stand and scorpion pose.", 30, "https://www.youtube.com/embed/4y4y4y4y4y4"),
      ("Full Splits & Oversplits", "Achieve and deepen full splits in all directions.", 25, "https://www.youtube.com/embed/5z5z5z5z5z5"),
      ("Advanced Backbends", "Full wheel, drop-backs, and deep backbend sequences.", 35, "https://www.youtube.com/embed/6a6a6a6a6a6"),
      ("Arm Balance Transitions", "Flow between arm balances with grace and control.", 30, "https://www.youtube.com/embed/7b7b7b7b7b7"),
      ("Lotus & Advanced Hip Openers", "Work towards full lotus and advanced hip mobility.", 25, "https://www.youtube.com/embed/8c8c8c8c8c8"),
      ("Pranayama Mastery", "Advanced breath control including nadi shodhana and kapalabhati.", 25, "https://www.youtube.com/embed/9d9d9d9d9d9"),
      ("Meditation Deep Dive", "Extended meditation practices and advanced techniques.", 30, "https://www.youtube.com/embed/0e0e0e0e0e0"),
      ("Power Yoga Advanced", "High-intensity power sequences for strength and stamina.", 40, "https://www.youtube.com/embed/1f1f1f1f1f1"),
      ("Advanced Vinyasa", "Complex flowing sequences with challenging transitions.", 35, "https://www.youtube.com/embed/2g2g2g2g2g2"),
      ("Yin Yoga Deep", "Extended holds and deep tissue release with yin yoga.", 30, "https://www.youtube.com/embed/3h3h3h3h3h3"),
      ("Advanced Balancing", "One-arm balances, flying poses, and advanced stability work.", 30, "https://www.youtube.com/embed/4i4i4i4i4i4"),
      ("Spinal Twists Extreme", "Deep twisting poses and binds for advanced practitioners.", 25, "https://www.youtube.com/embed/5j5j5j5j5j5"),
      ("Core Mastery", "Advanced core sequences for total body control.", 25, "https://www.youtube.com/embed/6k6k6k6k6k6"),
      ("Shoulder Mobility", "Comprehensive shoulder opening and mobility work.", 20, "https://www.youtube.com/embed/7l7l7l7l7l7"),
      ("Advanced Flow Class", "A complete 75-minute advanced vinyasa practice.", 75, "https://www.youtube.com/embed/8m8m8m8m8m8"),
      ("Mastery Integration", "Combine all advanced skills in a peak practice session.", 60, "https://www.youtube.com/embed/9n9n9n9n9n9"),
      ("Teaching Methodology", "Learn to sequence and teach advanced yoga classes.", 45, "https://www.youtube.com/embed/0o0o0o0o0o0"),
      ("Yoga Philosophy", "Deep dive into yoga philosophy and the eight limbs.", 30, "https://www.youtube.com/embed/1p1p1p1p1p1"),
      ("Advanced Pranayama & Bandhas", "Master breath locks and advanced energy techniques.", 25, "https://www.youtube.com/embed/2q2q2q2q2q2"),
      ("Peak Pose Workshop", "Work towards a specific advanced pose with targeted drills.", 40, "https://www.youtube.com/embed/3r3r3r3r3r3"),
      ("Restorative Advanced", "Advanced relaxation and restorative techniques.", 30, "https://www.youtube.com/embed/4s4s4s4s4s4"),
      ("Advanced Full Immersion", "A complete 90-minute advanced practice integrating all elements.", 90, "https://www.youtube.com/embed/5t5t5t5t5t5"),
    ];

    for (i in Nat.range(0, advancedLessons.size())) {
      let (title, desc, duration, url) = advancedLessons[i];
      let lessonId = nextLessonId.value;
      nextLessonId.value += 1;
      let lesson : Lesson = {
        id = lessonId;
        courseId = advancedCourseId;
        title = title;
        description = desc;
        durationMinutes = duration;
        video = null;
        videoUrl = ?url;
        orderIndex = i + 1;
        createdAt = now;
      };
      lessons.add(lessonId, lesson);
    };
  };
};
