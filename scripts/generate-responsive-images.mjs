import { mkdir, readdir, rm, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const assetRoot = path.join(projectRoot, 'src/assets')
const outputRoot = path.join(projectRoot, 'public/images/responsive')
const optimizedRoot = path.join(projectRoot, 'public/images/optimized')
const widths = [320, 480, 640, 960, 1280, 1440]
let generated = 0
const manifest = {}

async function findResponsiveImages(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const found = await Promise.all(entries.map(async (entry) => {
    const filePath = path.join(directory, entry.name)
    if (entry.isDirectory()) {
      return filePath === outputRoot ? [] : findResponsiveImages(filePath)
    }
    return entry.isFile() && ['.webp', '.png', '.jpg', '.jpeg'].includes(path.extname(entry.name).toLowerCase())
      ? [filePath]
      : []
  }))
  return found.flat()
}

await rm(path.join(assetRoot, 'responsive'), { recursive: true, force: true })
await rm(outputRoot, { recursive: true, force: true })
await mkdir(outputRoot, { recursive: true })
await mkdir(optimizedRoot, { recursive: true })

for (const sourcePath of await findResponsiveImages(assetRoot)) {
  const metadata = await sharp(sourcePath).metadata()
  if (!metadata.width || metadata.width <= widths[0]) continue

  const sourceName = path.basename(sourcePath, path.extname(sourcePath))
  if (path.extname(sourcePath).toLowerCase() !== '.webp') {
    await sharp(sourcePath)
      .resize({ width: 960, withoutEnlargement: true })
      .webp({ quality: 74, effort: 5 })
      .toFile(path.join(optimizedRoot, `${sourceName}.webp`))
  }
  const variantWidths = [...widths.filter((width) => width < metadata.width), metadata.width]
  for (const width of variantWidths) {
    const image = await sharp(sourcePath)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 74, effort: 5 })
      .toBuffer()
    const hash = createHash('sha256').update(image).digest('hex').slice(0, 8)
    const filename = `${sourceName}-${width}w-${hash}.webp`
    await writeFile(path.join(outputRoot, filename), image)
    manifest[sourceName] ??= []
    manifest[sourceName].push({
      width,
      url: `/images/responsive/${encodeURIComponent(filename)}`,
    })
    generated += 1
  }
}

await writeFile(
  path.join(assetRoot, 'responsive-manifest.json'),
  `${JSON.stringify(manifest, null, 2)}\n`,
)

console.log(`Generated ${generated} responsive WebP variants in public/images/responsive/.`)
