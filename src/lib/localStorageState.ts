import { useEffect, useState } from 'react'

export const useLocalStorageState = <T>(
  key: string,
  defaultValue: T,
  serverValue?: T,
): [T, (value: T) => void] => {
  const [state, setState] = useState<T>(serverValue ?? defaultValue)
  useEffect(() => {
    const storedValue = localStorage.getItem(key)
    setState(storedValue ? (JSON.parse(storedValue) as T) : defaultValue)
  }, [])
  const setLocalStorageState = (value: T) => {
    setState(value)
    if (typeof window !== 'undefined') {
      localStorage.setItem(key, JSON.stringify(value))
    }
  }

  return [state, setLocalStorageState]
}
