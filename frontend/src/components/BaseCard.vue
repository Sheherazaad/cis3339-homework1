<script setup>
import { useId } from 'vue';

defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
});

const headingId = useId();
</script>

<template>
  <section class="card" :aria-labelledby="headingId">
    <div class="card__header">
      <h2 :id="headingId">{{ title }}</h2>
      <p v-if="subtitle" class="card__subtitle">{{ subtitle }}</p>
      <slot name="actions" />
    </div>
    <slot />
  </section>
</template>
