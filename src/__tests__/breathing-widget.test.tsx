import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import BreathingWidget from '../components/breathing-widget'

describe('BreathingWidget Component', () => {
	it('renders title and instructions correctly', () => {
		render(<BreathingWidget />)
		expect(
			screen.getByText('Box Breathing Reset')
		).toBeInTheDocument()
		expect(
			screen.getByText(/exhale the mock test dread/i)
		).toBeInTheDocument()
	})

	it('toggles start and pause states on button click', () => {
		render(<BreathingWidget />)
		const toggleBtn = screen.getByRole('button', { name: /start/i })
		expect(toggleBtn).toBeInTheDocument()

		// Click to start
		fireEvent.click(toggleBtn)
		expect(screen.getByRole('button', { name: /pause/i })).toBeInTheDocument()

		// Click to pause
		fireEvent.click(screen.getByRole('button', { name: /pause/i }))
		expect(
			screen.getByRole('button', { name: /start/i })
		).toBeInTheDocument()
	})
})
