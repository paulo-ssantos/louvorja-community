<script setup lang="ts">
// app.vue and error.vue both render inside this frame, so every page gets
// its language declared and a link to the other language.
const { locale, locales, t } = useI18n();
const localeHead = useLocaleHead({ seo: false });
const switchLocalePath = useSwitchLocalePath();
const localePath = useLocalePath();

useHead(() => ({ htmlAttrs: localeHead.value.htmlAttrs }));

const otherLocale = computed(() =>
  locales.value.find(({ code }) => code !== locale.value),
);

// An unknown address has no counterpart, so it links to the home page instead.
const otherAddress = computed(() => {
  const code = otherLocale.value?.code;
  return code && (switchLocalePath(code) || localePath('/', code));
});
</script>

<template>
  <div class="mx-auto flex min-h-screen max-w-2xl flex-col px-4 py-6">
    <header class="flex justify-end">
      <Button as-child variant="link">
        <a
          :href="otherAddress"
          :lang="otherLocale?.language"
          :hreflang="otherLocale?.language"
        >
          {{ t('languageLink') }}
        </a>
      </Button>
    </header>
    <main class="flex flex-1 flex-col justify-center gap-4 py-12">
      <slot />
    </main>
  </div>
</template>
