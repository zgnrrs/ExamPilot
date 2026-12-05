
import {
  Check,
  Palette,
  Settings as SettingsIcon,
  Sun,
  Moon,
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import type { ThemeName } from '../context/ThemeContext'

const themeOptions: {
  id: ThemeName
  name: string
  description: string
  colors: string[]
}[] = [
  {
    id: 'sage',
    name: 'Sage & Dusty Rose',
    description: 'Soft, natural and cozy',
    colors: ['#A8B99A', '#DCA6AD', '#F7F5F0'],
  },
  {
    id: 'latte',
    name: 'Warm Latte',
    description: 'Warm and earthy tones',
    colors: ['#D9A46C', '#B98268', '#F7F0E6'],
  },
  {
    id: 'lavender',
    name: 'Lavender Dream',
    description: 'Calm and dreamy colors',
    colors: ['#A99BCB', '#C69BBE', '#F1EDF8'],
  },
  {
    id: 'ocean',
    name: 'Ocean Breeze',
    description: 'Fresh and peaceful tones',
    colors: ['#78AFA5', '#83AFC2', '#EAF3F1'],
  },
]

function Settings() {
  const { theme, setTheme, mode, setMode } = useTheme()

  return (
    <section className="bg-white rounded-2xl p-6 shadow-sm">
      <div className="flex items-center gap-3 mb-2">
        <SettingsIcon className="text-sage" size={24} />
        <h2 className="text-xl font-bold text-olive">Settings</h2>
      </div>

      <p className="text-sm text-olive/60 mb-8">
        Customize your ExamPilot experience.
      </p>

      <div className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Sun className="text-sage" size={20} />
          <h3 className="font-bold text-olive">Display Mode</h3>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setMode('light')}
            className={`p-4 rounded-2xl border-2 transition-all ${
              mode === 'light'
                ? 'border-sage bg-sage-light/40'
                : 'border-sage-light'
            }`}
          >
            <Sun className="text-sage mb-2" size={25} />
            <p className="font-bold text-olive">Light Mode</p>
            <p className="text-xs text-olive/60 mt-1">Bright and clear</p>
            {mode === 'light' && (
              <Check className="text-sage mt-2" size={18} />
            )}
          </button>

          <button
            onClick={() => setMode('dark')}
            className={`p-4 rounded-2xl border-2 transition-all ${
              mode === 'dark'
                ? 'border-sage bg-sage-light/40'
                : 'border-sage-light'
            }`}
          >
            <Moon className="text-sage mb-2" size={25} />
            <p className="font-bold text-olive">Dark Mode</p>
            <p className="text-xs text-olive/60 mt-1">Easy on the eyes</p>
            {mode === 'dark' && (
              <Check className="text-sage mt-2" size={18} />
            )}
          </button>
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-4">
          <Palette className="text-sage" size={20} />
          <h3 className="font-bold text-olive">Color Themes</h3>
        </div>

        <p className="text-sm text-olive/60 mb-4">
          Choose a color palette that suits your style.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {themeOptions.map((option) => {
            const selected = theme === option.id

            return (
              <button
                key={option.id}
                onClick={() => setTheme(option.id)}
                className={`text-left p-4 rounded-2xl border-2 transition-all ${
                  selected
                    ? 'border-sage bg-sage-light/40'
                    : 'border-sage-light hover:border-sage'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex gap-2">
                    {option.colors.map((color) => (
                      <div
                        key={color}
                        className="w-8 h-8 rounded-full border border-black/5"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>

                  {selected && (
                    <Check className="text-sage" size={20} />
                  )}
                </div>

                <p className="font-bold text-olive">{option.name}</p>
                <p className="text-xs text-olive/60 mt-1">
                  {option.description}
                </p>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default Settings
