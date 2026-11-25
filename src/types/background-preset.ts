export type BackgroundFilter = '' | 'google' | 'unsplash' | 'other'

export interface StoredImage {
  id: string
  file: File
  name: string
  type: string
  size: number
  lastModified: number
}
