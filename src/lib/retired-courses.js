/**
 * Course names merged into another course. The rows stay in the database for history, but are left out of
 * course lists so nobody is registered under them again.
 * "D.N.Y.S. (... Yoga Sciences)" was merged into "Diploma in Naturopathy & Yogic Science (DNYS)".
 */
const RETIRED_COURSES = ["D.N.Y.S. (Diploma in Naturopathy & Yoga Sciences)"];

export const withoutRetiredCourses = (courses) =>
  (courses || []).filter((c) => !RETIRED_COURSES.includes((c.course_name || "").trim()));
