<script setup>
import { computed, onMounted, ref } from 'vue';
import { storeToRefs } from 'pinia';
import BaseCard from '@/components/BaseCard.vue';
import CourseForm from '@/components/CourseForm.vue';
import CourseTable from '@/components/CourseTable.vue';
import StatusMessage from '@/components/StatusMessage.vue';
import { useCourseStore } from '@/stores/courses';
import { useNotificationStore } from '@/stores/notifications';

const courseStore = useCourseStore();
const notifications = useNotificationStore();
const { courses, courseCount, loading, error } = storeToRefs(courseStore);

const deletingId = ref(null);
const subtitle = computed(() => `${courseCount.value} course${courseCount.value === 1 ? '' : 's'}`);

onMounted(() => {
  courseStore.fetchCourses();
});

async function handleDelete(course) {
  const confirmed = window.confirm(
    `Delete ${course.courseId} – ${course.name}?\nAll enrollments in this course will also be removed.`
  );
  if (!confirmed) return;

  deletingId.value = course.courseId;
  try {
    const { message, enrollmentsRemoved } = await courseStore.deleteCourse(course.courseId);
    const extra = enrollmentsRemoved ? ` ${enrollmentsRemoved} enrollment(s) removed.` : '';
    notifications.success(`${message}${extra}`);
  } catch (err) {
    notifications.error(err.message);
  } finally {
    deletingId.value = null;
  }
}
</script>

<template>
  <div class="stack">
    <header class="page-header">
      <h1>Courses</h1>
      <p>Add, list, and delete courses.</p>
    </header>

    <div class="grid grid--two">
      <BaseCard title="Add a Course">
        <CourseForm />
      </BaseCard>

      <BaseCard title="All Courses" :subtitle="loading ? '' : subtitle">
        <StatusMessage v-if="loading && !courses.length" type="loading" message="Loading courses…" />
        <StatusMessage v-else-if="error" type="error" :message="error">
          <button type="button" class="btn btn--secondary retry" @click="courseStore.fetchCourses">Try again</button>
        </StatusMessage>
        <StatusMessage v-else-if="!courses.length" type="empty" message="No courses yet. Add one using the form." />
        <CourseTable v-else :courses="courses" :deleting-id="deletingId" @delete="handleDelete" />
      </BaseCard>
    </div>
  </div>
</template>

<style scoped>
.retry {
  margin-top: 0.5rem;
}
</style>
