<script setup>
defineProps({
  courses: { type: Array, required: true },
  deletingId: { type: String, default: null },
});

defineEmits(['delete']);
</script>

<template>
  <div class="table-wrap">
    <table class="table table--stack">
      <caption class="visually-hidden">All courses</caption>
      <thead>
        <tr>
          <th scope="col">Course ID</th>
          <th scope="col">Course Name</th>
          <th scope="col" class="col-actions">Action</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="course in courses" :key="course.courseId">
          <td data-label="Course ID">{{ course.courseId }}</td>
          <td data-label="Course Name">{{ course.name }}</td>
          <td data-label="Action" class="col-actions">
            <button
              type="button"
              class="btn btn--danger"
              :disabled="deletingId === course.courseId"
              :aria-label="`Delete course ${course.courseId} ${course.name}`"
              @click="$emit('delete', course)"
            >
              <span v-if="deletingId === course.courseId" class="spinner" aria-hidden="true"></span>
              {{ deletingId === course.courseId ? 'Deleting…' : 'Delete' }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
