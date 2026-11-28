<script setup>
import { computed, reactive, ref, watch } from 'vue';
import FormField from './FormField.vue';
import StatusMessage from './StatusMessage.vue';
import { useCourseStore } from '@/stores/courses';
import { useNotificationStore } from '@/stores/notifications';
import { normalizeCourseId, validateCourse } from '@/utils/validation';

const courseStore = useCourseStore();
const notifications = useNotificationStore();

const emptyForm = () => ({ courseId: '', name: '' });
const form = reactive(emptyForm());

const submitted = ref(false);
const submitting = ref(false);
const serverErrors = ref({});
const formError = ref('');

const clientErrors = computed(() => validateCourse(form));
const errors = computed(() => ({ ...serverErrors.value, ...(submitted.value ? clientErrors.value : {}) }));

watch(form, () => {
  serverErrors.value = {};
  formError.value = '';
});

async function submit() {
  submitted.value = true;
  if (Object.keys(clientErrors.value).length) {
    formError.value = 'Please fix the highlighted fields.';
    return;
  }

  submitting.value = true;
  formError.value = '';
  try {
    const { message } = await courseStore.addCourse({
      courseId: normalizeCourseId(form.courseId),
      name: form.name.trim(),
    });
    notifications.success(message);
    Object.assign(form, emptyForm());
    submitted.value = false;
  } catch (err) {
    serverErrors.value = err.details ?? {};
    formError.value = err.message;
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <form class="form" novalidate @submit.prevent="submit">
    <StatusMessage v-if="formError" type="error" :message="formError" />

    <FormField
      v-model="form.courseId"
      label="Course ID"
      placeholder="e.g. CIS 3339"
      hint="Saved in uppercase, e.g. “cis 3339” becomes “CIS 3339”."
      autocomplete="off"
      maxlength="20"
      :error="errors.courseId"
      required
    />
    <FormField
      v-model="form.name"
      label="Course name"
      placeholder="e.g. Enterprise Applications Development"
      autocomplete="off"
      maxlength="150"
      :error="errors.name"
      required
    />

    <div class="form__actions">
      <button type="submit" class="btn btn--primary" :disabled="submitting">
        <span v-if="submitting" class="spinner" aria-hidden="true"></span>
        {{ submitting ? 'Adding…' : 'Add Course' }}
      </button>
    </div>
  </form>
</template>
