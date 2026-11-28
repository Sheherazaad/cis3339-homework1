<script setup>
defineProps({
  students: { type: Array, required: true },
  caption: { type: String, required: true },
  showActions: { type: Boolean, default: true },
  deletingId: { type: String, default: null },
});

defineEmits(['delete']);
</script>

<template>
  <div class="table-wrap">
    <table class="table table--stack">
      <caption class="visually-hidden">{{ caption }}</caption>
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">Student ID</th>
          <th scope="col">Phone</th>
          <th scope="col">ZIP</th>
          <th v-if="showActions" scope="col" class="col-actions">Action</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="student in students" :key="student.studentId">
          <td data-label="Name">{{ student.name }}</td>
          <td data-label="Student ID">{{ student.studentId }}</td>
          <td data-label="Phone">{{ student.phone }}</td>
          <td data-label="ZIP">{{ student.zip }}</td>
          <td v-if="showActions" data-label="Action" class="col-actions">
            <button
              type="button"
              class="btn btn--danger"
              :disabled="deletingId === student.studentId"
              :aria-label="`Delete student ${student.name} (ID ${student.studentId})`"
              @click="$emit('delete', student)"
            >
              <span v-if="deletingId === student.studentId" class="spinner" aria-hidden="true"></span>
              {{ deletingId === student.studentId ? 'Deleting…' : 'Delete' }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
