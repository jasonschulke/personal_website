import fs from 'node:fs'
import path from 'node:path'

// Reads the pixel size of an image in /public from its file header, so pages
// can give every <img> a width and height and nothing jumps while it loads.
// Handles PNG, GIF, JPEG and WebP, the formats the site and the CMS produce.

export type ImageSize = { width: number; height: number }

const cache = new Map<string, ImageSize | null>()

export function imageSize(publicPath: string): ImageSize | null {
  const clean = publicPath.split(/[?#]/)[0]
  if (cache.has(clean)) return cache.get(clean)!
  let size: ImageSize | null = null
  try {
    const buf = fs.readFileSync(path.join(process.cwd(), 'public', clean))
    size = readSize(buf)
  } catch {
    size = null
  }
  cache.set(clean, size)
  return size
}

function readSize(buf: Buffer): ImageSize | null {
  // PNG
  if (buf.readUInt32BE(0) === 0x89504e47) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
  }
  // GIF
  if (buf.toString('ascii', 0, 3) === 'GIF') {
    return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) }
  }
  // WebP
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
    const chunk = buf.toString('ascii', 12, 16)
    if (chunk === 'VP8 ') {
      return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff }
    }
    if (chunk === 'VP8L') {
      const bits = buf.readUInt32LE(21)
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 }
    }
    if (chunk === 'VP8X') {
      return { width: buf.readUIntLE(24, 3) + 1, height: buf.readUIntLE(27, 3) + 1 }
    }
    return null
  }
  // JPEG: walk the segments until a start-of-frame marker
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let offset = 2
    while (offset < buf.length) {
      if (buf[offset] !== 0xff) return null
      const marker = buf[offset + 1]
      const length = buf.readUInt16BE(offset + 2)
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return { width: buf.readUInt16BE(offset + 7), height: buf.readUInt16BE(offset + 5) }
      }
      offset += 2 + length
    }
  }
  return null
}
