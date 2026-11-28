<script setup>
import { computed, reactive, ref, watch } from 'vue';
import FormField from './FormField.vue';
import StatusMessage from './StatusMessage.vue';
import { useStudentStore } from '@/stores/students';
import { useNotificationStore } from '@/stores/notifications';
import { validateStudent } from '@/utils/validation';

const studentStore = useStudentStore();
const notifications = useNotificationStore();

const emptyForm = () => ({ name: '', studentId: '', phone: '', zip: '' });
const form = reactive(emptyForm());

const submitted = ref(false);
const submitting = ref(false);
const serverErrors = ref({});
const formError = ref('');

const clientErrors = computed(() => validateStudent(form));
const errors = computed(() => ({ ...serverErrors.value, ...(submitted.value ? clientErrors.value : {}) }));

// Clear server feedback as soon as the user edits the form again.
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
    const { message } = await studentStore.addStudent({
      name: form.name.trim(),
      studentId: form.studentId.trim(),
      phone: form.phone.trim(),
      zip: form.zip.trim(),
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

    <FormField v-model="form.name" label="Name" autocomplete="name" maxlength="100" :error="errors.name" required />
    <FormField
      v-model="form.studentId"
      label="Student ID"
      inputmode="numeric"
      autocomplete="off"
      maxlength="10"
      placeholder="e.g. 1001"
      :error="errors.studentId"
      required
    />
    <FormField
      v-model="form.phone"
      label="Phone"
      type="tel"
      autocomplete="tel"
      placeholder="e.g. 555-1234"
      maxlength="20"
      :error="errors.phone"
      required
    />
    <FormField
      v-model="form.zip"
      label="ZIP code"
      inputmode="numeric"
      autocomplete="postal-code"
      placeholder="e.g. 77001"
      maxlength="10"
      :error="errors.zip"
      required
    />

    <div class="form__actions">
      <button type="submit" class="btn btn--primary" :disabled="submitting">
        <span v-if="submitting" class="spinner" aria-hidden="true"></span>
        {{ submitting ? 'Adding…' : 'Add Student' }}
      </button>
    </div>
  </form>
</template>
