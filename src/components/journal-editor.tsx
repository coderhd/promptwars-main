'use client'

import React, { useState } from 'react'
import { Sparkles, AlertCircle, Check, Loader2 } from 'lucide-react'
import { MoodType, JournalEntry, AnalysisReport } from '../types'

interface JournalEditorProps {
	onSave: (entry: JournalEntry) => void
}

const MOODS: { type: MoodType; emoji: string; label: string }[] = [
	{ type: 'joyful', emoji: '😊', label: 'Joyful' },
	{ type: 'calm', emoji: '😌', label: 'Calm' },
	{ type: 'anxious', emoji: '😰', label: 'Anxious' },
	{ type: 'tired', emoji: '🥱', label: 'Tired' },
	{ type: 'stressed', emoji: '🤯', label: 'Stressed' },
	{ type: 'burnout', emoji: '🚨', label: 'Burnout' },
]

const WRITING_PROMPTS = [
	'How did today\'s mock test go, and on a scale of 1 to ' +
		'"crying in the corner", how bad was it?',
	'What was the most ridiculous physics or math formula you ' +
		'forgot today?',
	'How many cups of tea/coffee have you had, and are you vibrating yet?',
	'Did you study for 8 hours, or did you just stare at a page of ' +
		'formulas while thinking about life?',
]

const generateId = () => Math.random().toString(36).substring(7)

export default function JournalEditor ({ onSave }: JournalEditorProps) {
	const [selectedMood, setSelectedMood] = useState<MoodType>('calm')
	const [journalText, setJournalText] = useState('')
	const [isLoading, setIsLoading] = useState(false)
	const [error, setError] = useState<string | null>(null)
	const [latestAnalysis, setLatestAnalysis] =
		useState<AnalysisReport | null>(null)
	const [activePromptIdx, setActivePromptIdx] = useState(0)

	const handlePromptClick = () => {
		setActivePromptIdx((prev) => (prev + 1) % WRITING_PROMPTS.length)
	}

	const handleAnalyze = async (e: React.FormEvent) => {
		e.preventDefault()
		if (!journalText.trim()) {
			setError('Please write something in your journal before analyzing.')
			return
		}

		setIsLoading(true)
		setError(null)
		setLatestAnalysis(null)

		try {
			const res = await fetch('/api/gemini', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					action: 'analyze',
					content: journalText,
					mood: selectedMood,
				}),
			})

			const data = await res.json()
			if (res.ok && data.analysis) {
				setLatestAnalysis(data.analysis)
				const newEntry: JournalEntry = {
					id: generateId(),
					timestamp: new Date().toISOString(),
					content: journalText,
					mood: selectedMood,
					analysis: data.analysis,
				}
				onSave(newEntry)
			} else {
				setError(
					data.error || 'Failed to analyze your journal entry.'
				)
			}
		} catch {
			setError(
				'A network error occurred. Please check your connection.'
			)
		} finally {
			setIsLoading(false)
		}
	}

	return (
		<div className='max-w-3xl mx-auto space-y-8'>
			{/* Header */}
			<div>
				<h1 className='text-2xl sm:text-3xl font-bold tracking-tight mb-2'>
					Daily Journal & Mood Check-in
				</h1>
				<p className='text-sm text-muted-foreground'>
					Vent here. Tell Dhyana which textbook you want to throw out
					the window today.
				</p>
			</div>

			<form onSubmit={handleAnalyze} className='space-y-6'>
				{/* Mood Selector */}
				<div className='bg-surface border border-border rounded-lg p-5'>
					<h2
						className={
							'text-sm font-semibold uppercase tracking-wider ' +
							'text-muted-foreground mb-4'
						}
					>
						Select current mood:
					</h2>
					<div
						className={
							'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 ' +
							'gap-3'
						}
						role='radiogroup'
						aria-label='Select current mood'
					>
						{MOODS.map((mood) => {
							const isSelected = selectedMood === mood.type
							return (
								<button
									key={mood.type}
									type='button'
									role='radio'
									aria-checked={isSelected}
									onClick={() => setSelectedMood(mood.type)}
									className={
										'flex flex-col items-center justify-center ' +
										'p-3 rounded-lg border text-center ' +
										'transition-all whitespace-nowrap ' +
										(isSelected
											? 'border-primary bg-primary/5 ' +
												'text-primary ring-1 ring-primary'
											: 'border-border hover:border-foreground')
									}
								>
									<span
										className='text-2xl mb-1'
										aria-hidden='true'
									>
										{mood.emoji}
									</span>
									<span className='text-xs font-semibold'>
										{mood.label}
									</span>
								</button>
							)
						})}
					</div>
				</div>

				{/* Journal Textarea */}
				<div
					className={
						'bg-surface border border-border rounded-lg ' +
						'p-5 space-y-4'
					}
				>
					<div className='flex justify-between items-start'>
						<label
							htmlFor='journal-content'
							className={
								'text-sm font-semibold uppercase ' +
								'tracking-wider text-muted-foreground'
							}
						>
							Your Thoughts (Vent Room)
						</label>
						<button
							type='button'
							onClick={handlePromptClick}
							className={
								'text-xs text-primary hover:underline ' +
								'font-medium whitespace-nowrap'
							}
							aria-label='Show next writing prompt guidance'
						>
							Change Prompt
						</button>
					</div>

					{/* Inspiration prompt banner */}
					<div
						className={
							'bg-primary/5 border-l-2 border-primary ' +
							'p-3 text-xs text-muted-foreground'
						}
					>
						<strong>Inspiration:</strong>{' '}
						{WRITING_PROMPTS[activePromptIdx]}
					</div>

					<textarea
						id='journal-content'
						value={journalText}
						onChange={(e) => setJournalText(e.target.value)}
						placeholder={
							'Rant about mock tests, parental pressure, ' +
							"that one topper who claims they 'never study', " +
							'or general existential dread...'
						}
						rows={8}
						required
						maxLength={4000}
						className={
							'w-full p-4 bg-background border border-border ' +
							'rounded-md text-sm focus:border-primary ' +
							'focus:ring-1 focus:ring-primary focus:outline-none ' +
							'resize-y'
						}
						aria-describedby='char-limit-help'
					/>

					<div
						id='char-limit-help'
						className='flex justify-between text-xs text-muted-foreground'
					>
						<span>
							Be honest. Staring at a blank wall does not count.
						</span>
						<span>{journalText.length} / 4000 characters</span>
					</div>
				</div>

				{/* Error Alerts */}
				{error && (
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
				)}

				{/* Actions */}
				<div className='flex justify-end'>
					<button
						type='submit'
						disabled={isLoading || !journalText.trim()}
						className={
							'flex items-center justify-center space-x-2 ' +
							'px-6 py-2.5 bg-primary text-primary-foreground ' +
							'hover:bg-primary-hover disabled:bg-muted ' +
							'disabled:text-muted-foreground rounded-md text-sm ' +
							'font-semibold transition-colors'
						}
					>
						{isLoading ? (
							<>
								<Loader2 className='h-4 w-4 animate-spin' />
								<span>Consulting AI sages...</span>
							</>
						) : (
							<>
								<Sparkles className='h-4 w-4' />
								<span>{"Analyze & Save (Don't Panic)"}</span>
							</>
						)}
					</button>
				</div>
			</form>

			{/* Analysis Results Display */}
			{latestAnalysis && (
				<div
					className={
						'bg-surface border border-border rounded-lg p-6 ' +
						'space-y-6 animate-fade-in'
					}
				>
					<div
						className={
							'border-b border-border pb-4 flex justify-between ' +
							'items-center'
						}
					>
						<div>
							<h2 className='text-md font-bold tracking-tight'>
								{"Dhyana's Reality Check"}
							</h2>
							<span className='text-[10px] text-muted-foreground'>
								Generative AI Stress & Fatigue Diagnostics
							</span>
						</div>
						<div className='text-right'>
							<span
								className={
									'text-[10px] font-bold uppercase ' +
									'tracking-wider text-muted-foreground block'
								}
							>
								Burnout Risk
							</span>
							<span
								className={
									'inline-block text-xs font-bold px-2.5 ' +
									'py-1 rounded-md border ' +
									(latestAnalysis.burnoutRisk === 'High'
										? 'bg-red-500/10 text-red-500 border-red-500/20'
										: latestAnalysis.burnoutRisk === 'Moderate'
											? 'bg-amber-500/10 text-amber-500 border-amber-500/20'
											: 'bg-green-500/10 text-green-500 border-green-500/20')
								}
							>
								{latestAnalysis.burnoutRisk} Risk
							</span>
						</div>
					</div>

					{/* Metrics Grid */}
					<div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
						{/* Stress Level Gauge */}
						<div className='space-y-2'>
							<span
								className={
									'text-xs font-semibold uppercase ' +
									'tracking-wider text-muted-foreground block'
								}
							>
								Stress Index
							</span>
							<div className='flex items-center space-x-4'>
								<div
									className={
										'text-3xl font-extrabold text-primary ' +
										'tabular-nums'
									}
								>
									{latestAnalysis.stressLevel}
									<span className='text-xs text-muted-foreground font-normal'>
										/10
									</span>
								</div>
								<div className='flex-1'>
									<div
										className={
											'h-2 bg-background border border-border ' +
											'rounded-full overflow-hidden'
										}
									>
										<div
											className='h-full bg-primary transition-all duration-500'
											style={{
												width: `${latestAnalysis.stressLevel * 10}%`,
											}}
										/>
									</div>
								</div>
							</div>
						</div>

						{/* Identified Triggers */}
						<div className='space-y-2'>
							<span
								className={
									'text-xs font-semibold uppercase ' +
									'tracking-wider text-muted-foreground block'
								}
							>
								Stressors Detected
							</span>
							<div className='flex flex-wrap gap-2'>
								{latestAnalysis.triggers.length === 0 ? (
									<span className='text-xs text-muted-foreground italic'>
										None detected. Strange.
									</span>
								) : (
									latestAnalysis.triggers.map((trigger, idx) => (
										<span
											key={idx}
											className={
												'px-2.5 py-1 bg-primary/10 border ' +
												'border-primary/20 text-primary ' +
												'text-xs font-semibold rounded-md ' +
												'whitespace-nowrap'
											}
										>
											{trigger}
										</span>
									))
								)}
							</div>
						</div>
					</div>

					{/* AI Insights & Recommendations */}
					<div className='space-y-4 pt-4 border-t border-border'>
						<div className='space-y-1.5'>
							<span
								className={
									'text-xs font-semibold uppercase ' +
									'tracking-wider text-muted-foreground block'
								}
							>
								Companion Insight
							</span>
							<blockquote
								className={
									'text-xs leading-relaxed text-muted-foreground ' +
									'border-l-2 border-primary/30 pl-3.5 italic'
								}
							>
								{'"'}
								{latestAnalysis.insights}
								{'"'}
							</blockquote>
						</div>

						<div className='space-y-2 pt-2'>
							<span
								className={
									'text-xs font-bold uppercase ' +
									'tracking-wider text-muted-foreground block'
								}
							>
								Empathetic Action Plan
							</span>
							<ul
								className={
									'grid grid-cols-1 md:grid-cols-3 gap-4 ' +
									'text-xs text-muted-foreground pl-0 list-none'
								}
							>
								{latestAnalysis.recommendations.map((rec, idx) => (
									<li
										key={idx}
										className={
											'bg-background border border-border ' +
											'p-3.5 rounded-md flex items-start ' +
											'space-x-2'
										}
									>
										<Check className='h-4 w-4 text-primary shrink-0 mt-0.5' />
										<span className='leading-normal'>{rec}</span>
									</li>
								))}
							</ul>
						</div>
					</div>
				</div>
			)}
		</div>
	)
}
