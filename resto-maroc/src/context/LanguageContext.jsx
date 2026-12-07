import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { translate } from '../data/translations.js'
import { readText, writeText, STORAGE_KEYS } from '../utils/storage.js'

const LanguageContext = createContext(null)

const SUPPORTED_LANGUAGES = ['fr', 'ar']

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    const stored = readText(STORAGE_KEYS.language, 'fr')
    return SUPPORTED_LANGUAGES.includes(stored) ? stored : 'fr'
  })

  const isRtl = language === 'ar'

  useEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr'
    document.documentElement.classList.toggle('is-rtl', isRtl)
    writeText(STORAGE_KEYS.language, language)
  }, [language, isRtl])

  const setLanguage = useCallback((nextLanguage) => {
    if (SUPPORTED_LANGUAGES.includes(nextLanguage)) {
      setLanguageState(nextLanguage)
    }
  }, [])

  const toggleLanguage = useCallback(() => {
    setLanguageState((current) => (current === 'fr' ? 'ar' : 'fr'))
  }, [])

  const t = useCallback(
    (key, vars) => translate(language, key, vars),
    [language],
  )

  const value = useMemo(
    () => ({
      language,
      isRtl,
      setLanguage,
      toggleLanguage,
      t,
    }),
    [language, isRtl, setLanguage, toggleLanguage, t],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage doit être utilisé dans LanguageProvider.')
  }
  return context
}
