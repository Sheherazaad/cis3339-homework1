// Client-side validation that mirrors the backend Mongoose schemas.
export const patterns = {
  studentId: /^\d{1,10}$/,
  phone: /^[0-9()+\-.\s]{7,20}$/,
  zip: /^\d{5}(-\d{4})?$/,
  courseId: /^[A-Z0-9][A-Z0-9 -]{1,19}$/,
};

export function normalizeCourseId(value) {
  return String(value ?? '').trim().replace(/\s+/g, ' ').toUpperCase();
}

export function validateStudent({ name, studentId, phone, zip }) {
  const errors = {};
  const values = { name: name.trim(), studentId: studentId.trim(), phone: phone.trim(), zip: zip.trim() };

  if (!values.name) errors.name = 'Name is required.';
  else if (values.name.length > 100) errors.name = 'Name must be 100 characters or fewer.';

  if (!values.studentId) errors.studentId = 'Student ID is required.';
  else if (!patterns.studentId.test(values.studentId)) errors.studentId = 'Student ID must contain only digits (up to 10).';

  if (!values.phone) errors.phone = 'Phone number is required.';
  else if (!patterns.phone.test(values.phone)) errors.phone = 'Enter a valid phone number, e.g. 555-1234.';

  if (!values.zip) errors.zip = 'ZIP code is required.';
  else if (!patterns.zip.test(values.zip)) errors.zip = 'ZIP code must be 5 digits, e.g. 77001.';

  return errors;
}

export function validateCourse({ courseId, name }) {
  const errors = {};
  const id = normalizeCourseId(courseId);

  if (!id) errors.courseId = 'Course ID is required.';
  else if (!patterns.courseId.test(id)) errors.courseId = 'Use 2-20 letters, digits, spaces or dashes, e.g. CIS 3339.';

  if (!name.trim()) errors.name = 'Course name is required.';
  else if (name.trim().length > 150) errors.name = 'Course name must be 150 characters or fewer.';

  return errors;
}
