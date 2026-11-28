import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { coursesApi, enrollmentsApi } from '@/services/api';

export const useEnrollmentStore = defineStore('enrollments', () => {
  const rosterCourse = ref(null);
  const roster = ref([]);
  const loading = ref(false);
  const error = ref('');

  const rosterCount = computed(() => roster.value.length);

  async function fetchRoster(courseId) {
    loading.value = true;
    error.value = '';
    try {
      const data = await coursesApi.roster(courseId);
      rosterCourse.value = data.course;
      roster.value = data.students;
    } catch (err) {
      error.value = err.message;
      rosterCourse.value = null;
      roster.value = [];
    } finally {
      loading.value = false;
    }
  }

  async function enroll(studentId, courseId) {
    const result = await enrollmentsApi.create(studentId, courseId);
    // Keep the visible roster in sync if it is showing this course.
    const { student, course } = result.enrollment;
    if (rosterCourse.value?.courseId === course.courseId && !roster.value.some((s) => s.studentId === student.studentId)) {
      roster.value = [...roster.value, student].sort((a, b) => a.name.localeCompare(b.name));
    }
    return result;
  }

  // Called after cascading deletes so the UI never shows stale enrollments.
  function removeStudentFromRoster(studentId) {
    roster.value = roster.value.filter((student) => student.studentId !== studentId);
  }

  function clearRosterForCourse(courseId) {
    if (rosterCourse.value?.courseId === courseId) clearRoster();
  }

  function clearRoster() {
    rosterCourse.value = null;
    roster.value = [];
    error.value = '';
  }

  return {
    rosterCourse,
    roster,
    rosterCount,
    loading,
    error,
    fetchRoster,
    enroll,
    removeStudentFromRoster,
    clearRosterForCourse,
    clearRoster,
  };
});
