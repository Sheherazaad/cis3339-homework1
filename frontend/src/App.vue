<script setup>
import AppHeader from '@/components/AppHeader.vue';
</script>

<template>
  <a class="skip-link" href="#main-content">Skip to main content</a>
  <AppHeader />
  <main id="main-content" class="container" tabindex="-1">
    <RouterView />
  </main>
</template>
