<template>
  <Transition name="liquid">
    <BaseButton
      v-if="action"
      v-snow:fab.drop
      variant="primary"
      shape="circle"
      :title="action.label"
      :aria-busy="action.loading"
      class="app-floating fixed right-6 bottom-[calc(var(--footer-height)+1.5rem)] z-10 size-14 lg:hidden"
      @click="!action.loading && action.onClick()"
    >
      <span v-if="action.loading" class="loading loading-spinner"></span>
      <AppIcon v-else :name="action.icon" :alt="action.label" class="size-6!" />
    </BaseButton>
  </Transition>
</template>

<script>
import AppIcon from '@core/components/AppIcon.vue'
import BaseButton from '@core/components/BaseButton.vue'
import snow from '@/directives/snow.js'
import { useAddButtonStore } from '@/stores/addButton.js'

export default {
  name: 'FloatingAddButton',
  components: { AppIcon, BaseButton },
  directives: { snow },
  computed: {
    action() {
      return useAddButtonStore().action
    },
  },
}
</script>
