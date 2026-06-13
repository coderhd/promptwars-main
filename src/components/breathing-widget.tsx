'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Play, Pause, RotateCcw } from 'lucide-react'

type BreathStage = 'inhale' | 'hold-in' | 'exhale' | 'hold-out'

const STAGE_DETAILS: Record<
	BreathStage,
	{ label: string; instruction: string; scale: number }
> = {
	inhale: {
		label: 'Inhale Sanity',
		instruction: 'Breathe in slowly through your nose...',
		scale: 1.6,
	},
	'hold-in': {
		label: 'Hold the Panic',
		instruction: 'Hold the air in your lungs...',
		scale: 1.6,
	},
	exhale: {
		label: 'Exhale the Dread',
		instruction: 'Release the breath slowly through your mouth...',
		scale: 1.0,
	},
	'hold-out': {
		label: 'Rest / Reset',
		instruction: 'Keep your lungs empty before the next round...',
		scale: 1.0,
	},
}

const BreathingLotus = () => (
	<svg
		viewBox='0 0 100 100'
		fill='none'
		stroke='currentColor'
		className='h-14 w-14 text-primary/70 animate-pulse'
		strokeWidth='1.5'
		strokeLinecap='round'
		strokeLinejoin='round'
	>
		<path d='M50 25 C45 40 45 60 50 75 C55 60 55 40 50 25 Z' />
		<path d='M50 75 C30 65 25 45 40 35 C45 40 48 50 50 75 Z' />
		<path d='M50 75 C70 65 75 45 60 35 C55 40 52 50 50 75 Z' />
		<path d='M50 75 C20 75 15 55 30 50 C38 52 44 60 50 75 Z' />
		<path d='M50 75 C80 75 85 55 70 50 C62 52 56 60 50 75 Z' />
	</svg>
)

export default function BreathingWidget () {
	const [isActive, setIsActive] = useState(false)
	const [stage, setStage] = useState<BreathStage>('hold-out')
	const [secondsLeft, setSecondsLeft] = useState(4)
	const [cyclesCompleted, setCyclesCompleted] = useState(0)

	const timerRef = useRef<NodeJS.Timeout | null>(null)
	const containerRef = useRef<HTMLDivElement>(null)

	const handleReset = () => {
		setIsActive(false)
		setStage('hold-out')
		setSecondsLeft(4)
		setCyclesCompleted(0)
		if (timerRef.current) {
			clearInterval(timerRef.current)
		}
	}

	const handleToggle = () => {
		setIsActive((prev) => !prev)
	}

	useEffect(() => {
		if (isActive) {
			timerRef.current = setInterval(() => {
				setSecondsLeft((prevSeconds) => {
					if (prevSeconds <= 1) {
						setStage((prevStage) => {
							switch (prevStage) {
								case 'hold-out':
									return 'inhale'
								case 'inhale':
									return 'hold-in'
								case 'hold-in':
									return 'exhale'
								case 'exhale':
									setCyclesCompleted((c) => c + 1)
									return 'hold-out'
								default:
									return 'hold-out'
							}
						})
						return 4
					}
					return prevSeconds - 1
				})
			}, 1000)
		} else {
			if (timerRef.current) {
				clearInterval(timerRef.current)
			}
		}

		return () => {
			if (timerRef.current) {
				clearInterval(timerRef.current)
			}
		}
	}, [isActive])

	const handleKeyDown = (e: React.KeyboardEvent) => {
		if (e.key === 'Enter') {
			e.preventDefault()
			handleToggle()
		}
	}

	const handleKeyUp = (e: React.KeyboardEvent) => {
		if (e.key === ' ') {
			e.preventDefault()
			handleToggle()
		}
	}

	const currentDetail = STAGE_DETAILS[stage]

	const getCircleStyle = () => {
		let currentScale = 1.0
		if (stage === 'inhale') {
			const progress = (4 - secondsLeft) / 4
			currentScale = 1.0 + progress * 0.6
		} else if (stage === 'hold-in') {
			currentScale = 1.6
		} else if (stage === 'exhale') {
			const progress = (4 - secondsLeft) / 4
			currentScale = 1.6 - progress * 0.6
		} else if (stage === 'hold-out') {
			currentScale = 1.0
		}

		return {
			transform: `scale(${currentScale})`,
			transition: 'transform 1s linear',
		}
	}

	return (
		<div className='max-w-md mx-auto space-y-8 text-center'>
			<div>
				<h1 className='text-3xl font-bold tracking-tight mb-2'>
					Box Breathing Reset
				</h1>
				<p className='text-sm text-muted-foreground'>
					Regulate your nervous system. Inhale sanity,
					exhale the mock test dread.
				</p>
			</div>

			<div
				ref={containerRef}
				tabIndex={0}
				onKeyDown={handleKeyDown}
				onKeyUp={handleKeyUp}
				className={
					'bg-surface border border-border rounded-lg p-10 ' +
					'flex flex-col items-center justify-center space-y-8 ' +
					'focus:outline-none focus:ring-1 focus:ring-primary'
				}
				aria-label={
					'Interactive breathing exercise widget. ' +
					'Press Space to play or pause.'
				}
			>
				<div
					className={
						'text-xs font-semibold uppercase tracking-wider ' +
						'text-muted-foreground'
					}
				>
					Cycles Completed: {cyclesCompleted}
				</div>

				<div
					className={
						'h-48 w-48 flex items-center justify-center ' +
						'relative'
					}
					aria-hidden='true'
				>
					{!isActive && (
						<>
							<div
								className={
									'absolute h-36 w-36 rounded-full ' +
									'border border-primary/20 animate-ping ' +
									'opacity-40 duration-2000'
								}
							/>
							<div
								className={
									'absolute h-40 w-40 rounded-full ' +
									'bg-primary/5 animate-pulse duration-3000'
								}
							/>
						</>
					)}

					<button
						onClick={handleToggle}
						style={getCircleStyle()}
						className={
							'relative h-28 w-28 rounded-full ' +
							'bg-primary/5 border-2 border-primary/45 ' +
							'flex flex-col items-center justify-center ' +
							'transition-all duration-700 ease-in-out ' +
							'hover:border-primary hover:bg-primary/10 ' +
							'cursor-pointer focus:outline-none focus:ring-4 ' +
							'focus:ring-primary/20 group'
						}
						aria-label={
							isActive ? 'Pause breathing' : 'Start breathing'
						}
					>
						{isActive ? (
							<span
								className={
									'text-3xl font-extrabold text-primary ' +
									'tabular-nums'
								}
							>
								{secondsLeft}
							</span>
						) : (
							<>
								<div
									className={
										'transition-all duration-300 ' +
										'group-hover:scale-90 group-hover:opacity-20 ' +
										'flex items-center justify-center'
									}
								>
									<BreathingLotus />
								</div>
								<div
									className={
										'absolute inset-0 flex items-center ' +
										'justify-center opacity-0 group-hover:opacity-100 ' +
										'transition-opacity duration-300'
									}
								>
									<Play
										className={
											'h-8 w-8 text-primary ' +
											'fill-primary/10'
										}
									/>
								</div>
							</>
						)}
					</button>
				</div>

				<div className='space-y-2' aria-live='polite'>
					<h2
						className={
							'text-lg font-bold uppercase ' +
							'tracking-widest text-primary'
						}
					>
						{isActive ? currentDetail.label : 'Ready'}
					</h2>
					<p
						className={
							'text-xs text-muted-foreground ' +
							'min-h-[32px] max-w-[280px] mx-auto ' +
							'leading-relaxed'
						}
					>
						{isActive
							? currentDetail.instruction
							: 'Press Start below or press Spacebar ' +
								'to begin box breathing.'}
					</p>
				</div>

				<div className='flex items-center space-x-4'>
					<button
						onClick={handleToggle}
						className={
							'flex items-center justify-center space-x-2 ' +
							'px-5 py-2 bg-primary text-primary-foreground ' +
							'hover:bg-primary-hover rounded-md text-xs ' +
							'font-semibold transition-colors'
						}
						aria-label={
							isActive ? 'Pause breathing' : 'Start breathing'
						}
					>
						{isActive ? (
							<>
								<Pause className='h-4 w-4' />
								<span>Pause</span>
							</>
						) : (
							<>
								<Play className='h-4 w-4' />
								<span>Start</span>
							</>
						)}
					</button>

					<button
						onClick={handleReset}
						className={
							'p-2 border border-border hover:bg-background ' +
							'rounded-md transition-colors'
						}
						aria-label='Reset breathing exercise'
					>
						<RotateCcw className='h-4 w-4 text-muted-foreground' />
					</button>
				</div>
			</div>
		</div>
	)
}
