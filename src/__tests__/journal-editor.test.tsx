import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, Mock } from 'vitest'
import JournalEditor from '../components/journal-editor'

describe('JournalEditor Component', () => {
	const mockOnSave = vi.fn()

	beforeEach(() => {
		mockOnSave.mockClear()
		// Mock global fetch
		global.fetch = vi.fn()
	})

	it('renders mood selectors and text area', () => {
		render(<JournalEditor onSave={mockOnSave} />)
		expect(
			screen.getByText('Daily Journal & Mood Check-in')
		).toBeInTheDocument()
		expect(
			screen.getByRole('radio', { name: /Calm/i })
		).toBeInTheDocument()
		expect(screen.getByRole('textbox')).toBeInTheDocument()
	})

	it('allows typing and triggers analysis on submit', async () => {
		const mockResponse = {
			analysis: {
				stressLevel: 5,
				burnoutRisk: 'Moderate',
				triggers: ['Mock Exams'],
				insights: 'You are managing well but need a break.',
				recommendations: ['Take a walk', 'Sleep 8 hours', 'Relax'],
			},
		}

		;(global.fetch as unknown as Mock).mockResolvedValueOnce({
			ok: true,
			json: async () => mockResponse,
		})

		render(<JournalEditor onSave={mockOnSave} />)

		// Type in journal textarea
		const textarea = screen.getByRole('textbox')
		fireEvent.change(textarea, {
			target: {
				value:
					'Feeling slightly worried about JEE physics mock ' +
					'test today.',
			},
		})

		// Select Anxious mood
		const anxiousBtn = screen.getByRole('radio', { name: /Anxious/i })
		fireEvent.click(anxiousBtn)

		// Submit form
		const submitBtn = screen.getByRole('button', { name: /Panic/i })
		fireEvent.click(submitBtn)

		// Verify loader shows up
		expect(screen.getByText(/Consulting/i)).toBeInTheDocument()

		// Wait for mock fetch response and save callbacks
		await waitFor(() => {
			expect(global.fetch).toHaveBeenCalledWith(
				'/api/gemini',
				expect.any(Object)
			)
			expect(mockOnSave).toHaveBeenCalled()
		})

		// Verify analysis display elements render
		expect(
			screen.getByText("Dhyana's Reality Check")
		).toBeInTheDocument()
		expect(screen.getByText('Moderate Risk')).toBeInTheDocument()
		expect(
			screen.getByText(/You are managing well but need a break/i)
		).toBeInTheDocument()
	})
})
