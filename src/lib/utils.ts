import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function uniqueHanCharacters(value: string) {
  return [...new Set(Array.from(value).filter((char) => /^\p{Script=Han}$/u.test(char)))]
}

export function isSingleHan(value: string) {
  return /^\p{Script=Han}$/u.test(value)
}
