let toastIdCounter = 0
let toastsPaused = false
const toastTimers = new Map<string, { handle?: ReturnType<typeof setTimeout>, remaining: number, startedAt: number }>()
let resolveConfirmation: ((value: boolean) => void) | null = null

export function useUI() {
  const state = useState<UIState>("ui", () => ({
    sidebar: false,
    preview: false,
    dialogs: {
      share: { isOpen: false, data: null },
      link: { isOpen: false, data: null },
      icon: { isOpen: false, data: null },
      photoGrid: { isOpen: false, data: null },
      widget: { isOpen: false, data: null },
      location: { isOpen: false, data: null },
    },
    toasts: [],
    confirmation: { isOpen: false, options: null },
  }))

  const sidebar = {
    isOpen: () => state.value.sidebar,
    open: () => { state.value.sidebar = true },
    close: () => { state.value.sidebar = false },
    toggle: () => { state.value.sidebar = !state.value.sidebar },
  }

  const preview = {
    isOpen: () => state.value.preview,
    open: () => { state.value.preview = true },
    close: () => { state.value.preview = false },
    toggle: () => { state.value.preview = !state.value.preview },
  }

  const dialog = {
    isOpen: (name: keyof DialogPayloads) => state.value.dialogs[name].isOpen,
    data: <K extends keyof DialogPayloads>(name: K) => state.value.dialogs[name].data as DialogPayloads[K],
    open<K extends keyof DialogPayloads>(name: K, data: DialogPayloads[K] = null as DialogPayloads[K]) {
      state.value.dialogs[name] = { isOpen: true, data } as UIState["dialogs"][K]
    },
    close(name: keyof DialogPayloads) {
      state.value.dialogs[name] = { isOpen: false, data: null }
    },
  }

  const toast = {
    list: () => state.value.toasts as readonly Toast[],
    show(message: string, type: Toast["type"], duration = 5000) {
      if (import.meta.server) {
        return ""
      }

      const id = `toast-${++toastIdCounter}`
      state.value.toasts.push({ id, message, type, duration })
      if (duration > 0) {
        toastTimers.set(id, { remaining: duration, startedAt: 0 })
        if (!toastsPaused) {
          startTimer(id)
        }
      }
      return id
    },
    success: (message: string, duration = 5000) => toast.show(message, "success", duration),
    error: (message: string, duration = 7000) => toast.show(message, "danger", duration),
    warning: (message: string, duration = 6000) => toast.show(message, "warning", duration),
    info: (message: string, duration = 5000) => toast.show(message, "info", duration),
    dismiss(id: string) {
      clearTimeout(toastTimers.get(id)?.handle)
      toastTimers.delete(id)
      state.value.toasts = state.value.toasts.filter(t => t.id !== id)
    },
    clear() {
      toastTimers.forEach(timer => clearTimeout(timer.handle))
      toastTimers.clear()
      state.value.toasts = []
    },
    pause() {
      toastsPaused = true
      const now = Date.now()
      toastTimers.forEach((timer) => {
        if (timer.handle) {
          clearTimeout(timer.handle)
          timer.handle = undefined
          timer.remaining = Math.max(0, timer.remaining - (now - timer.startedAt))
        }
      })
    },
    resume() {
      toastsPaused = false
      toastTimers.forEach((timer, id) => {
        if (!timer.handle) {
          startTimer(id)
        }
      })
    },
  }

  function startTimer(id: string) {
    const timer = toastTimers.get(id)
    if (timer) {
      timer.startedAt = Date.now()
      timer.handle = setTimeout(toast.dismiss, timer.remaining, id)
    }
  }

  function confirm(options: ConfirmOptions): Promise<boolean> {
    if (import.meta.server) {
      return Promise.resolve(false)
    }

    resolveConfirmation?.(false)
    state.value.confirmation = { isOpen: true, options }
    return new Promise(resolve => resolveConfirmation = resolve)
  }

  const confirmation = {
    isOpen: () => state.value.confirmation.isOpen,
    options: () => state.value.confirmation.options,
    resolve(value: boolean) {
      state.value.confirmation.isOpen = false
      resolveConfirmation?.(value)
      resolveConfirmation = null
    },
  }

  return { sidebar, preview, dialog, toast, confirm, confirmation }
}
