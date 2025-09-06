import fs from 'fs'
import path from 'path'
import pdfParse from 'pdf-parse'
import mammoth from 'mammoth'

export async function parseFileToText(filePath: string, mimeType?: string) {
  const ext = path.extname(filePath).toLowerCase()
  try {
    if (ext === '.pdf' || mimeType === 'application/pdf') {
      const data = fs.readFileSync(filePath)
      const parsed = await pdfParse(data)
      return parsed.text
    }
    if (ext === '.docx' || mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      const result = await mammoth.extractRawText({ path: filePath })
      return result.value
    }
    // fallback: read as utf-8 text
    return fs.readFileSync(filePath, 'utf8')
  } catch (err) {
    console.error('parseFileToText error', err)
    // return empty string on failure so the flow can fallback to pasted text
    return ''
  }
}
