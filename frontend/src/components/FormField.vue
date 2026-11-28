<script setup>
import { computed, useId } from 'vue';

const model = defineModel({ type: String, default: '' });

const props = defineProps({
  label: { type: String, required: true },
  type: { type: String, default: 'text' },
  error: { type: String, default: '' },
  hint: { type: String, default: '' },
  required: { type: Boolean, default: false },
  autocomplete: { type: String, default: undefined },
  inputmode: { type: String, default: undefined },
  placeholder: { type: String, default: undefined },
  maxlength: { type: [String, Number], default: undefined },
  disabled: { type: Boolean, default: false },
});

const id = useId();
const hintId = `${id}-hint`;
const errorId = `${id}-error`;

const describedBy = computed(
  () => [props.hint && hintId, props.error && errorId].filter(Boolean).join(' ') || undefined
);
</script>

<template>
  <div class="field" :class="{ 'field--invalid': error }">
    <label :for="id">
      {{ label }}<span v-if="required" class="required" aria-hidden="true"> *</span>
    </label>
    <input
      :id="id"
      v-model="model"
      class="input"
      :type="type"
      :required="required"
      :autocomplete="autocomplete"
      :inputmode="inputmode"
      :placeholder="placeholder"
      :maxlength="maxlength"
      :disabled="disabled"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="describedBy"
    />
    <p v-if="hint" :id="hintId" class="field__hint">{{ hint }}</p>
    <p v-if="error" :id="errorId" class="field__error">{{ error }}</p>
  </div>
</template>
