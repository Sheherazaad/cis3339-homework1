<script setup>
import { storeToRefs } from 'pinia';
import { useNotificationStore } from '@/stores/notifications';

const notifications = useNotificationStore();
const { toasts } = storeToRefs(notifications);
</script>

<template>
  <div class="toasts" aria-live="polite" aria-atomic="false">
    <TransitionGroup name="toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="toast"
        :class="`toast--${toast.type}`"
        :role="toast.type === 'error' ? 'alert' : 'status'"
      >
        <span class="toast__icon" aria-hidden="true">{{ toast.type === 'error' ? '!' : '✓' }}</span>
        <p>{{ toast.message }}</p>
        <button type="button" class="toast__close" aria-label="Dismiss message" @click="notifications.dismiss(toast.id)">
          ×
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toasts {
  position: fixed;
  right: 1rem;
  bottom: 1rem;
  z-index: 50;
  display: grid;
  gap: 0.5rem;
  width: min(24rem, calc(100vw - 2rem));
}

.toast {
  display: flex;
  align-items: flex-start;
  gap: 0.6rem;
  padding: 0.75rem 0.75rem 0.75rem 1rem;
  border-radius: var(--radius);
  border: 1px solid;
  box-shadow: 0 6px 20px rgba(16, 24, 40, 0.15);
}

.toast p {
  flex: 1;
  margin: 0;
}

.toast--success {
  background: var(--color-success-bg);
  border-color: #b5dfc5;
  color: var(--color-success);
}

.toast--error {
  background: var(--color-error-bg);
  border-color: #f1bcb7;
  color: var(--color-error);
}

.toast__icon {
  font-weight: 700;
}

.toast__close {
  border: none;
  background: transparent;
  color: inherit;
  font-size: 1.25rem;
  line-height: 1;
  padding: 0 0.25rem;
  cursor: pointer;
  border-radius: 4px;
}

.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.2s, transform 0.2s;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(0.5rem);
}
</style>
