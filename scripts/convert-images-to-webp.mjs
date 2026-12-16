import { copyFile, mkdir, readdir, rm, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const backupDirectory = path.resolve(
  process.argv[2] || path.join(
    projectRoot,
    '..',
    `jezzzarrr-original-images-${new Date().toISOString().replace(/[:.]/g, '-')}`,
  ),
)
const backupRelativePath = path.relative(projectRoot, backupDirectory)

if (!backupRelativePath.startsWith('..') && !path.isAbsolute(backupRelativePath)) {
  throw new Error('The image backup directory must be outside the project.')
}

const roots = [
  { name: 'src/assets', directory: path.join(projectRoot, 'src/assets') },
  { name: 'public', directory: path.join(projectRoot, 'public') },
]
const supportedExtensions = new Set(['.png', '.jpg', '.jpeg'])
const conversions = []

async function findImages(directory) {
  let entries
  try {
    entries = await readdir(directory, { withFileTypes: true })
  } catch (error) {
    if (error.code === 'ENOENT') return []
    throw error
  }

  const files = await Promise.all(entries.map(async (entry) => {
    const entryPath = path.join(directory, entry.name)
    if (entry.isDirectory()) return findImages(entryPath)
    if (!entry.isFile() || !supportedExtensions.has(path.extname(entry.name).toLowerCase())) return []
    return [entryPath]
  }))
  return files.flat()
}

for (const root of roots) {
  for (const sourcePath of await findImages(root.directory)) {
    const relativePath = path.relative(root.directory, sourcePath)
    const backupPath = path.join(backupDirectory, root.name, relativePath)
    const outputPath = path.join(path.dirname(sourcePath), `${path.parse(sourcePath).name}.webp`)

    await mkdir(path.dirname(backupPath), { recursive: true })
    await copyFile(sourcePath, backupPath)
    const originalMetadata = await sharp(sourcePath).metadata()
    const outputMetadata = await sharp(sourcePath)
      .rotate()
      .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 78 })
      .toFile(outputPath)

    await rm(sourcePath)
    conversions.push({
      sourcePath: path.join(root.name, relativePath),
      outputPath: path.join(root.name, path.relative(root.directory, outputPath)),
      originalWidth: originalMetadata.width,
      originalHeight: originalMetadata.height,
      outputWidth: outputMetadata.width,
      outputHeight: outputMetadata.height,
      originalBytes: (await stat(backupPath)).size,
      outputBytes: outputMetadata.size,
    })
  }
}

console.log(`Originals backed up to: ${backupDirectory}`)
for (const conversion of conversions) {
  console.log(
    `${conversion.sourcePath} (${conversion.originalWidth}x${conversion.originalHeight}, ${conversion.originalBytes} bytes) -> `
    + `${conversion.outputPath} (${conversion.outputWidth}x${conversion.outputHeight}, ${conversion.outputBytes} bytes)`,
  )
}
console.log(`Converted ${conversions.length} image(s).`)
