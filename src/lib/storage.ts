import {
	UserProfile,
	JournalEntry,
	MoodLog,
	ChatMessage,
} from '../types'

const isClient = () => typeof window !== 'undefined'

export const getUserProfile = (): UserProfile | null => {
	if (!isClient()) {
		return null
	}
	try {
		const data = localStorage.getItem('dhyana_profile')
		return data ? JSON.parse(data) : null
	} catch {
		return null
	}
}

export const saveUserProfile = (profile: UserProfile): void => {
	if (isClient()) {
		localStorage.setItem('dhyana_profile', JSON.stringify(profile))
	}
}

export const getJournalEntries = (): JournalEntry[] => {
	if (!isClient()) {
		return []
	}
	try {
		const data = localStorage.getItem('dhyana_journals')
		return data ? JSON.parse(data) : []
	} catch {
		return []
	}
}

export const saveJournalEntries = (entries: JournalEntry[]): void => {
	if (isClient()) {
		localStorage.setItem('dhyana_journals', JSON.stringify(entries))
	}
}

export const getMoodLogs = (): MoodLog[] => {
	if (!isClient()) {
		return []
	}
	try {
		const data = localStorage.getItem('dhyana_moods')
		return data ? JSON.parse(data) : []
	} catch {
		return []
	}
}

export const saveMoodLogs = (logs: MoodLog[]): void => {
	if (isClient()) {
		localStorage.setItem('dhyana_moods', JSON.stringify(logs))
	}
}

export const getChatMessages = (): ChatMessage[] => {
	if (!isClient()) {
		return []
	}
	try {
		const data = localStorage.getItem('dhyana_chats')
		return data ? JSON.parse(data) : []
	} catch {
		return []
	}
}

export const saveChatMessages = (messages: ChatMessage[]): void => {
	if (isClient()) {
		localStorage.setItem('dhyana_chats', JSON.stringify(messages))
	}
}

export const getTheme = (): 'light' | 'dark' | 'system' => {
	if (!isClient()) {
		return 'system'
	}
	const data = localStorage.getItem('dhyana_theme')
	return (data as 'light' | 'dark' | 'system') || 'system'
}

export const saveTheme = (theme: 'light' | 'dark' | 'system'): void => {
	if (isClient()) {
		localStorage.setItem('dhyana_theme', theme)
	}
}
