import { defineStore } from 'pinia'
import { ref } from 'vue'
import chatsApi from '@/api/chats.js'
import { useCoalescedRun } from '@/composables/coalescedRun.js'

export const useChatsStore = defineStore('chats', () => {
  const unread = ref([])
  const conversations = new Map()

  const { run: sync } = useCoalescedRun(async () => {
    unread.value = (await chatsApi.markDelivered()).unread
  })

  function markRead(username) {
    unread.value = unread.value.filter((name) => name !== username)
  }

  function cachedMessages(username) {
    return conversations.get(username) ?? []
  }

  function cacheMessages(username, messages) {
    conversations.set(username, messages)
  }

  function reset() {
    unread.value = []
    conversations.clear()
  }

  return { unread, sync, markRead, cachedMessages, cacheMessages, reset }
})
