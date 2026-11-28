<script setup>
import { computed, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import FormSelect from './FormSelect.vue';
import StatusMessage from './StatusMessage.vue';
import { useStudentStore } from '@/stores/students';
import { useCourseStore } from '@/stores/courses';
import { useEnrollmentStore } from '@/stores/enrollments';
import { useNotificationStore } from '@/stores/notifications';

const { studentOptions } = storeToRefs(useStudentStore());
const { courseOptions } = storeToRefs(useCourseStore());
const enrollmentStore = useEnrollmentStore();
const notifications = useNotificationStore();

const studentId = ref('');
const courseId = ref('');
const submitted = ref(false);
const submitting = ref(false);
const formError = ref('');

const errors = computed(() => {
  if (!submitted.value) return {};
  return {
    studentId: studentId.value ? '' : 'Please select a student.',
    courseId: courseId.value ? '' : 'Please select a course.',
  };
});

watch([studentId, courseId], () => {
  formError.value = '';
});

// If the selected student/course is deleted elsewhere, reset the selection.
watch(studentOptions, (options) => {
  if (studentId.value && !options.some((o) => o.value === studentId.value)) studentId.value = '';
});
watch(courseOptions, (options) => {
  if (courseId.value && !options.some((o) => o.value === courseId.value)) courseId.value = '';
});

async function submit() {
  submitted.value = true;
  if (!studentId.value || !courseId.value) return;

  submitting.value = true;
  formError.value = '';
  try {
    const { message } = await enrollmentStore.enroll(studentId.value, courseId.value);
    notifications.success(message);
    studentId.value = '';
    submitted.value = false;
  } catch (err) {
    formError.value = err.message;
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <form class="form" novalidate @submit.prevent="submit">
    <StatusMessage v-if="formError" type="error" :message="formError" />

    <FormSelect
      v-model="studentId"
      label="Select student"
      placeholder="-- Select Student --"
      :options="studentOptions"
      :error="errors.studentId"
      required
    />
    <FormSelect
      v-model="courseId"
      label="Select course"
      placeholder="-- Select Course --"
      :options="courseOptions"
      :error="errors.courseId"
      required
    />

    <div class="form__actions">
      <button type="submit" class="btn btn--primary" :disabled="submitting">
        <span v-if="submitting" class="spinner" aria-hidden="true"></span>
        {{ submitting ? 'Enrolling…' : 'Enroll Student' }}
      </button>
    </div>
  </form>
</template>
