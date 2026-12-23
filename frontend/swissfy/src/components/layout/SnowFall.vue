<template>
  <canvas
    v-if="snowfall.enabled"
    ref="canvas"
    class="pointer-events-none fixed inset-0 z-50 h-full w-full"
    aria-hidden="true"
  />
</template>

<script>
import { useSnowfall } from '@/composables/snowfall.js'

export default {
  name: 'SnowFall',
  data() {
    return {
      snowfall: useSnowfall({ canvas: () => this.$refs.canvas }),
    }
  },
}
</script>
