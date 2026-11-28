<script setup>
import { computed, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import BaseCard from '@/components/BaseCard.vue';
import CourseRoster from '@/components/CourseRoster.vue';
import EnrollmentForm from '@/components/EnrollmentForm.vue';
import StatusMessage from '@/components/StatusMessage.vue';
import { useStudentStore } from '@/stores/students';
import { useCourseStore } from '@/stores/courses';

const studentStore = useStudentStore();
const courseStore = useCourseStore();
const { students, loading: studentsLoading, error: studentsError, loaded: studentsLoaded } = storeToRefs(studentStore);
const { courses, loading: coursesLoading, error: coursesError, loaded: coursesLoaded } = storeToRefs(courseStore);

const loading = computed(() => (studentsLoading.value || coursesLoading.value) && !(studentsLoaded.value && coursesLoaded.value));
const loadError = computed(() => studentsError.value || coursesError.value);
const missingData = computed(() => {
  if (!studentsLoaded.value || !coursesLoaded.value) return '';
  if (!students.value.length && !courses.value.length) return 'students and courses';
  if (!students.value.length) return 'students';
  if (!courses.value.length) return 'courses';
  return '';
});

function loadOptions() {
  return Promise.all([studentStore.fetchStudents(), courseStore.fetchCourses()]);
}

onMounted(loadOptions);
</script>

<template>
  <div class="stack">
    <header class="page-header">
      <h1>Enrollments</h1>
      <p>Enroll students in courses and view the students in each course.</p>
    </header>

    <StatusMessage v-if="loading" type="loading" message="Loading students and courses…" />
    <StatusMessage v-else-if="loadError" type="error" :message="loadError">
      <button type="button" class="btn btn--secondary retry" @click="loadOptions">Try again</button>
    </StatusMessage>
    <StatusMessage v-else-if="missingData" type="info">
      <p>
        You need {{ missingData }} before you can enroll anyone. Add them on the
        <RouterLink :to="{ name: 'students' }">Students</RouterLink> and
        <RouterLink :to="{ name: 'courses' }">Courses</RouterLink> pages.
      </p>
    </StatusMessage>

    <div class="grid grid--two">
      <BaseCard title="Enroll Student in Course">
        <EnrollmentForm />
      </BaseCard>

      <BaseCard title="Students in Course">
        <CourseRoster />
      </BaseCard>
    </div>
  </div>
</template>

<style scoped>
.retry {
  margin-top: 0.5rem;
}
</style>
