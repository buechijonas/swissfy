import { reactive } from 'vue'

export function useCoalescedRun(task) {
  let running = null
  let queued = false

  async function runUntilCurrent() {
    queued = false
    await task()
    if (queued) await runUntilCurrent()
  }

  return reactive({
    run() {
      if (running) {
        queued = true
        return running
      }
      running = runUntilCurrent().finally(() => {
        running = null
      })
      return running
    },
  })
}
