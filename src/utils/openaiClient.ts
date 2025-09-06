export async function callOpenAI(prompt: string) {
const OPENAI_KEY = process.env.OPENAI_API_KEY
if (!OPENAI_KEY) throw new Error('OPENAI_API_KEY missing')


const res = await fetch('https://api.openai.com/v1/chat/completions', {
method: 'POST',
headers: {
'Content-Type': 'application/json',
'Authorization': `Bearer ${OPENAI_KEY}`
},
body: JSON.stringify({ model: 'gpt-3.5-turbo', messages: [{ role: 'user', content: prompt }], max_tokens: 900 })
})
return res.json()
}