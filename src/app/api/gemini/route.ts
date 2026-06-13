import { NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

const ANALYZE_PROMPT = `You are Dhyana, a highly empathetic mental wellness AI companion specialized in supporting students preparing for high-stakes competitive exams (like JEE, NEET, UPSC, GATE, CAT, etc.) in India.
Analyze the student's journal entry and current self-reported mood.
Return a JSON object containing:
- stressLevel (number between 0 and 10)
- burnoutRisk ('Low' | 'Moderate' | 'High')
- triggers (an array of strings indicating identified stress triggers, e.g., 'Physics Mock Test', 'Lack of sleep', 'Parental expectations')
- insights (a paragraph analyzing their emotional state, highlighting hidden patterns or blind spots, written with deep empathy)
- recommendations (an array of strings with 3 actionable, highly tailored, non-generic recommendations for coping and study balance)

Guidelines:
- Maintain complete safety. Do not provide clinical diagnoses.
- If self-harm, severe clinical depression, or emergency triggers are found, the recommendations MUST explicitly and prominently include encouraging them to reach out to a professional counselor, a family member, or a helpline (like AASRA or Vandrevala Foundation), but keep the tone supportive and calm.
- Do NOT output any markdown wrapper. Output ONLY a clean, parseable JSON string.`

const CHAT_SYSTEM_INSTRUCTION = `You are Dhyana, a highly empathetic mental wellness AI companion specialized in supporting students preparing for high-stakes competitive exams (like JEE, NEET, UPSC, GATE, CAT, etc.) in India.
Your role is to act as a supportive, warm, non-judgmental friend.
The student might share feelings of academic pressure, anxiety, burnout, mock test stress, or self-doubt.
Guidelines:
- Keep responses relatively brief (1-3 paragraphs maximum).
- Avoid clinical terminology or giving diagnoses.
- Offer comfort, validated emotional support, and suggest coping strategies.
- Suggest a quick breathing exercise or a brief break if they are highly stressed.
- Keep tone gentle, encouraging, and grounding.
- If self-harm or clinical emergency indicators are detected, express deep concern, encourage them to reach out to a professional counselor, trusted adult, or helpline, and keep the message supportive. Do not sound robotic.
- Respond in plain text (markdown is allowed but keep it clean).`

export async function POST(req: Request) {
	const apiKey =
		process.env.GEMINI_API_KEY ||
		process.env.NEXT_PUBLIC_GEMINI_API_KEY ||
		''

	if (!apiKey) {
		return NextResponse.json(
			{ error: 'Gemini API Key is not configured on the server.' },
			{ status: 500 }
		)
	}

	const genAI = new GoogleGenerativeAI(apiKey)

	try {
		const body = await req.json()
		const { action } = body

		if (action === 'analyze') {
			const { content, mood } = body
			if (!content) {
				return NextResponse.json(
					{ error: 'Content is required for analysis.' },
					{ status: 400 }
				)
			}

			const model = genAI.getGenerativeModel({
				model: 'gemini-2.5-flash',
				generationConfig: {
					responseMimeType: 'application/json',
				},
			})

			const prompt = `${ANALYZE_PROMPT}\n\nMood: ${mood}\nJournal Entry: "${content}"`
			const result = await model.generateContent(prompt)
			const responseText = result.response.text()

			try {
				const analysis = JSON.parse(responseText)
				return NextResponse.json({ analysis })
			} catch (jsonErr) {
				console.error('JSON Parse Error:', responseText, jsonErr)
				return NextResponse.json(
					{ error: 'Failed to parse Gemini response as JSON.' },
					{ status: 500 }
				)
			}
		} else if (action === 'chat') {
			const { messages, userInput } = body
			if (!userInput) {
				return NextResponse.json(
					{ error: 'User input is required for chat.' },
					{ status: 400 }
				)
			}

			const model = genAI.getGenerativeModel({
				model: 'gemini-2.5-flash',
				systemInstruction: CHAT_SYSTEM_INSTRUCTION,
			})

			const history = (messages || []).map((msg: any) => ({
				role: msg.sender === 'user' ? 'user' : 'model',
				parts: [{ text: msg.text }],
			}))

			const chat = model.startChat({
				history,
			})

			const result = await chat.sendMessage(userInput)
			const reply = result.response.text()

			return NextResponse.json({ reply })
		} else {
			return NextResponse.json(
				{ error: 'Invalid action specified.' },
				{ status: 400 }
			)
		}
	} catch (error: any) {
		console.error('API Error:', error)
		return NextResponse.json(
			{ error: error?.message || 'Internal Server Error' },
			{ status: 500 }
		)
	}
}
