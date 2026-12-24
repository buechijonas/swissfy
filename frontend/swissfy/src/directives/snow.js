import { addLedge, removeLedge } from '@/lib/snowLedges.js'

export default {
  mounted(el, { arg, modifiers }) {
    addLedge(el, arg, Boolean(modifiers.drop))
  },
  unmounted: removeLedge,
}
