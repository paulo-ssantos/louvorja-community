<script setup lang="ts">
const { t } = useI18n();

useHead(() => ({ title: t('siteName') }));
</script>

<template>
  <div class="flex flex-col gap-4">
    <h1 class="text-3xl font-semibold">{{ t('siteName') }}</h1>
    <p class="text-lg">{{ t('home.description') }}</p>
    <p>{{ t('home.independence') }}</p>
    <p class="text-muted-foreground">{{ t('home.status') }}</p>
  </div>
</template>
