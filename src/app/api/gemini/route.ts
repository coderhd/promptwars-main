import { NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { ChatMessage } from '../../../types'

const ANALYZE_PROMPT =
	'You are Dhyana, a highly empathetic mental wellness AI companion ' +
	'specialized in supporting students preparing for high-stakes ' +
	'competitive exams (like JEE, NEET, UPSC, GATE, CAT, etc.) in India.\n' +
	"Analyze the student's journal entry and current self-reported mood.\n" +
	'Return a JSON object containing:\n' +
	'- stressLevel (number between 0 and 10)\n' +
	"- burnoutRisk ('Low' | 'Moderate' | 'High')\n" +
	'- triggers (an array of strings indicating identified stress ' +
	"triggers, e.g., 'Physics Mock Test', 'Lack of sleep', " +
	"'Parental expectations')\n" +
	'- insights (a paragraph analyzing their emotional state, ' +
	'highlighting hidden patterns or blind spots, written with deep ' +
	'empathy)\n' +
	'- recommendations (an array of strings with 3 actionable, highly ' +
	'tailored, non-generic recommendations for coping and study balance)\n\n' +
	'Guidelines:\n' +
	'- Maintain complete safety. Do not provide clinical diagnoses.\n' +
	'- If self-harm, severe clinical depression, or emergency triggers ' +
	'are found, the recommendations MUST explicitly and prominently ' +
	'include encouraging them to reach out to a professional counselor, ' +
	'a family member, or a helpline (like AASRA or Vandrevala ' +
	'Foundation), but keep the tone supportive and calm.\n' +
	'- Do NOT output any markdown wrapper. Output ONLY a clean, ' +
	'parseable JSON string.'

const CHAT_SYSTEM_INSTRUCTION =
	'You are Dhyana, a highly empathetic mental wellness AI companion ' +
	'specialized in supporting students preparing for high-stakes ' +
	'competitive exams (like JEE, NEET, UPSC, GATE, CAT, etc.) in India.\n' +
	'Your role is to act as a supportive, warm, non-judgmental friend.\n' +
	'The student might share feelings of academic pressure, anxiety, ' +
	'burnout, mock test stress, or self-doubt.\n' +
	'Guidelines:\n' +
	'- Keep responses relatively brief (1-3 paragraphs maximum).\n' +
	'- Avoid clinical terminology or giving diagnoses.\n' +
	'- Offer comfort, validated emotional support, and suggest ' +
	'coping strategies.\n' +
	'- Suggest a quick breathing exercise or a brief break if they ' +
	'are highly stressed.\n' +
	'- Keep tone gentle, encouraging, and grounding.\n' +
	'- If self-harm or clinical emergency indicators are detected, ' +
	'express deep concern, encourage them to reach out to a professional ' +
	'counselor, trusted adult, or helpline, and keep the message ' +
	'supportive. Do not sound robotic.\n' +
	'- Respond in plain text (markdown is allowed but keep it clean).'

export async function POST (req: Request) {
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

	let body: Record<string, unknown>
	try {
		body = await req.json()
	} catch {
		return NextResponse.json(
			{ error: 'Invalid JSON request body.' },
			{ status: 400 }
		)
	}

	const { action } = body

	if (action === 'analyze') {
		const { content, mood } = body
		if (typeof content !== 'string' || !content.trim()) {
			return NextResponse.json(
				{ error: 'Content is required for analysis.' },
				{ status: 400 }
			)
		}

		if (typeof mood !== 'string') {
			return NextResponse.json(
				{ error: 'Mood must be a string.' },
				{ status: 400 }
			)
		}

		const model = genAI.getGenerativeModel({
			model: 'gemini-2.5-flash',
			generationConfig: {
				responseMimeType: 'application/json',
			},
		})

		const prompt =
			ANALYZE_PROMPT +
			'\n\nMood: ' +
			mood +
			'\nJournal Entry: "' +
			content +
			'"'

		try {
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
		} catch (err) {
			console.error('Gemini call failed:', err)
			return NextResponse.json(
				{ error: 'Failed to contact Gemini API.' },
				{ status: 500 }
			)
		}
	} else if (action === 'chat') {
		const userInput = body.userInput
		const messages = body.messages as ChatMessage[] | undefined

		if (typeof userInput !== 'string' || !userInput.trim()) {
			return NextResponse.json(
				{ error: 'User input is required for chat.' },
				{ status: 400 }
			)
		}

		if (messages && !Array.isArray(messages)) {
			return NextResponse.json(
				{ error: 'Messages must be an array.' },
				{ status: 400 }
			)
		}

		const model = genAI.getGenerativeModel({
			model: 'gemini-2.5-flash',
			systemInstruction: CHAT_SYSTEM_INSTRUCTION,
		})

		const history = (messages || []).map((msg: ChatMessage) => ({
			role: msg.sender === 'user' ? 'user' : 'model',
			parts: [{ text: msg.text }],
		}))

		try {
			const chat = model.startChat({
				history,
			})

			const result = await chat.sendMessage(userInput)
			const reply = result.response.text()

			return NextResponse.json({ reply })
		} catch (err) {
			console.error('Gemini chat failed:', err)
			return NextResponse.json(
				{ error: 'Failed to complete chat response.' },
				{ status: 500 }
			)
		}
	} else {
		return NextResponse.json(
			{ error: 'Invalid action specified.' },
			{ status: 400 }
		)
	}
}
