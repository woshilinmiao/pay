<template>
  <div class="amount-input">
    <label>
      <span>金额（元）</span>
      <input
        type="number"
        :value="modelValue"
        step="0.01"
        min="0.01"
        @input="onInput"
        placeholder="请输入金额"
      />
    </label>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  modelValue: number | undefined;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', val: number | undefined): void;
}>();

function onInput(ev: Event) {
  const target = ev.target as HTMLInputElement;
  const v = parseFloat(target.value);
  emit('update:modelValue', isNaN(v) ? undefined : v);
}
</script>

<style scoped>
.amount-input label {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.amount-input input {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 16px;
  width: 200px;
}
.amount-input span {
  font-size: 14px;
  color: #666;
}
</style>
