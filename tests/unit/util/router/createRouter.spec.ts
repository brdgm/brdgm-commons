import { expect } from 'chai'
import createRouter from '@/util/router/createRouter'
import { defineComponent } from 'vue'
import { vi } from 'vitest'

describe('util/router/createRouter', () => {
  const storageKey = 'dummy-local-storage-key'
  const routes = [
    { path: '/', name: 'AppHome', component: defineComponent({}) },
    { path: '/saved', name: 'Saved', component: defineComponent({}) },
    { path: '/other', name: 'Other', component: defineComponent({}) }
  ]

  afterEach(() => {
    localStorage.removeItem(storageKey)
    vi.restoreAllMocks()
  })

  it('createRouter', () => {
    const router = createRouter([
      {
        path: '/',
        name: 'AppHome',
        component: defineComponent({})
      }
    ], 'dummy-local-storage-key', 'AppHome')

    expect(router.getRoutes().length).to.eq(1)
  })

  it('restores a saved route only on the first navigation to home', async () => {
    localStorage.setItem(storageKey, '/saved?turn=2')
    const router = createRouter(routes, storageKey, 'AppHome')
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    await router.push('/')
    expect(router.currentRoute.value.fullPath).to.eq('/saved?turn=2')
    expect(localStorage.getItem(storageKey)).to.eq('/saved?turn=2')
    expect(warn.mock.calls.some(args => args.some(arg => String(arg).includes('VUE_ROUTER_R0025')))).to.be.false

    await router.push('/')
    expect(router.currentRoute.value.fullPath).to.eq('/')
    expect(localStorage.getItem(storageKey)).to.eq('/')
  })

  it('does not restore a saved route when opening a direct link', async () => {
    localStorage.setItem(storageKey, '/saved')
    const router = createRouter(routes, storageKey, 'AppHome')

    await router.push('/other')
    expect(router.currentRoute.value.fullPath).to.eq('/other')
    expect(localStorage.getItem(storageKey)).to.eq('/other')

    await router.push('/')
    expect(router.currentRoute.value.fullPath).to.eq('/')
  })

  it('opens home normally when there is no saved route', async () => {
    const router = createRouter(routes, storageKey, 'AppHome')

    await router.push('/')
    expect(router.currentRoute.value.fullPath).to.eq('/')
    expect(localStorage.getItem(storageKey)).to.eq('/')
  })
})
