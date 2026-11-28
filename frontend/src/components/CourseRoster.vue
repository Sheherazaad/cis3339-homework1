<script setup>
import { computed, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import FormSelect from './FormSelect.vue';
import StatusMessage from './StatusMessage.vue';
import StudentTable from './StudentTable.vue';
import { useCourseStore } from '@/stores/courses';
import { useEnrollmentStore } from '@/stores/enrollments';

const { courseOptions } = storeToRefs(useCourseStore());
const enrollmentStore = useEnrollmentStore();
const { roster, rosterCourse, rosterCount, loading, error } = storeToRefs(enrollmentStore);

const courseId = ref(rosterCourse.value?.courseId ?? '');
const selectError = ref('');

const rosterLabel = computed(() =>
  rosterCourse.value ? `${rosterCourse.value.name} (${rosterCourse.value.courseId})` : ''
);

watch(courseId, () => {
  selectError.value = '';
});

watch(courseOptions, (options) => {
  if (courseId.value && !options.some((o) => o.value === courseId.value)) courseId.value = '';
});

function listStudents() {
  if (!courseId.value) {
    selectError.value = 'Please select a course.';
    return;
  }
  enrollmentStore.fetchRoster(courseId.value);
}
</script>

<template>
  <div class="stack">
    <form class="form form--inline" novalidate @submit.prevent="listStudents">
      <FormSelect
        v-model="courseId"
        label="Select course"
        placeholder="-- Select Course --"
        :options="courseOptions"
        :error="selectError"
        required
      />
      <button type="submit" class="btn btn--secondary" :disabled="loading">
        <span v-if="loading" class="spinner" aria-hidden="true"></span>
        {{ loading ? 'Loading…' : 'List Students' }}
      </button>
    </form>

    <StatusMessage v-if="loading" type="loading" message="Loading enrolled students…" />
    <StatusMessage v-else-if="error" type="error" :message="error" />
    <template v-else-if="rosterCourse">
      <p class="roster-summary">
        <strong>{{ rosterLabel }}</strong> — {{ rosterCount }} student{{ rosterCount === 1 ? '' : 's' }} enrolled
      </p>
      <StatusMessage v-if="!roster.length" type="empty" message="No students are enrolled in this course yet." />
      <StudentTable v-else :students="roster" :caption="`Students enrolled in ${rosterLabel}`" :show-actions="false" />
    </template>
    <StatusMessage v-else type="info" message="Select a course and choose “List Students” to see its roster." />
  </div>
</template>

<style scoped>
.roster-summary {
  margin: 0;
}

.form--inline .btn {
  align-self: start;
  margin-top: 1.75rem;
}

@media (max-width: 480px) {
  .form--inline .btn {
    margin-top: 0;
  }
}
</style>
