'use client'

import React, { useState, useRef, useEffect } from 'react'
import { Send, AlertCircle, Loader2, Sparkles } from 'lucide-react'
import { ChatMessage } from '../types'

interface ChatCompanionProps {
	messages: ChatMessage[]
	onSendMessage: (msg: ChatMessage) => void
	onReceiveMessage: (msg: ChatMessage) => void
}

const QUICK_ACTIONS = [
	'How do I deal with pre-exam panic?',
	'I got a low mock test score. How do I recover?',
	'Tips to avoid falling into a YouTube study spiral?',
	'How can I study without feeling constantly overwhelmed?',
]

const generateId = () => Math.random().toString(36).substring(7)

const parseItalics = (text: string): React.ReactNode[] => {
	const parts: React.ReactNode[] = []
	const italicSplit = text.split('*')
	italicSplit.forEach((part, italicIdx) => {
		const isItalic = italicIdx % 2 === 1
		if (isItalic) {
			parts.push(
				<em key={`i-${italicIdx}`} className='italic'>
					{part}
				</em>
			)
		} else {
			parts.push(part)
		}
	})
	return parts
}

const parseMarkdown = (text: string) => {
	const lines = text.split('\n')
	return lines.map((line, lineIdx) => {
		const parts: React.ReactNode[] = []
		const boldSplit = line.split('**')
		boldSplit.forEach((part, boldIdx) => {
			const isBold = boldIdx % 2 === 1
			if (isBold) {
				parts.push(
					<strong key={`b-${boldIdx}`} className='font-bold'>
						{parseItalics(part)}
					</strong>
				)
			} else {
				parts.push(...parseItalics(part))
			}
		})

		return (
			<React.Fragment key={lineIdx}>
				{lineIdx > 0 && <br />}
				{parts}
			</React.Fragment>
		)
	})
}

export default function ChatCompanion ({
	messages,
	onSendMessage,
	onReceiveMessage,
}: ChatCompanionProps) {
	const [userInput, setUserInput] = useState('')
	const [isLoading, setIsLoading] = useState(false)
	const [error, setError] = useState<string | null>(null)
	const chatEndRef = useRef<HTMLDivElement>(null)

	const handleScrollToBottom = () => {
		chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
	}

	useEffect(() => {
		handleScrollToBottom()
	}, [messages, isLoading])

	const handleSend = async (textToSend: string) => {
		if (!textToSend.trim() || isLoading) {
			return
		}

		setError(null)
		const userMsg: ChatMessage = {
			id: generateId(),
			sender: 'user',
			text: textToSend,
			timestamp: new Date().toISOString(),
		}

		onSendMessage(userMsg)
		setUserInput('')
		setIsLoading(true)

		try {
			const res = await fetch('/api/gemini', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					action: 'chat',
					messages: [...messages, userMsg],
					userInput: textToSend,
				}),
			})

			const data = await res.json()
			if (res.ok && data.reply) {
				const botMsg: ChatMessage = {
					id: generateId(),
					sender: 'bot',
					text: data.reply,
					timestamp: new Date().toISOString(),
				}
				onReceiveMessage(botMsg)
			} else {
				setError(data.error || 'Failed to get companion response.')
			}
		} catch {
			setError('A network error occurred. Please try again.')
		} finally {
			setIsLoading(false)
		}
	}

	return (
		<div
			className={
				'max-w-3xl mx-auto flex flex-col h-[calc(100vh-120px)] ' +
				'border border-border bg-surface rounded-lg overflow-hidden'
			}
		>
			{/* Chat Header */}
			<div
				className={
					'px-6 py-4 border-b border-border flex items-center ' +
					'justify-between bg-primary/5'
				}
			>
				<div className='flex items-center space-x-3'>
					<div
						className={
							'bg-primary text-primary-foreground p-1.5 ' +
							'rounded-full'
						}
					>
						<Sparkles className='h-4 w-4' aria-hidden='true' />
					</div>
					<div>
						<h2 className='text-sm font-bold tracking-tight'>
							Chat with Dhyana
						</h2>
						<span
							className={
								'text-[10px] text-muted-foreground block ' +
								'-mt-0.5'
							}
						>
							Your Empathetic Digital Companion • Always Available
						</span>
					</div>
				</div>
				<span
					className={
						'text-[10px] bg-primary/10 border border-primary/20 ' +
						'text-primary px-2 py-0.5 rounded font-semibold'
					}
				>
					Wellness Agent
				</span>
			</div>

			{/* Chat Area */}
			<div
				className={
					'flex-1 p-6 overflow-y-auto space-y-4 ' +
					'bg-background/50'
				}
				aria-label='Chat message history'
			>
				{messages.length === 0 ? (
					/* Initial Empty Message */
					<div className='text-center py-10 max-w-sm mx-auto space-y-3'>
						<p className='text-xs text-muted-foreground leading-relaxed'>
							{'Hey there! I am Dhyana, your study wellness ' +
								'companion. If you are feeling stressed, ' +
								'burned out, or need study motivation, I am ' +
								'here to listen. (Dislike organic chemistry? ' +
								"Me too. Let's talk.)"}
						</p>
						<p className='text-[10px] text-muted-foreground italic'>
							Try tapping one of the quick options below to start!
						</p>
					</div>
				) : (
					/* Messages List */
					messages.map((msg) => {
						const isUser = msg.sender === 'user'
						return (
							<div
								key={msg.id}
								className={`flex ${
									isUser ? 'justify-end' : 'justify-start'
								}`}
							>
								<div
									className={
										'max-w-[85%] px-4 py-3 rounded-lg text-xs ' +
										'leading-relaxed border ' +
										(isUser
											? 'bg-primary text-primary-foreground ' +
												'border-primary/30'
											: 'bg-surface text-foreground ' +
												'border-border')
									}
								>
									{parseMarkdown(msg.text)}
								</div>
							</div>
						)
					})
				)}

				{isLoading && (
					<div className='flex justify-start' aria-live='polite'>
						<div
							className={
								'bg-surface text-muted-foreground border ' +
								'border-border px-4 py-3 rounded-lg text-xs ' +
								'flex items-center space-x-2'
							}
						>
							<Loader2 className='h-3 w-3 animate-spin text-primary' />
							<span>Dhyana is consulting the AI sages...</span>
						</div>
					</div>
				)}

				{error && (
					<div className='flex justify-center'>
						<div
							className={
								'flex items-center space-x-2 text-red-500 ' +
								'bg-red-500/10 p-3 rounded-md text-xs ' +
								'border border-red-500/20'
							}
							role='alert'
						>
							<AlertCircle className='h-4 w-4 shrink-0' />
							<span>{error}</span>
						</div>
					</div>
				)}
				<div ref={chatEndRef} />
			</div>

			{/* Bottom Input Area */}
			<div className='p-4 border-t border-border bg-surface space-y-4'>
				{/* Quick Actions List */}
				<ul
					className='flex flex-wrap gap-2 list-none'
					aria-label='Quick chat options'
				>
					{QUICK_ACTIONS.map((action, idx) => (
						<li key={idx}>
							<button
								onClick={() => handleSend(action)}
								disabled={isLoading}
								className={
									'px-2.5 py-1.5 border border-border ' +
									'hover:border-primary text-[10px] font-medium ' +
									'rounded-md bg-background hover:bg-primary/5 ' +
									'transition-all text-left'
								}
							>
								{action}
							</button>
						</li>
					))}
				</ul>

				{/* Chat Form */}
				<form
					onSubmit={(e) => {
						e.preventDefault()
						handleSend(userInput)
					}}
					className='flex items-center space-x-2'
				>
					<input
						type='text'
						value={userInput}
						onChange={(e) => setUserInput(e.target.value)}
						placeholder={
							'Share your study worries, mock test ' +
							'horror stories, or overthinking logs...'
						}
						disabled={isLoading}
						className={
							'flex-1 px-4 py-2.5 bg-background border ' +
							'border-border rounded-md text-xs ' +
							'focus:border-primary focus:ring-1 ' +
							'focus:ring-primary focus:outline-none'
						}
						aria-label='Chat message input'
					/>
					<button
						type='submit'
						disabled={isLoading || !userInput.trim()}
						className={
							'p-2.5 bg-primary text-primary-foreground ' +
							'hover:bg-primary-hover disabled:bg-muted ' +
							'disabled:text-muted-foreground rounded-md ' +
							'transition-colors'
						}
						aria-label='Send message'
					>
						<Send className='h-4 w-4' aria-hidden='true' />
					</button>
				</form>

				{/* Professional Medical Disclaimer */}
				<p
					className={
						'text-[9px] text-muted-foreground text-center ' +
						'leading-normal'
					}
				>
					Dhyana is designed to support well-being during exam prep.
					It is not a clinical diagnostic tool. If you are facing
					severe mental distress, please consult a qualified
					counselor.
				</p>
			</div>
		</div>
	)
}
