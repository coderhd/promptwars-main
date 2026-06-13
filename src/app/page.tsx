'use client'

import { useState, useEffect } from 'react'
import Layout from '../components/layout'
import StressDashboard from '../components/stress-dashboard'
import JournalEditor from '../components/journal-editor'
import ChatCompanion from '../components/chat-companion'
import BreathingWidget from '../components/breathing-widget'
import FocusTimer from '../components/focus-timer'
import type { UserProfile, JournalEntry, ChatMessage } from '../types'
import {
	getUserProfile,
	saveUserProfile,
	getJournalEntries,
	saveJournalEntries,
	getChatMessages,
	saveChatMessages,
} from '../lib/storage'

const generateId = () => Math.random().toString(36).substring(7)

export default function Home () {
	const [currentTab, setCurrentTab] = useState('dashboard')
	const [profile, setProfile] = useState<UserProfile | null>(null)
	const [entries, setEntries] = useState<JournalEntry[]>([])
	const [messages, setMessages] = useState<ChatMessage[]>([])
	const [isMounted, setIsMounted] = useState(false)

	useEffect(() => {
		setTimeout(() => {
			setProfile(getUserProfile())
			setEntries(getJournalEntries())
			setMessages(getChatMessages())
			setIsMounted(true)
		}, 0)

		if ('serviceWorker' in navigator) {
			if (process.env.NODE_ENV === 'production') {
				navigator.serviceWorker
					.register('/sw.js')
					.catch((err) => {
						console.error(
							'Service Worker registration failed:',
							err
						)
					})
			} else {
				navigator.serviceWorker
					.getRegistrations()
					.then((regs) => {
						for (const reg of regs) {
							reg.unregister()
						}
					})
					.catch((err) => {
						console.error(
							'Unregister failed:',
							err
						)
					})
			}
		}
	}, [])

	const handleProfileUpdate = (newProfile: UserProfile) => {
		setProfile(newProfile)
		saveUserProfile(newProfile)
	}

	const handleSaveEntry = (newEntry: JournalEntry) => {
		const updated = [newEntry, ...entries]
		setEntries(updated)
		saveJournalEntries(updated)

		// Contextual AI Companion Integration
		// If stress level is high, send auto-triggered companion warning
		if (newEntry.analysis && newEntry.analysis.stressLevel >= 7) {
			const promptTip =
				newEntry.analysis.recommendations[0] ||
				'Take a quick breath reset.'
			const textVal =
				'Dhyana Check-in: Hey, I noticed your stress level ' +
				`is hitting a spicy ${newEntry.analysis.stressLevel}/10. ` +
				'Please step away from the study materials, try our ' +
				'Breathing Reset, or vent to me here before you pull ' +
				`your hair out. Remember: ‘${promptTip}’`

			const companionTriggerMsg: ChatMessage = {
				id: generateId(),
				sender: 'bot',
				text: textVal,
				timestamp: new Date().toISOString(),
			}
			const updatedChats = [...messages, companionTriggerMsg]
			setMessages(updatedChats)
			saveChatMessages(updatedChats)
		}
	}

	const handleSendMessage = (msg: ChatMessage) => {
		setMessages((prev) => {
			const updated = [...prev, msg]
			saveChatMessages(updated)
			return updated
		})
	}

	const handleReceiveMessage = (msg: ChatMessage) => {
		setMessages((prev) => {
			const updated = [...prev, msg]
			saveChatMessages(updated)
			return updated
		})
	}

	if (!isMounted) {
		return (
			<div
				className={
					'min-h-screen flex items-center justify-center ' +
					'bg-background text-foreground'
				}
			>
				<div
					className={
						'text-xs font-semibold uppercase tracking-widest ' +
						'text-muted-foreground animate-pulse'
					}
				>
					Loading Dhyana...
				</div>
			</div>
		)
	}

	return (
		<Layout
			currentTab={currentTab}
			onTabChange={setCurrentTab}
			profile={profile}
			onProfileUpdate={handleProfileUpdate}
		>
			{currentTab === 'dashboard' && (
				<StressDashboard
					entries={entries}
					profile={profile}
					onNavigate={setCurrentTab}
				/>
			)}
			{currentTab === 'journal' && (
				<JournalEditor onSave={handleSaveEntry} />
			)}
			{currentTab === 'chat' && (
				<ChatCompanion
					messages={messages}
					onSendMessage={handleSendMessage}
					onReceiveMessage={handleReceiveMessage}
				/>
			)}
			{currentTab === 'breathing' && <BreathingWidget />}
			{currentTab === 'timer' && <FocusTimer />}
		</Layout>
	)
}
