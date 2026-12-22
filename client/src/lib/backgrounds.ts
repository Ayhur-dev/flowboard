export interface BackgroundPreset {
  id: string
  name: string
  kind: 'photo' | 'gradient'
  css: string
  thumb: string
  image?: string
}

function gradient(id: string, name: string, css: string): BackgroundPreset {
  return { id, name, kind: 'gradient', css, thumb: css }
}

function photo(file: string, name: string): BackgroundPreset {
  const image = `/backgrounds/${file}.webp`
  const thumb = `/backgrounds/${file}-thumb.webp`

  return {
    id: `photo-${file}`,
    name,
    kind: 'photo',
    css: `url(${image}) center / cover no-repeat`,
    thumb: `url(${thumb}) center / cover no-repeat`,
    image,
  }
}

export const PHOTOS: BackgroundPreset[] = [
  photo('mountains', 'Mountains'),
  photo('ocean', 'Ocean'),
  photo('city', 'City lights'),
  photo('forest', 'Forest'),
  photo('desert', 'Desert'),
  photo('stars', 'Night sky'),
]

export const GRADIENTS: BackgroundPreset[] = [
  gradient(
    'default',
    'Violet glow',
    'linear-gradient(135deg, #ddd6fe 0%, #f5f3ff 45%, #fde68a 100%)',
  ),
  gradient(
    'aurora',
    'Aurora',
    'radial-gradient(60rem 40rem at 10% 0%, #34d399 0%, transparent 55%), radial-gradient(50rem 40rem at 90% 10%, #8b5cf6 0%, transparent 55%), linear-gradient(160deg, #0f172a, #1e1b4b)',
  ),
  gradient(
    'dusk',
    'Dusk',
    'linear-gradient(160deg, #1e1b4b 0%, #7c3aed 45%, #fb7185 80%, #fbbf24 100%)',
  ),
  gradient('ocean', 'Deep blue', 'linear-gradient(160deg, #0c4a6e 0%, #0ea5e9 55%, #67e8f9 100%)'),
  gradient('forest', 'Moss', 'linear-gradient(160deg, #052e16 0%, #15803d 55%, #bef264 100%)'),
  gradient('ember', 'Ember', 'linear-gradient(160deg, #450a0a 0%, #dc2626 50%, #fb923c 100%)'),
  gradient('slate', 'Slate', 'linear-gradient(160deg, #0f172a 0%, #334155 60%, #94a3b8 100%)'),
  gradient('candy', 'Candy', 'linear-gradient(135deg, #f9a8d4 0%, #c4b5fd 50%, #93c5fd 100%)'),
]

export const BACKGROUNDS: BackgroundPreset[] = [...GRADIENTS, ...PHOTOS]

export function findBackground(id: string | undefined) {
  return BACKGROUNDS.find((preset) => preset.id === id) ?? GRADIENTS[0]!
}

export function preload(url: string) {
  return new Promise<void>((resolve) => {
    const image = new Image()
    image.onload = () => resolve()
    image.onerror = () => resolve()
    image.src = url
  })
}
