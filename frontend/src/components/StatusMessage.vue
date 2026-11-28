<script setup>
import { computed } from 'vue';

const props = defineProps({
  type: {
    type: String,
    default: 'info',
    validator: (value) => ['info', 'loading', 'empty', 'success', 'error'].includes(value),
  },
  message: { type: String, default: '' },
});

const role = computed(() => (props.type === 'error' ? 'alert' : 'status'));
const icon = computed(() => ({ error: '!', success: '✓', empty: '○', info: 'i' })[props.type] ?? '');
</script>

<template>
  <div class="status" :class="`status--${type}`" :role="role">
    <span v-if="type === 'loading'" class="spinner" aria-hidden="true"></span>
    <strong v-else aria-hidden="true">{{ icon }}</strong>
    <div>
      <p v-if="message">{{ message }}</p>
      <slot />
    </div>
  </div>
</template>
