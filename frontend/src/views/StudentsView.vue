<script setup>
import { computed, onMounted, ref } from 'vue';
import { storeToRefs } from 'pinia';
import BaseCard from '@/components/BaseCard.vue';
import StatusMessage from '@/components/StatusMessage.vue';
import StudentForm from '@/components/StudentForm.vue';
import StudentSearchForm from '@/components/StudentSearchForm.vue';
import StudentTable from '@/components/StudentTable.vue';
import { useStudentStore } from '@/stores/students';
import { useNotificationStore } from '@/stores/notifications';

const studentStore = useStudentStore();
const notifications = useNotificationStore();
const { displayedStudents, activeSearch, isSearching, loading, error } = storeToRefs(studentStore);

const deletingId = ref(null);

const resultsTitle = computed(() => (isSearching.value ? `Results for “${activeSearch.value}”` : 'All Students'));
const resultsSubtitle = computed(() => {
  const count = displayedStudents.value.length;
  return `${count} student${count === 1 ? '' : 's'}`;
});

onMounted(() => {
  studentStore.fetchStudents();
});

function retry() {
  if (isSearching.value) studentStore.searchStudents(activeSearch.value);
  else studentStore.fetchStudents();
}

async function handleDelete(student) {
  const confirmed = window.confirm(
    `Delete ${student.name} (ID ${student.studentId})?\nAll of this student's enrollments will also be removed.`
  );
  if (!confirmed) return;

  deletingId.value = student.studentId;
  try {
    const { message, enrollmentsRemoved } = await studentStore.deleteStudent(student.studentId);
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
      <h1>Students</h1>
      <p>Search, add, and delete students.</p>
    </header>

    <div class="grid grid--two">
      <BaseCard title="Search for a Student">
        <StudentSearchForm
          :loading="loading"
          :active-search="activeSearch"
          @search="studentStore.searchStudents"
          @clear="studentStore.clearSearch"
        />
      </BaseCard>

      <BaseCard title="Add a Student">
        <StudentForm />
      </BaseCard>
    </div>

    <BaseCard :title="resultsTitle" :subtitle="loading ? '' : resultsSubtitle">
      <StatusMessage v-if="loading && !displayedStudents.length" type="loading" message="Loading students…" />
      <StatusMessage v-else-if="error" type="error" :message="error">
        <button type="button" class="btn btn--secondary retry" @click="retry">Try again</button>
      </StatusMessage>
      <StatusMessage
        v-else-if="!displayedStudents.length"
        type="empty"
        :message="isSearching ? `No students match “${activeSearch}”.` : 'No students yet. Add one using the form above.'"
      />
      <StudentTable
        v-else
        :students="displayedStudents"
        :caption="resultsTitle"
        :deleting-id="deletingId"
        @delete="handleDelete"
      />
    </BaseCard>
  </div>
</template>

<style scoped>
.retry {
  margin-top: 0.5rem;
}
</style>
