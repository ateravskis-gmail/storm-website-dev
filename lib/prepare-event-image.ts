const MAX_EDGE = 1920
const MAX_BYTES = 3 * 1024 * 1024

function fileNameWithExt(name: string, ext: string) {
  return `${name.replace(/\.[^.]+$/, '')}.${ext}`
}

async function createBitmap(file: File) {
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    return await createImageBitmap(file)
  }
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality))
}

export async function prepareFeaturedImage(file: File): Promise<File> {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
    throw new Error('Choose a PNG, JPEG, or WebP image.')
  }

  const bitmap = await createBitmap(file)
  try {
    const longest = Math.max(bitmap.width, bitmap.height)
    const needsResize = longest > MAX_EDGE
    const needsCompress = file.size > MAX_BYTES

    if (!needsResize && !needsCompress) return file

    const scale = needsResize ? MAX_EDGE / longest : 1
    const width = Math.max(1, Math.round(bitmap.width * scale))
    const height = Math.max(1, Math.round(bitmap.height * scale))
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('The image could not be processed.')
    ctx.drawImage(bitmap, 0, 0, width, height)

    for (const quality of [0.86, 0.76, 0.64]) {
      const blob = await canvasToBlob(canvas, 'image/jpeg', quality)
      if (blob && blob.size <= MAX_BYTES) {
        return new File([blob], fileNameWithExt(file.name, 'jpg'), { type: 'image/jpeg' })
      }
    }

    throw new Error('Please choose a smaller image.')
  } finally {
    bitmap.close()
  }
}
