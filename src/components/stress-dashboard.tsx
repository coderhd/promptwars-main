'use client'

import React from 'react'
import {
	Activity,
	AlertTriangle,
	Sparkles,
	TrendingUp,
	Wind,
	Timer,
	AlertCircle,
} from 'lucide-react'
import { JournalEntry, MoodType, UserProfile } from '../types'

interface StressDashboardProps {
	entries: JournalEntry[]
	profile: UserProfile | null
	onNavigate: (tab: string) => void
}

export default function StressDashboard ({
	entries,
	profile,
	onNavigate,
}: StressDashboardProps) {
	// Filter entries with valid analysis reports
	const analyzedEntries = entries.filter((e) => e.analysis)

	const getLatestAnalysis = () => {
		if (analyzedEntries.length === 0) {
			return null
		}
		// Sort by date descending
		const sorted = [...analyzedEntries].sort(
			(a, b) =>
				new Date(b.timestamp).getTime() -
				new Date(a.timestamp).getTime()
		)
		return sorted[0].analysis
	}

	const getMoodIcon = (mood: MoodType) => {
		switch (mood) {
			case 'joyful':
				return '😊'
			case 'calm':
				return '😌'
			case 'anxious':
				return '😰'
			case 'tired':
				return '🥱'
			case 'stressed':
				return '🤯'
			case 'burnout':
				return '🚨'
			default:
				return '😶'
		}
	}

	const getMoodLabel = (mood: MoodType) => {
		switch (mood) {
			case 'joyful':
				return 'Joyful'
			case 'calm':
				return 'Calm'
			case 'anxious':
				return 'Anxious'
			case 'tired':
				return 'Tired'
			case 'stressed':
				return 'Stressed'
			case 'burnout':
				return 'Burned Out'
			default:
				return 'Neutral'
		}
	}

	const getBurnoutLabel = (risk?: 'Low' | 'Moderate' | 'High') => {
		if (risk === 'High') {
			return 'High (Touch Grass)'
		}
		if (risk === 'Moderate') {
			return 'Moderate (Take a Break)'
		}
		return 'Low (All Good)'
	}

	const latestAnalysis = getLatestAnalysis()
	const latestEntry =
		analyzedEntries.length > 0
			? [...analyzedEntries].sort(
					(a, b) =>
						new Date(b.timestamp).getTime() -
						new Date(a.timestamp).getTime()
				)[0]
			: null

	// Calculate average stress level
	const avgStress =
		analyzedEntries.length > 0
			? (
					analyzedEntries.reduce(
						(acc, curr) => acc + (curr.analysis?.stressLevel || 0),
						0
					) / analyzedEntries.length
				).toFixed(1)
			: 'N/A'

	// Collect unique triggers
	const allTriggers = Array.from(
		new Set(
			analyzedEntries.flatMap((e) => e.analysis?.triggers || [])
		)
	).slice(0, 6)

	// SVG Line Chart calculations for the last 7 entries
	const chartEntries = [...analyzedEntries]
		.sort(
			(a, b) =>
				new Date(a.timestamp).getTime() -
				new Date(b.timestamp).getTime()
		)
		.slice(-7)

	const chartWidth = 500
	const chartHeight = 150
	const padding = 25

	const getPoints = () => {
		if (chartEntries.length < 2) {
			return ''
		}
		return chartEntries
			.map((entry, index) => {
				const x =
					padding +
					(index * (chartWidth - padding * 2)) /
						(chartEntries.length - 1)
				const stress = entry.analysis?.stressLevel || 0
				const y =
					chartHeight -
					padding -
					(stress * (chartHeight - padding * 2)) / 10
				return `${x},${y}`
			})
			.join(' ')
	}

	return (
		<div className='space-y-8'>
			{/* Top Welcome Title */}
			<div>
				<h1 className='text-2xl sm:text-3xl font-bold tracking-tight mb-2'>
					Exam Prep Dashboard
				</h1>
				<p className='text-sm text-muted-foreground'>
					Track your study stress, mood swings, and build
					mindfulness habits.
				</p>
			</div>

			{/* Fatigue alert block */}
			{profile && profile.studyHoursPerDay >= 10 && (
				<div
					className={
						'bg-amber-500/10 border border-amber-500/20 ' +
						'rounded-lg p-5 flex items-start space-x-3.5'
					}
					role='alert'
				>
					<AlertTriangle
						className='h-5 w-5 text-amber-500 shrink-0 mt-0.5'
						aria-hidden='true'
					/>
					<div>
						<h3
							className={
								'text-xs font-bold text-amber-500 ' +
								'uppercase tracking-wider'
							}
						>
							Fatigue Accumulation Alert
						</h3>
						<p className='text-xs text-muted-foreground mt-1 leading-relaxed'>
							You have set your daily study target to{' '}
							<strong>{profile.studyHoursPerDay} hours</strong>.
							Studying for this long consistently increases the
							risk of burnout. Make sure to schedule regular
							breaks.
						</p>
					</div>
				</div>
			)}

			{analyzedEntries.length === 0 ? (
				/* Empty State */
				<div
					className={
						'border border-dashed border-border rounded-lg ' +
						'p-10 text-center max-w-xl mx-auto my-8'
					}
				>
					<AlertCircle
						className='h-10 w-10 mx-auto text-muted-foreground mb-4'
						aria-hidden='true'
					/>
					<h2 className='text-lg font-semibold mb-2'>
						No Drama Logged Yet
					</h2>
					<p className='text-sm text-muted-foreground mb-6'>
						{'Write your first journal entry so Dhyana can ' +
							'analyze your stress and tell you why staring ' +
							"at formulas for 4 hours isn't working."}
					</p>
					<button
						onClick={() => onNavigate('journal')}
						className={
							'px-4 py-2 bg-primary text-primary-foreground ' +
							'hover:bg-primary-hover rounded-md text-xs ' +
							'font-semibold transition-colors'
						}
					>
						Vent Here (Write Journal)
					</button>
				</div>
			) : (
				/* Dashboard Grid */
				<div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
					{/* Left stats cards - 2 cols on lg */}
					<div className='lg:col-span-2 space-y-6'>
						{/* Overview Summary Row */}
						<div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
							{/* Avg Stress Level Card */}
							<div className='bg-surface border border-border rounded-lg p-5'>
								<div className='flex justify-between items-start mb-3'>
									<span
										className={
											'text-xs font-semibold uppercase ' +
											'tracking-wider text-muted-foreground ' +
											'whitespace-nowrap'
										}
									>
										Avg Panic Level
									</span>
									<Activity
										className='h-4 w-4 text-primary'
										aria-hidden='true'
									/>
								</div>
								<div className='flex items-baseline space-x-2'>
									<span className='text-3xl font-bold'>
										{avgStress}
									</span>
									<span className='text-xs text-muted-foreground'>
										/ 10
									</span>
								</div>
								<span
									className={
										'text-[10px] text-muted-foreground ' +
										'block mt-2 whitespace-nowrap'
									}
								>
									Based on {analyzedEntries.length} logged breakdowns
								</span>
							</div>

							{/* Burnout Risk Card */}
							<div className='bg-surface border border-border rounded-lg p-5'>
								<div className='flex justify-between items-start mb-3'>
									<span
										className={
											'text-xs font-semibold uppercase ' +
											'tracking-wider text-muted-foreground ' +
											'whitespace-nowrap'
										}
									>
										Burnout Risk
									</span>
									<AlertTriangle
										className='h-4 w-4 text-primary'
										aria-hidden='true'
									/>
								</div>
								<div className='flex items-baseline space-x-2'>
									<span
										className={
											'text-sm font-bold px-2 py-0.5 ' +
											'rounded-md whitespace-nowrap ' +
											(latestAnalysis?.burnoutRisk === 'High'
												? 'bg-red-500/10 text-red-500'
												: latestAnalysis?.burnoutRisk === 'Moderate'
													? 'bg-amber-500/10 text-amber-500'
													: 'bg-green-500/10 text-green-500')
										}
									>
										{getBurnoutLabel(latestAnalysis?.burnoutRisk)}
									</span>
								</div>
								<span
									className={
										'text-[10px] text-muted-foreground ' +
										'block mt-3 whitespace-nowrap'
									}
								>
									Fatigue status indicator
								</span>
							</div>

							{/* Current Mood Card */}
							<div className='bg-surface border border-border rounded-lg p-5'>
								<div className='flex justify-between items-start mb-3'>
									<span
										className={
											'text-xs font-semibold uppercase ' +
											'tracking-wider text-muted-foreground ' +
											'whitespace-nowrap'
										}
									>
										Current State
									</span>
									<span className='text-lg' aria-hidden='true'>
										{latestEntry
											? getMoodIcon(latestEntry.mood)
											: '😶'}
									</span>
								</div>
								<div className='flex items-baseline space-x-2'>
									<span className='text-xl font-bold'>
										{latestEntry
											? getMoodLabel(latestEntry.mood)
											: 'N/A'}
									</span>
								</div>
								<span
									className={
										'text-[10px] text-muted-foreground ' +
										'block mt-3 whitespace-nowrap'
									}
								>
									Last updated mood log
								</span>
							</div>
						</div>

						{/* Stress Trend Line Chart */}
						<div className='bg-surface border border-border rounded-lg p-5'>
							<h3
								className={
									'text-sm font-semibold uppercase ' +
									'tracking-wider text-muted-foreground mb-4 ' +
									'flex items-center space-x-2'
								}
							>
								<TrendingUp className='h-4 w-4 text-primary' />
								<span>Panic Level Trend (Last 7 Entries)</span>
							</h3>

							{chartEntries.length < 2 ? (
								<p className='text-xs text-muted-foreground py-10 text-center'>
									Need at least 2 entries to render stress graph.
								</p>
							) : (
								<div className='w-full overflow-x-auto'>
									<svg
										viewBox={`0 0 ${chartWidth} ${chartHeight}`}
										className='w-full h-auto text-foreground'
										role='img'
										aria-label={
											'Line chart showing stress levels ' +
											'over the last 7 entries'
										}
									>
										{/* Grid Lines */}
										{[0, 2.5, 5, 7.5, 10].map((level) => {
											const y =
												chartHeight -
												padding -
												(level * (chartHeight - padding * 2)) / 10
											return (
												<g
													key={level}
													className='opacity-10 dark:opacity-20'
												>
													<line
														x1={padding}
														y1={y}
														x2={chartWidth - padding}
														y2={y}
														stroke='currentColor'
														strokeWidth='1'
													/>
													<text
														x={padding - 5}
														y={y + 3}
														className={
															'text-[8px] fill-current ' +
															'font-semibold text-right'
														}
														textAnchor='end'
													>
														{level}
													</text>
												</g>
											)
										})}

										{/* Chart Line */}
										<polyline
											fill='none'
											stroke='var(--primary)'
											strokeWidth='2.5'
											points={getPoints()}
										/>

										{/* Data points */}
										{chartEntries.map((entry, index) => {
											const x =
												padding +
												(index * (chartWidth - padding * 2)) /
													(chartEntries.length - 1)
											const stress = entry.analysis?.stressLevel || 0
											const y =
												chartHeight -
												padding -
												(stress * (chartHeight - padding * 2)) / 10

											const isEven = index % 2 === 0
											return (
												<g key={entry.id}>
													{isEven ? (
														<rect
															x={x - 4}
															y={y - 4}
															width={8}
															height={8}
															className={
																'fill-background stroke-primary ' +
																'stroke-[2]'
															}
														/>
													) : (
														<circle
															cx={x}
															cy={y}
															r={4.5}
															className={
																'fill-primary stroke-background ' +
																'stroke-[1.5]'
															}
														/>
													)}
													<text
														x={x}
														y={y - 8}
														className={
															'text-[8px] fill-current ' +
															'font-bold'
														}
														textAnchor='middle'
													>
														{stress}
													</text>
												</g>
											)
										})}
									</svg>
									<div
										className={
											'flex justify-between px-6 ' +
											'text-[10px] text-muted-foreground mt-2'
										}
									>
										<span>Old Panic</span>
										<span>Latest Panic</span>
									</div>
								</div>
							)}
						</div>
					</div>

					{/* Right sidebar insights/triggers - 1 col on lg */}
					<div className='space-y-6'>
						{/* Triggers Card */}
						<div className='bg-surface border border-border rounded-lg p-5'>
							<h3
								className={
									'text-sm font-semibold uppercase ' +
									'tracking-wider text-muted-foreground mb-4'
								}
							>
								Identified Stress Triggers
							</h3>
							{allTriggers.length === 0 ? (
								<p className='text-xs text-muted-foreground'>
									No stressors detected. Keep writing.
								</p>
							) : (
								<div className='flex flex-wrap gap-2' role='list'>
									{allTriggers.map((trigger, idx) => (
										<span
											key={idx}
											role='listitem'
											className={
												'px-2.5 py-1 bg-primary/10 border ' +
												'border-primary/20 text-primary text-xs ' +
												'font-semibold rounded-md ' +
												'whitespace-nowrap'
											}
										>
											{trigger}
										</span>
									))}
								</div>
							)}
						</div>

						{/* Latest Insight Card */}
						{latestAnalysis && (
							<div
								className={
									'bg-surface border border-border rounded-lg ' +
									'p-5 space-y-4'
								}
							>
								<h3
									className={
										'text-sm font-semibold uppercase ' +
										'tracking-wider text-muted-foreground ' +
										'flex items-center space-x-2'
									}
								>
									<Sparkles className='h-4 w-4 text-primary' />
									<span>{"Dhyana's Reality Check"}</span>
								</h3>
								<p className='text-xs leading-relaxed text-muted-foreground italic'>
									{'“' + latestAnalysis.insights + '”'}
								</p>
								<div className='pt-2 border-t border-border space-y-2'>
									<span
										className={
											'text-[10px] font-bold uppercase ' +
											'tracking-wider block text-muted-foreground'
										}
									>
										{"Today's Coping Tips:"}
									</span>
									<ul
										className={
											'text-xs space-y-1.5 text-muted-foreground ' +
											'list-disc pl-4'
										}
										role='list'
									>
										{latestAnalysis.recommendations
											.slice(0, 2)
											.map((rec, idx) => (
												<li key={idx}>{rec}</li>
											))}
									</ul>
								</div>
							</div>
						)}

						{/* Calming quick reset */}
						<div
							className={
								'bg-primary/5 border border-primary/10 ' +
								'rounded-lg p-5 space-y-4'
							}
						>
							<h3
								className={
									'text-xs font-bold uppercase ' +
									'tracking-wider text-primary'
								}
							>
								{"Brain melting? Let's fix that."}
							</h3>
							<div className='grid grid-cols-2 gap-3'>
								<button
									onClick={() => onNavigate('breathing')}
									className={
										'flex flex-col items-center justify-center ' +
										'p-3 bg-surface border border-border ' +
										'rounded-md hover:border-primary ' +
										'transition-colors text-center'
									}
									aria-label='Go to breathing exercises'
								>
									<Wind className='h-5 w-5 text-primary mb-1' />
									<span
										className={
											'text-[10px] font-semibold ' +
											'whitespace-nowrap'
										}
									>
										Breathing Reset
									</span>
								</button>
								<button
									onClick={() => onNavigate('timer')}
									className={
										'flex flex-col items-center justify-center ' +
										'p-3 bg-surface border border-border ' +
										'rounded-md hover:border-primary ' +
										'transition-colors text-center'
									}
									aria-label='Go to focus pomodoro timer'
								>
									<Timer className='h-5 w-5 text-primary mb-1' />
									<span
										className={
											'text-[10px] font-semibold ' +
											'whitespace-nowrap'
										}
									>
										Study Timer
									</span>
								</button>
							</div>
						</div>
					</div>
				</div>
			)}
		</div>
	)
}
