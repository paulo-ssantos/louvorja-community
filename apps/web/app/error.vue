<script setup lang="ts">
import type { NuxtError } from '#app';

const props = defineProps<{ error: NuxtError }>();
const { t } = useI18n();

const kind = computed(() =>
  props.error.status === 404 ? 'notFound' : 'generic',
);

useHead(() => ({
  title: `${t(`error.${kind.value}.title`)} | ${t('siteName')}`,
}));
</script>

<template>
  <SiteFrame>
    <h1 class="text-3xl font-semibold">{{ t(`error.${kind}.title`) }}</h1>
    <p class="text-lg">{{ t(`error.${kind}.message`) }}</p>
  </SiteFrame>
</template>
