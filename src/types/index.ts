export type MoodType =
	| 'joyful'
	| 'calm'
	| 'anxious'
	| 'tired'
	| 'stressed'
	| 'burnout'

export interface MoodLog {
	id: string
	timestamp: string
	mood: MoodType
	note: string
}

export interface AnalysisReport {
	stressLevel: number
	burnoutRisk: 'Low' | 'Moderate' | 'High'
	triggers: string[]
	insights: string
	recommendations: string[]
}

export interface JournalEntry {
	id: string
	timestamp: string
	content: string
	mood: MoodType
	analysis?: AnalysisReport
}

export interface ChatMessage {
	id: string
	sender: 'user' | 'bot'
	text: string
	timestamp: string
}

export interface UserProfile {
	name: string
	exam:
		| 'JEE'
		| 'NEET'
		| 'UPSC'
		| 'GATE'
		| 'CAT'
		| 'Board Exams'
		| 'Other'
	studyHoursPerDay: number
}

export const MOODS: { type: MoodType; emoji: string; label: string }[] = [
	{ type: 'joyful', emoji: '😊', label: 'Joyful' },
	{ type: 'calm', emoji: '😌', label: 'Calm' },
	{ type: 'anxious', emoji: '😰', label: 'Anxious' },
	{ type: 'tired', emoji: '🥱', label: 'Tired' },
	{ type: 'stressed', emoji: '🤯', label: 'Stressed' },
	{ type: 'burnout', emoji: '🚨', label: 'Burnout' },
]

export const generateId = () => Math.random().toString(36).substring(7)
