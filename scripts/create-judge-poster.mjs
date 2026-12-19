import { spawnSync } from 'node:child_process'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, resolve, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const templatePath = resolve(projectRoot, 'docs/judge-poster.html')
const workspaceRoot = resolve(projectRoot, '../../..')
const outputDir = resolve(workspaceRoot, 'generated-artifacts')
const defaultUrl = 'https://lo-financial-twin.replit.app/#judge'
const targetUrl = new URL(process.argv.find((arg) => arg.startsWith('https://')) || defaultUrl)
const skipLiveCheck = process.argv.includes('--skip-live-check')

if (targetUrl.protocol !== 'https:' || targetUrl.hash !== '#judge' || targetUrl.search) {
  throw new Error('Use a clean HTTPS URL ending in #judge, without query parameters.')
}

function command(name, args, options = {}) {
  const result = spawnSync(name, args, { encoding: 'utf8', ...options })
  if (result.error) throw result.error
  if (result.status !== 0) {
    throw new Error(`${name} exited ${result.status}: ${result.stderr || result.stdout}`)
  }
  return (result.stdout || '').trim()
}

async function checkLiveDemo() {
  const origin = targetUrl.origin
  const [home, app, judge, mode] = await Promise.all([
    fetch(`${origin}/`),
    fetch(`${origin}/app.js`),
    fetch(`${origin}/judgeDemo.js`),
    fetch(`${origin}/api/mode`),
  ])
  if (!home.ok || !app.ok || !judge.ok || !mode.ok) {
    throw new Error(
      `Live check failed: homepage ${home.status}, app ${app.status}, judge module ${judge.status}, Agent status ${mode.status}.`
    )
  }
  if (!(await app.text()).includes('judgeDemoPage')) {
    throw new Error('The public app bundle does not contain the judge demo yet; publish first.')
  }
  if (!(await mode.json()).configured) {
    throw new Error('The public Replit deployment does not have the Agent configured.')
  }
}

if (!skipLiveCheck) await checkLiveDemo()

await mkdir(outputDir, { recursive: true })
const qrPath = resolve(tmpdir(), 'lo-judge-demo-qr.svg')
const htmlPath = resolve(outputDir, 'judge-poster.html')
const pdfPath = resolve(outputDir, 'judge-poster.pdf')
const pngBase = resolve(outputDir, 'judge-poster')
const pngPath = `${pngBase}.png`
command('qrencode', ['-t', 'SVG', '-l', 'H', '-m', '4', '-s', '10', '-o', qrPath, targetUrl.href])
const qrSvg = await readFile(qrPath, 'utf8')
const inlineQr = qrSvg.replace(/<\?xml[^?]*\?>\s*/i, '').replace(/<!DOCTYPE[^>]*>\s*/i, '')
const template = await readFile(templatePath, 'utf8')
if (!template.includes('__QR_CODE__')) throw new Error('The poster template is missing its QR slot.')
const baseHref = pathToFileURL(`${resolve(projectRoot, 'docs')}${sep}`).href
const html = template
  .replace('<head>', `<head>\n    <base href="${baseHref}" />`)
  .replace('__QR_CODE__', inlineQr)
await writeFile(htmlPath, html)

command('/repl/tools/bin/chromium', [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--disable-dev-shm-usage',
  '--no-pdf-header-footer',
  '--run-all-compositor-stages-before-draw',
  `--print-to-pdf=${pdfPath}`,
  pathToFileURL(htmlPath).href,
])
command('pdftoppm', ['-png', '-singlefile', '-r', '180', pdfPath, pngBase])
const decodedUrl = command('zbarimg', ['--quiet', '--raw', pngPath])
if (decodedUrl !== targetUrl.href) {
  throw new Error(`QR scan returned ${decodedUrl}, expected ${targetUrl.href}.`)
}
const pdfInfo = command('pdfinfo', [pdfPath])
const pageSize = pdfInfo.match(/Page size:\s+([\d.]+) x ([\d.]+) pts/)
if (!pageSize || Math.abs(Number(pageSize[1]) - 1683.78) > 1 || Math.abs(Number(pageSize[2]) - 2383.94) > 1) {
  throw new Error(`Expected A1 portrait dimensions; got ${pdfInfo.match(/Page size:.*$/m)?.[0] || 'unknown'}.`)
}
const pngSize = command('magick', ['identify', '-format', '%wx%h', pngPath])

console.log(`Poster PDF: ${pdfPath}`)
console.log(`Poster PNG: ${pngPath} (${pngSize}, 180 dpi)`)
console.log(`QR verified: ${decodedUrl}`)
console.log(`Print page: ${pageSize[1]} x ${pageSize[2]} pts (A1 portrait)`)
