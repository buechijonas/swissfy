<template>
  <div class="relative grid min-h-[100dvh] grid-cols-[8px_auto_1fr]">
    <div class="app-nav-accent absolute top-0 left-0 z-50 h-full w-2 bg-primary" />
    <BaseNavigation :active-navigation="activeNavigation" />
    <div class="app-content col-start-3 row-start-1 flex min-w-0 flex-col bg-base-200">
      <BaseHeader />
      <div
        ref="scrollArea"
        class="flex flex-1 flex-col lg:h-[calc(100dvh-var(--header-height))] lg:flex-none lg:overflow-y-auto"
      >
        <slot />
      </div>
    </div>
    <FloatingAddButton />
    <SnowFall />
  </div>
</template>

<script>
import BaseHeader from '@/components/common/BaseHeader.vue'
import BaseNavigation from '@/components/common/BaseNavigation.vue'
import FloatingAddButton from '@/components/common/FloatingAddButton.vue'
import SnowFall from '@/components/layout/SnowFall.vue'

export default {
  name: 'BasePage',
  components: { BaseNavigation, BaseHeader, FloatingAddButton, SnowFall },
  props: {
    activeNavigation: {
      type: String,
      default: null,
    },
  },
  watch: {
    $route() {
      if (this.$refs.scrollArea) this.$refs.scrollArea.scrollTop = 0
    },
  },
}
</script>
