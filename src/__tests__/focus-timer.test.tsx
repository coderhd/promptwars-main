import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import FocusTimer from '../components/focus-timer'

describe('FocusTimer Component', () => {
	it('renders focus timer title and digital readout', () => {
		render(<FocusTimer />)
		expect(screen.getByText('Focus Timer')).toBeInTheDocument()
		expect(screen.getByRole('timer')).toBeInTheDocument()
		expect(screen.getByText('25:00')).toBeInTheDocument()
	})

	it('toggles modes between focus and break', () => {
		render(<FocusTimer />)

		// Click on Short Break tab
		const breakTab = screen.getByRole('tab', { name: /short break/i })
		fireEvent.click(breakTab)

		expect(screen.getByText('05:00')).toBeInTheDocument()
		expect(screen.getByText(/Step away from the books/i)).toBeInTheDocument()

		// Click on Focus tab
		const focusTab = screen.getByRole('tab', { name: /focus session/i })
		fireEvent.click(focusTab)

		expect(screen.getByText('25:00')).toBeInTheDocument()
	})

	it('toggles start and pause state', () => {
		render(<FocusTimer />)

		const startBtn = screen.getByRole('button', { name: /start/i })
		fireEvent.click(startBtn)

		// Button should switch to Pause
		expect(
			screen.getByRole('button', { name: /pause/i })
		).toBeInTheDocument()

		// Click Pause
		fireEvent.click(screen.getByRole('button', { name: /pause/i }))
		expect(
			screen.getByRole('button', { name: /start/i })
		).toBeInTheDocument()
	})

	it('resets timer when reset is clicked', () => {
		render(<FocusTimer />)

		const startBtn = screen.getByRole('button', { name: /start/i })
		fireEvent.click(startBtn)

		const resetBtn = screen.getByRole('button', { name: /reset/i })
		fireEvent.click(resetBtn)

		expect(
			screen.getByRole('button', { name: /start/i })
		).toBeInTheDocument()
		expect(screen.getByText('25:00')).toBeInTheDocument()
	})
})
