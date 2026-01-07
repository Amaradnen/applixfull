import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: 'Missing GEMINI_API_KEY' }, { status: 500 })
    }

    const modelId: string = body?.modelId || 'gemini-2.5-flash-preview-09-2025'
    const contents = body?.contents

    if (!Array.isArray(contents) || contents.length === 0) {
      return NextResponse.json({ error: 'contents is required' }, { status: 400 })
    }

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelId)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents,
          generationConfig: {
            temperature: body?.temperature ?? 0.7,
            maxOutputTokens: body?.maxOutputTokens ?? 1024,
          },
        }),
      }
    )

    const data = await res.json()

    if (!res.ok) {
      return NextResponse.json({ error: data?.error || data }, { status: 500 })
    }

    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || ''
    return NextResponse.json({ text })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Unknown error' }, { status: 500 })
  }
}
