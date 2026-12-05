
import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'

export type ThemeName = 'sage' | 'latte' | 'lavender' | 'ocean'
export type ColorMode = 'light' | 'dark'

interface ThemeColors {
  sage: string
  sageLight: string
  rose: string
  roseLight: string
  cream: string
  olive: string
}

interface ThemeContextType {
  theme: ThemeName
  setTheme: (theme: ThemeName) => void
  mode: ColorMode
  setMode: (mode: ColorMode) => void
}

const themes: Record<ThemeName, ThemeColors> = {
  sage: {
    sage: '#A8B99A',
    sageLight: '#E4EBDD',
    rose: '#DCA6AD',
    roseLight: '#F5E5E7',
    cream: '#F7F5F0',
    olive: '#454A42',
  },
  latte: {
    sage: '#D9A46C',
    sageLight: '#F0DFC9',
    rose: '#B98268',
    roseLight: '#F3E2D8',
    cream: '#F7F0E6',
    olive: '#514438',
  },
  lavender: {
    sage: '#A99BCB',
    sageLight: '#E4DDF0',
    rose: '#C69BBE',
    roseLight: '#F0E2ED',
    cream: '#F1EDF8',
    olive: '#484052',
  },
  ocean: {
    sage: '#78AFA5',
    sageLight: '#D6EAE5',
    rose: '#83AFC2',
    roseLight: '#DDEBF1',
    cream: '#EAF3F1',
    olive: '#354B4A',
  },
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeName>(() => {
    const saved = localStorage.getItem('exampilot-theme')
    return saved && saved in themes ? saved as ThemeName : 'sage'
  })

  const [mode, setMode] = useState<ColorMode>(() => {
    return localStorage.getItem('exampilot-mode') === 'dark' ? 'dark' : 'light'
  })

  useEffect(() => {
    const colors = themes[theme]

    document.documentElement.style.setProperty('--color-sage', colors.sage)
    document.documentElement.style.setProperty('--color-sage-light', colors.sageLight)
    document.documentElement.style.setProperty('--color-rose', colors.rose)
    document.documentElement.style.setProperty('--color-rose-light', colors.roseLight)
    document.documentElement.style.setProperty('--color-cream', colors.cream)
    document.documentElement.style.setProperty('--color-olive', colors.olive)

    localStorage.setItem('exampilot-theme', theme)
  }, [theme])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', mode === 'dark')
    localStorage.setItem('exampilot-mode', mode)
  }, [mode])

  return (
    <ThemeContext.Provider value={{ theme, setTheme, mode, setMode }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)

  if (!context) {
    throw new Error('useTheme must be used inside ThemeProvider')
  }

  return context
}
