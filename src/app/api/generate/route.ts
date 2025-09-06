import { NextResponse } from 'next/server'
import { parseFileToText } from '@/lib/parseFile'
import { chunkText } from '@/lib/chunkText'
import formidable from 'formidable'

// Disable Next.js's default body parser to handle file uploads with formidable

export const config = {
  api: {
    bodyParser: false
  }
}

async function parseForm(req: Request) {
  return new Promise<{ fields: any; files: any }>((resolve, reject) => {
    const form = new formidable.IncomingForm({ multiples: false })
    // formidable expects Node's IncomingMessage; Next's Request can be passed in many environments.
    // Using `form.parse(req as any...)` works in most Node setups for Next's app router route handlers.
    form.parse(req as any, (err, fields, files) => {
      if (err) return reject(err)
      resolve({ fields, files })
    })
  })
}

export async function POST(req: Request) {
  try {
    const { fields, files } = await parseForm(req)
    let text = (fields?.text as string) || ''

    if (files?.file) {
      const f = Array.isArray(files.file) ? files.file[0] : files.file
      const filepath = f.filepath || f.path || f.file
      const parsed = await parseFileToText(filepath, f.mimetype)
      if (parsed && parsed.trim()) text = parsed
    }

    if (!text || !text.trim()) {
      return NextResponse.json({ error: 'No text provided' }, { status: 400 })
    }

    // chunk text to avoid token limits
    const chunks = chunkText(text, 1500)

    const OPENAI_KEY = process.env.OPENAI_API_KEY
    if (!OPENAI_KEY) return NextResponse.json({ error: 'Missing OPENAI_API_KEY' }, { status: 500 })

    // For each chunk, ask for extractions, then merge
    const partials: string[] = []
    for (const chunk of chunks) {
      const prompt = `Extract concise study aids (3-6 bullet summary, 4-8 flashcards as lines of "Q|A", and 3-6 MCQs) from the following notes:\n\n${chunk}`
      const resp = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${OPENAI_KEY}` },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 1000,
          temperature: 0.15
        })
      })
      const data = await resp.json()
      const raw = data?.choices?.[0]?.message?.content || ''
      partials.push(raw)
    }

    const mergePrompt = `You are given multiple extracted partials from the same lecture. Merge them into a single JSON object with fields:\n- summary: array of bullets\n- flashcards: array of {q,a}\n- quiz: array of {question, options, answerIndex}\nEnsure no duplicates and that answers are correct.\n\nPartials:\n\n${partials.join('\n\n---\n\n')}`

    const mergeResp = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${OPENAI_KEY}` },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: mergePrompt }],
        max_tokens: 900,
        temperature: 0.2
      })
    })

    const mergeData = await mergeResp.json()
    const mergedRaw = mergeData?.choices?.[0]?.message?.content || ''

    let parsed: any = { summary: mergedRaw }
    try {
      parsed = JSON.parse(mergedRaw)
    } catch (e) {
      const m = mergedRaw.match(/\{[\s\S]*\}/)
      if (m) {
        try { parsed = JSON.parse(m[0]) } catch (_) { parsed = { summary: mergedRaw } }
      }
    }

    return NextResponse.json(parsed)
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Server error', details: String(err) }, { status: 500 })
  }
}
