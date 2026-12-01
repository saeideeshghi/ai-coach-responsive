export const passwordRules = [
  { title: 'حداقل ۸ کاراکتر', matches: (text: string) => Array.from(text).length >= 8 },
  { title: 'شامل حداقل یک حرف بزرگ', matches: (text: string) => /\p{Lu}/u.test(text) },
  { title: 'شامل حداقل یک حرف کوچک', matches: (text: string) => /\p{Ll}/u.test(text) },
  { title: 'شامل حداقل یک عدد', matches: (text: string) => /\p{Nd}/u.test(text) },
  { title: 'شامل حداقل یک علامت خاص', matches: (text: string) => /[\p{P}\p{S}]/u.test(text) },
] as const

export const passwordGuidance = 'حداقل ۸ کاراکتر با حرف بزرگ، حرف کوچک، عدد و علامت خاص'

export function isValidPassword(text: string) {
  return passwordRules.every(({ matches }) => matches(text))
}
