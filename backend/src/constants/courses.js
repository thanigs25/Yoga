const YOGA_COURSES = [
  {
    id: "foundation",
    name: "Foundation",
    duration: "3-4 weeks",
  },
  {
    id: "kayakalpa",
    name: "Kayakalpa",
    duration: "Every month, 2nd Sunday, 10:00 AM to 1:00 PM",
  },
  {
    id: "brahmagnanam",
    name: "BrahmaGnanam",
    duration: "4 months",
  },
  {
    id: "diploma-jain-university",
    name: "Diploma (Jain University)",
    displayName: "Diploma",
    institution: "Jain University",
    duration: "1 year",
  },
  {
    id: "m-voc-central-university",
    name: "M.VOC (Central University)",
    displayName: "M.VOC",
    institution: "Central University",
    duration: "2 years",
  },
];

const YOGA_COURSE_NAMES = YOGA_COURSES.map((course) => course.name);

module.exports = { YOGA_COURSES, YOGA_COURSE_NAMES };
