<script setup>
import { ref, watch } from 'vue';
import FormField from './FormField.vue';

const props = defineProps({
  loading: { type: Boolean, default: false },
  activeSearch: { type: String, default: '' },
});

const emit = defineEmits(['search', 'clear']);

const term = ref(props.activeSearch);
const error = ref('');

watch(term, () => {
  error.value = '';
});

function submit() {
  const value = term.value.trim();
  if (!value) {
    error.value = 'Enter a student name or ID to search.';
    return;
  }
  emit('search', value);
}

function clear() {
  term.value = '';
  error.value = '';
  emit('clear');
}
</script>

<template>
  <form class="form" novalidate role="search" @submit.prevent="submit">
    <FormField
      v-model="term"
      label="Student name or ID"
      hint="Matches partial names (case-insensitive) or an exact student ID."
      autocomplete="off"
      :error="error"
      required
    />
    <div class="form__actions">
      <button type="submit" class="btn btn--primary" :disabled="loading">
        <span v-if="loading" class="spinner" aria-hidden="true"></span>
        {{ loading ? 'Searching…' : 'Search' }}
      </button>
      <button v-if="activeSearch" type="button" class="btn btn--secondary" @click="clear">Show all students</button>
    </div>
  </form>
</template>
