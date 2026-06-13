'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Play, Pause, RotateCcw, Coffee, Focus } from 'lucide-react'

type TimerMode = 'focus' | 'break'

export default function FocusTimer () {
	const [mode, setMode] = useState<TimerMode>('focus')
	const [isActive, setIsActive] = useState(false)
	const [secondsLeft, setSecondsLeft] = useState(25 * 60)
	const timerRef = useRef<NodeJS.Timeout | null>(null)

	const totalSeconds = mode === 'focus' ? 25 * 60 : 5 * 60

	useEffect(() => {
		setSecondsLeft(mode === 'focus' ? 25 * 60 : 5 * 60)
		setIsActive(false)
		if (timerRef.current) {
			clearInterval(timerRef.current)
		}
	}, [mode])

	useEffect(() => {
		if (isActive) {
			timerRef.current = setInterval(() => {
				setSecondsLeft((prev) => {
					if (prev <= 1) {
						// Alarm Sound and switch modes
						handlePlayBeep()
						setIsActive(false)
						setMode((prevMode) => (prevMode === 'focus' ? 'break' : 'focus'))
						return 0
					}
					return prev - 1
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

	const handlePlayBeep = () => {
		if (typeof window !== 'undefined') {
			try {
				const context = new (window.AudioContext ||
					(window as any).webkitAudioContext)()
				const osc = context.createOscillator()
				const gain = context.createGain()

				osc.type = 'sine'
				osc.frequency.setValueAtTime(440, context.currentTime) // A4 note
				gain.gain.setValueAtTime(0.1, context.currentTime)

				osc.connect(gain)
				gain.connect(context.destination)

				osc.start()
				osc.stop(context.currentTime + 0.5) // play for 0.5s
			} catch (e) {
				console.warn('AudioContext beep failed:', e)
			}
		}
	}

	const handleToggle = () => {
		setIsActive((prev) => !prev)
	}

	const handleReset = () => {
		setIsActive(false)
		setSecondsLeft(totalSeconds)
		if (timerRef.current) {
			clearInterval(timerRef.current)
		}
	}

	const formatTime = (totalSecs: number) => {
		const mins = Math.floor(totalSecs / 60)
		const secs = totalSecs % 60
		return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
	}

	const progressPercentage = ((totalSeconds - secondsLeft) / totalSeconds) * 100

	return (
		<div className='max-w-md mx-auto space-y-8 text-center'>
			{/* Header */}
			<div>
				<h1 className='text-3xl font-bold tracking-tight mb-2'>
					Focus Timer (The Pomodoro Trap)
				</h1>
				<p className='text-sm text-muted-foreground'>
					Work for 25 minutes, reward yourself with a 5-minute break that
					somehow turns into a 2-hour YouTube spiral.
				</p>
			</div>

			{/* Timer Widget Box */}
			<div className='bg-surface border border-border rounded-lg p-10 flex flex-col items-center justify-center space-y-8'>
				{/* Mode Selector */}
				<div
					className='flex p-1 bg-background border border-border rounded-md'
					role='tablist'
					aria-label='Select timer mode'
				>
					<button
						role='tab'
						aria-selected={mode === 'focus'}
						onClick={() => setMode('focus')}
						className={`flex items-center space-x-2 px-4 py-1.5 rounded-md text-xs font-semibold transition-all ${
							mode === 'focus'
								? 'bg-primary text-primary-foreground'
								: 'text-muted-foreground hover:text-foreground'
						}`}
					>
						<Focus className='h-3.5 w-3.5' aria-hidden='true' />
						<span>Focus Session (Concentrate)</span>
					</button>
					<button
						role='tab'
						aria-selected={mode === 'break'}
						onClick={() => setMode('break')}
						className={`flex items-center space-x-2 px-4 py-1.5 rounded-md text-xs font-semibold transition-all ${
							mode === 'break'
								? 'bg-primary text-primary-foreground'
								: 'text-muted-foreground hover:text-foreground'
						}`}
					>
						<Coffee className='h-3.5 w-3.5' aria-hidden='true' />
						<span>Short Break (Distract)</span>
					</button>
				</div>

				{/* Digital Readout */}
				<div className='space-y-2'>
					<div
						className='text-6xl font-extrabold tracking-tighter tabular-nums'
						role='timer'
						aria-live='off'
						aria-label={`${formatTime(secondsLeft)} remaining`}
					>
						{formatTime(secondsLeft)}
					</div>
					<div className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
						{mode === 'focus'
							? 'Concentrate! Your target exam is waiting.'
							: 'Step away from the books. No, seriously.'}
					</div>
				</div>

				{/* Progress Line */}
				<div
					className='w-full h-1.5 bg-background border border-border rounded-full overflow-hidden'
					role='progressbar'
					aria-valuenow={progressPercentage}
					aria-valuemin={0}
					aria-valuemax={100}
					aria-label={`Session progress: ${Math.round(progressPercentage)}%`}
				>
					<div
						className='h-full bg-primary rounded-full transition-all duration-300'
						style={{ width: `${progressPercentage}%` }}
					/>
				</div>

				{/* Controls */}
				<div className='flex items-center space-x-4'>
					<button
						onClick={handleToggle}
						className='flex items-center justify-center space-x-2 px-5 py-2 bg-primary text-primary-foreground hover:bg-primary-hover rounded-md text-xs font-semibold transition-colors'
						aria-label={isActive ? 'Pause timer' : 'Start focus timer'}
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
						className='p-2 border border-border hover:bg-background rounded-md transition-colors'
						aria-label='Reset focus timer'
					>
						<RotateCcw className='h-4 w-4 text-muted-foreground' />
					</button>
				</div>
			</div>
		</div>
	)
}
