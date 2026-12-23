<template>
  <BaseButton
    variant="primary"
    size="sm"
    class="-my-1.5 hidden lg:inline-flex"
    :aria-busy="loading"
    @click="!loading && $emit('click')"
  >
    <span v-if="loading" class="loading loading-xs loading-spinner"></span>
    <AppIcon v-else :name="icon" />
    {{ label }}
  </BaseButton>
</template>

<script>
import AppIcon from '@core/components/AppIcon.vue'
import BaseButton from '@core/components/BaseButton.vue'
import { useAddButtonStore } from '@/stores/addButton.js'

export default {
  name: 'AddButton',
  components: { AppIcon, BaseButton },
  props: {
    label: { type: String, required: true },
    icon: { type: String, default: 'plus' },
    loading: { type: Boolean, default: false },
  },
  emits: ['click'],
  computed: {
    config() {
      return {
        label: this.label,
        icon: this.icon,
        loading: this.loading,
        onClick: () => this.$emit('click'),
      }
    },
  },
  watch: {
    config: {
      immediate: true,
      handler() {
        if (this.active) this.showAction()
      },
    },
  },
  beforeCreate() {
    this.owner = Symbol('AddButton')
    this.active = true
  },
  activated() {
    this.active = true
    this.showAction()
  },
  deactivated() {
    this.active = false
    useAddButtonStore().hide(this.owner)
  },
  beforeUnmount() {
    useAddButtonStore().hide(this.owner)
  },
  methods: {
    showAction() {
      useAddButtonStore().show(this.owner, this.config)
    },
  },
}
</script>
