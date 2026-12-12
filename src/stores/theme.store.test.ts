import { beforeEach, describe, expect, it } from 'vitest'
import { applyThemeToDOM, useThemeStore } from './theme.store'

describe('theme.store', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.classList.remove('dark')
    document.documentElement.style.colorScheme = 'light'
    useThemeStore.setState({ theme: 'light' })
  })

  it('applyThemeToDOM thêm/xóa class dark và cập nhật colorScheme trên thẻ html', () => {
    applyThemeToDOM('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(document.documentElement.style.colorScheme).toBe('dark')

    applyThemeToDOM('light')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(document.documentElement.style.colorScheme).toBe('light')
  })

  it('setTheme và toggleTheme cập nhật state, DOM và localStorage', () => {
    useThemeStore.getState().setTheme('dark')
    expect(useThemeStore.getState().theme).toBe('dark')
    expect(localStorage.getItem('clinic_admin_theme')).toBe('dark')
    expect(localStorage.getItem('theme')).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)

    useThemeStore.getState().toggleTheme()
    expect(useThemeStore.getState().theme).toBe('light')
    expect(localStorage.getItem('clinic_admin_theme')).toBe('light')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  it('đồng bộ theme khi nhận sự kiện storage từ tab khác', () => {
    window.dispatchEvent(
      new StorageEvent('storage', {
        key: 'clinic_admin_theme',
        newValue: 'dark',
      })
    )

    expect(useThemeStore.getState().theme).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })
})
