<template>
  <BaseBreadcrumbs v-if="breadcrumbs.length" :items="breadcrumbs" />
  <div class="mx-auto flex w-full max-w-200 flex-1 flex-col gap-12 px-6 pt-4 pb-16">
    <h1 v-if="title" class="font-display text-5xl font-bold tracking-tighter text-app-title">
      {{ title }}
    </h1>
    <ErrorText :message="error" />
    <div v-if="loading" class="flex flex-col gap-4">
      <div v-for="n in 3" :key="n" class="h-32 skeleton"></div>
    </div>
    <slot v-else />
  </div>
</template>

<script>
import ErrorText from '@core/components/ErrorText.vue'
import BaseBreadcrumbs from '@/components/common/BaseBreadcrumbs.vue'

export default {
  name: 'DocsPage',
  components: { BaseBreadcrumbs, ErrorText },
  props: {
    title: { type: String, default: '' },
    breadcrumbs: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false },
    error: { type: String, default: '' },
  },
}
</script>
