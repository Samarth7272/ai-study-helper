export function chunkText(text: string, maxTokens = 2000) {
  // crude chunking by characters to avoid tokenizer complexity
  const approxCharsPerToken = 4
  const maxChars = maxTokens * approxCharsPerToken
  const chunks: string[] = []
  let i = 0
  while (i < text.length) {
    const slice = text.slice(i, i + maxChars)
    chunks.push(slice)
    i += maxChars
  }
  return chunks
}
