import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AddButton from '@/components/common/AddButton.vue'
import FloatingAddButton from '@/components/common/FloatingAddButton.vue'

describe('AddButton', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('keeps the floating button in place while pages swap their action', async () => {
    const floating = mount(FloatingAddButton)
    const home = mount(AddButton, { props: { label: 'Posten' } })
    await flushPromises()
    const element = floating.find('button').element

    home.unmount()
    const onClick = vi.fn()
    const album = mount(AddButton, {
      props: { label: 'Zur Timeline', icon: 'rectangle-history-circle-plus', loading: true },
      attrs: { onClick },
    })
    await flushPromises()
    expect(floating.find('button').element).toBe(element)
    expect(floating.find('button').attributes('title')).toBe('Zur Timeline')
    expect(floating.find('.loading').exists()).toBe(true)
    await floating.find('button').trigger('click')
    expect(onClick).not.toHaveBeenCalled()

    await album.setProps({ loading: false })
    expect(floating.find('.loading').exists()).toBe(false)
    await floating.find('button').trigger('click')
    expect(onClick).toHaveBeenCalledOnce()

    album.unmount()
    await flushPromises()
    expect(floating.find('button').exists()).toBe(false)
  })

  it('hides a kept-alive page action while away and restores it on return', async () => {
    const Home = {
      name: 'Home',
      components: { AddButton },
      template: '<AddButton label="Posten" />',
    }
    const Empty = { name: 'Empty', template: '<p />' }
    const Album = {
      name: 'Album',
      components: { AddButton },
      template: '<AddButton label="Zur Timeline" />',
    }
    const floating = mount(FloatingAddButton)
    const app = mount({
      components: { Home, Empty, Album },
      data: () => ({ page: 'Home' }),
      template: '<KeepAlive include="Home"><component :is="page" /></KeepAlive>',
    })
    const title = async () => {
      await flushPromises()
      return floating.find('button').exists() ? floating.find('button').attributes('title') : null
    }

    expect(await title()).toBe('Posten')
    app.vm.page = 'Empty'
    expect(await title()).toBe(null)
    app.vm.page = 'Home'
    expect(await title()).toBe('Posten')
    app.vm.page = 'Album'
    expect(await title()).toBe('Zur Timeline')
    app.vm.page = 'Home'
    expect(await title()).toBe('Posten')
  })
})
