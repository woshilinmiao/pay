<template>
  <div class="qr-panel">
    <div v-if="loading" class="qr-loading">生成中...</div>
    <div v-else-if="qrDataUrl" class="qr-image">
      <img :src="qrDataUrl" alt="收款二维码" />
      <p class="qr-url">{{ payUrl }}</p>
    </div>
    <div v-else class="qr-empty">点击生成二维码</div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import QRCode from 'qrcode';

const props = defineProps<{
  payUrl: string;
}>();

const qrDataUrl = ref('');
const loading = ref(false);

watch(
  () => props.payUrl,
  async (url) => {
    if (!url) {
      qrDataUrl.value = '';
      return;
    }
    loading.value = true;
    try {
      qrDataUrl.value = await QRCode.toDataURL(url, { width: 256, margin: 2 });
    } catch (e) {
      console.error('QRCode generation failed', e);
      qrDataUrl.value = '';
    } finally {
      loading.value = false;
    }
  },
  { immediate: true },
);
</script>

<style scoped>
.qr-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px;
}
.qr-image img {
  border: 1px solid #eee;
  border-radius: 8px;
}
.qr-url {
  margin-top: 8px;
  font-size: 12px;
  color: #999;
  word-break: break-all;
  max-width: 280px;
  text-align: center;
}
.qr-loading,
.qr-empty {
  color: #999;
  padding: 40px;
}
</style>
