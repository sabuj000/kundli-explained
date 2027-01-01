export type PageImage = { jpeg: Uint8Array; width: number; height: number }

const hex = (text: string) => `FEFF${[...Array(text.length).keys()].map((i) => text.charCodeAt(i).toString(16).padStart(4, '0')).join('')}`

/** Builds a PDF with one full-page picture on each A4 page. */
export function pdfFile(pages: PageImage[], title: string): Uint8Array<ArrayBuffer> {
  const encode = (text: string) => new TextEncoder().encode(text)
  const parts: Uint8Array[] = []
  const offsets: number[] = []
  let size = 0
  const add = (part: Uint8Array) => { parts.push(part); size += part.length }
  const object = (body: string, stream?: Uint8Array) => {
    offsets.push(size)
    add(encode(`${offsets.length} 0 obj\n${body}\n`))
    if (stream) { add(encode('stream\n')); add(stream); add(encode('\nendstream\n')) }
    add(encode('endobj\n'))
  }

  add(encode('%PDF-1.4\n'))
  const first = 4 // after the catalogue, the page list and the title
  object('<< /Type /Catalog /Pages 2 0 R >>')
  object(`<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${first + i * 3} 0 R`).join(' ')}] >>`)
  object(`<< /Title <${hex(title)}> >>`)
  pages.forEach(({ jpeg, width, height }, i) => {
    const id = first + i * 3
    const draw = encode(`q 595.28 0 0 841.89 0 0 cm /Page Do Q`)
    object(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Contents ${id + 1} 0 R /Resources << /XObject << /Page ${id + 2} 0 R >> >> >>`)
    object(`<< /Length ${draw.length} >>`, draw)
    object(`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`, jpeg)
  })
  const table = size
  add(encode(`xref\n0 ${offsets.length + 1}\n0000000000 65535 f \n${offsets.map((at) => `${String(at).padStart(10, '0')} 00000 n \n`).join('')}`))
  add(encode(`trailer\n<< /Size ${offsets.length + 1} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${table}\n%%EOF\n`))

  const file = new Uint8Array(size)
  let at = 0
  for (const part of parts) { file.set(part, at); at += part.length }
  return file
}
