// Draws the reading page by page in the browser. Common PDF libraries place Hindi, Marathi and Bengali letters wrongly.
// The browser places them correctly, so each page is drawn as a picture and put in the PDF.
import type { Birth, Chart } from '../astro/chart'
import { PLANETS } from '../astro/zodiac'
import { housesOf, planetRows } from '../chart-layout'
import { birthLine, chartNotes, chartTitle, signText } from '../describe'
import { WORDS, type Language } from '../i18n'
import { rulesFor, type Section } from '../reading/rules'
import { pdfFile, type PageImage } from './file'

// Sizes are in points on A4. SCALE gives about 190 dots per inch, which prints clearly.
const WIDTH = 595.28
const HEIGHT = 841.89
const SCALE = 2.6
const MARGIN = 46
const BOTTOM = HEIGHT - 58
const COLOUR = { turmeric: '#f4b720', light: '#ffeab3', kumkum: '#a3152c', ink: '#33111c', soft: '#73525c' }
const BODY = 'Mukta, "Hind Siliguri", sans-serif'
const DISPLAY = '"Rozha One", "Noto Serif Bengali", serif'
const ADDRESS = 'kundli-explained.vercel.app'

type Style = { font: string; size: number; leading: number; colour: string }
const style = (font: string, size: number, leading: number, colour = COLOUR.ink): Style => ({ font: font.replace('$', `${size}px`), size, leading, colour })
const TITLE = style(`400 $ ${DISPLAY}`, 25, 34, COLOUR.kumkum)
const HEADING = style(`400 $ ${DISPLAY}`, 18, 26, COLOUR.kumkum)
const TEXT = style(`400 $ ${BODY}`, 11.5, 17)
const STRONG = style(`600 $ ${BODY}`, 11.5, 17)
const WHY = style(`400 $ ${BODY}`, 10, 14.5, COLOUR.soft)
const WHY_STRONG = style(`600 $ ${BODY}`, 10, 14.5, COLOUR.soft)

class Pages {
  private finished: Promise<PageImage>[] = []
  private canvas!: HTMLCanvasElement
  ctx!: CanvasRenderingContext2D
  y = MARGIN

  constructor() { this.open() }

  private open() {
    this.canvas = document.createElement('canvas')
    this.canvas.width = Math.round(WIDTH * SCALE)
    this.canvas.height = Math.round(HEIGHT * SCALE)
    const ctx = this.canvas.getContext('2d')
    if (!ctx) throw new Error('This browser can’t draw the pages')
    this.ctx = ctx
    ctx.scale(SCALE, SCALE)
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, WIDTH, HEIGHT)
    this.y = MARGIN
  }

  private close() {
    const { canvas } = this
    this.text(ADDRESS, MARGIN, HEIGHT - 28, WHY)
    this.text(String(this.finished.length + 1), WIDTH - MARGIN, HEIGHT - 28, WHY, 'right')
    this.finished.push(new Promise((resolve, reject) => {
      canvas.toBlob(async (blob) => {
        if (!blob) return reject(new Error('The page couldn’t be saved'))
        resolve({ jpeg: new Uint8Array(await blob.arrayBuffer()), width: canvas.width, height: canvas.height })
        canvas.width = 0 // frees the memory, which phones limit
      }, 'image/jpeg', 0.9)
    }))
  }

  /** Starts a new page unless this much height is left. */
  need(height: number) {
    if (this.y + height <= BOTTOM) return
    this.close()
    this.open()
  }

  finish() {
    this.close()
    return Promise.all(this.finished)
  }

  text(text: string, x: number, y: number, { font, colour }: Style, align: CanvasTextAlign = 'left') {
    Object.assign(this.ctx, { font, fillStyle: colour, textAlign: align })
    this.ctx.fillText(text, x, y)
  }

  wrap(text: string, width: number, { font }: Style, indent = 0): string[] {
    this.ctx.font = font
    const lines: string[] = []
    let line = ''
    for (const word of text.split(' ')) {
      const longer = line ? `${line} ${word}` : word
      if (line && this.ctx.measureText(longer).width > width - (lines.length ? 0 : indent)) {
        lines.push(line)
        line = word
      } else line = longer
    }
    return [...lines, line]
  }

  paragraph(lines: string[], x: number, look: Style) {
    for (const line of lines) {
      this.text(line, x, this.y + look.size, look)
      this.y += look.leading
    }
  }
}

function drawChart({ ctx }: Pages, chart: Chart, language: Language, left: number, top: number, side: number) {
  const unit = side / 100
  const { planets: names } = WORDS[language]
  ctx.lineJoin = 'round'
  ctx.strokeStyle = COLOUR.kumkum
  ctx.lineWidth = 0.9 * unit
  ctx.textAlign = 'center'
  for (const house of housesOf(chart)) {
    ctx.beginPath()
    for (const [x, y] of house.points) ctx.lineTo(left + x * unit, top + y * unit)
    ctx.closePath()
    ctx.stroke()
    ctx.fillStyle = COLOUR.kumkum
    ctx.font = `400 ${3.8 * unit}px ${BODY}`
    if (house.sign !== null) ctx.fillText(String(house.sign + 1), left + house.number[0] * unit, top + (house.number[1] + 1.2) * unit)
    const { size, rows } = planetRows(house)
    ctx.fillStyle = COLOUR.ink
    ctx.font = `600 ${size * unit}px ${BODY}`
    for (const row of rows) ctx.fillText(row.planets.map((planet) => names[planet].short).join('  '), left + house.centre[0] * unit, top + row.y * unit)
  }
}

function drawHeader(pages: Pages, birth: Birth, chart: Chart, language: Language) {
  const words = WORDS[language]
  const height = 306
  pages.ctx.fillStyle = COLOUR.turmeric
  pages.ctx.fillRect(0, 0, WIDTH, height)
  if (chart.ascendant !== null) {
    drawChart(pages, chart, language, MARGIN, 34, 238)
  } else {
    pages.y = 34
    pages.paragraph(pages.wrap(words.ui.signsThatDay, 238, STRONG), MARGIN, STRONG)
    PLANETS.forEach((planet) => {
      pages.y += 6
      pages.text(words.planets[planet].name, MARGIN, pages.y + STRONG.size, STRONG)
      pages.text(signText(chart, planet, language), MARGIN + 86, pages.y + TEXT.size, TEXT)
      pages.y += TEXT.leading
    })
  }
  const x = MARGIN + 238 + 30
  const width = WIDTH - MARGIN - x
  pages.y = 34
  pages.paragraph(pages.wrap(chartTitle(chart, language), width, TITLE), x, TITLE)
  pages.y += 10
  pages.paragraph(pages.wrap(birthLine(birth, language), width, TEXT), x, TEXT)
  pages.y = height + 24
}

export async function makePdf(birth: Birth, chart: Chart, language: Language): Promise<Blob> {
  const { ui } = WORDS[language]
  const rules = rulesFor(chart, WORDS[language])
  const letters = JSON.stringify(WORDS[language]) + ui.headline + birth.place.name + '0123456789'
  await Promise.all([TITLE, TEXT, STRONG].map(({ font }) => document.fonts.load(font, letters)))

  const pages = new Pages()
  const width = WIDTH - 2 * MARGIN
  drawHeader(pages, birth, chart, language)
  for (const note of chartNotes(chart, language)) {
    const lines = pages.wrap(note, width, TEXT)
    pages.need(lines.length * TEXT.leading)
    pages.paragraph(lines, MARGIN, TEXT)
    pages.y += 5
  }

  for (const section of Object.keys(ui.sections) as Section[]) {
    const lines = rules.filter((rule) => rule.section === section)
    lines.forEach(({ text, placement, reason }, i) => {
      const main = pages.wrap(text, width, TEXT)
      const label = `${placement}: `
      pages.ctx.font = WHY_STRONG.font
      const indent = pages.ctx.measureText(label).width
      const why = pages.wrap(reason, width - 20, WHY, indent)
      const box = why.length * WHY.leading + 10
      // A heading stays with its first line, and a line stays with its reason.
      pages.need((i ? 0 : 42) + main.length * TEXT.leading + box + 16)
      if (!i) {
        pages.y += 8
        pages.paragraph([ui.sections[section]], MARGIN, HEADING)
        pages.y += 6
      }
      pages.paragraph(main, MARGIN, TEXT)
      pages.y += 4
      pages.ctx.fillStyle = COLOUR.light
      pages.ctx.fillRect(MARGIN, pages.y, width, box)
      pages.y += 4
      pages.text(label, MARGIN + 10, pages.y + WHY.size, WHY_STRONG)
      pages.text(why[0], MARGIN + 10 + indent, pages.y + WHY.size, WHY)
      pages.y += WHY.leading
      pages.paragraph(why.slice(1), MARGIN + 10, WHY)
      pages.y += 18
    })
  }

  const closing = pages.wrap(`${ui.disclaimer} ${ui.settings}`, width, WHY)
  pages.need(closing.length * WHY.leading + 8)
  pages.y += 8
  pages.paragraph(closing, MARGIN, WHY)

  return new Blob([pdfFile(await pages.finish(), chartTitle(chart, language))], { type: 'application/pdf' })
}

export function save(file: Blob, name: string) {
  const url = URL.createObjectURL(file)
  const link = Object.assign(document.createElement('a'), { href: url, download: name })
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
