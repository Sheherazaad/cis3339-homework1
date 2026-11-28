import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { coursesApi } from '@/services/api';
import { useEnrollmentStore } from './enrollments';

export const useCourseStore = defineStore('courses', () => {
  const courses = ref([]);
  const loading = ref(false);
  const error = ref('');
  const loaded = ref(false);

  const courseCount = computed(() => courses.value.length);
  const courseOptions = computed(() =>
    courses.value.map((course) => ({ value: course.courseId, label: `${course.name} (${course.courseId})` }))
  );

  async function fetchCourses() {
    loading.value = true;
    error.value = '';
    try {
      courses.value = await coursesApi.list();
      loaded.value = true;
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  }

  async function addCourse(payload) {
    const result = await coursesApi.create(payload);
    courses.value = [...courses.value, result.course].sort((a, b) => a.courseId.localeCompare(b.courseId));
    return result;
  }

  async function deleteCourse(courseId) {
    const result = await coursesApi.remove(courseId);
    courses.value = courses.value.filter((course) => course.courseId !== courseId);
    useEnrollmentStore().clearRosterForCourse(courseId);
    return result;
  }

  return { courses, loading, error, loaded, courseCount, courseOptions, fetchCourses, addCourse, deleteCourse };
});
