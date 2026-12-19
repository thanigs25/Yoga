const YOGA_COURSES = [
  {
    id: "simplified-physical-exercises",
    name: "Simplified Physical Exercises (SPE)",
    duration: "6 Weeks",
    level: "Beginner",
    description:
      "Gentle joint, hand, leg, breathing, and eye exercises designed by Vethathiri Maharishi to improve circulation and vitality.",
  },
  {
    id: "kayakalpa-yoga",
    name: "Kayakalpa Yoga",
    duration: "2 Days Intensive + Practice",
    level: "All Levels",
    description:
      "Ancient Siddha practice revitalizing vital energy, slowing aging, and supporting immunity and mental clarity.",
  },
  {
    id: "sky-meditation",
    name: "SKY Meditation (Simplified Kundalini Yoga)",
    duration: "8 Weeks",
    level: "Beginner to Intermediate",
    description:
      "Structured meditation covering Agna, Shanthi, and Thuriya stages for deep calmness and heightened awareness.",
  },
  {
    id: "introspection-foundation",
    name: "Introspection & Self-Realization",
    duration: "4 Weeks",
    level: "Intermediate",
    description:
      "Guided reflection on thoughts, desires, anger management, and moral values for harmonious daily living.",
  },
  {
    id: "pranayama-and-breathing",
    name: "Pranayama & Mindful Breathing",
    duration: "4 Weeks",
    level: "All Levels",
    description:
      "Focused breathing disciplines to balance the nervous system, relieve stress, and strengthen lung capacity.",
  },
  {
    id: "senior-wellness-yoga",
    name: "Senior Wellness & Gentle Yoga",
    duration: "6 Weeks",
    level: "Gentle",
    description:
      "Low-impact restorative movement and relaxation tailored for comfort, flexibility, and peaceful sleep.",
  },
];

const YOGA_COURSE_NAMES = YOGA_COURSES.map((course) => course.name);

module.exports = { YOGA_COURSES, YOGA_COURSE_NAMES };
