import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import StressDashboard from '../components/stress-dashboard'

describe('StressDashboard Component', () => {
	const mockNavigate = vi.fn()

	it('renders empty state if there are no entries', () => {
		render(
			<StressDashboard
				entries={[]}
				profile={null}
				onNavigate={mockNavigate}
			/>
		)

		expect(screen.getByText('No Drama Logged Yet')).toBeInTheDocument()
		expect(
			screen.getByRole('button', { name: /vent here/i })
		).toBeInTheDocument()
	})

	it('renders statistics and insights if entries exist', () => {
		const entries = [
			{
				id: '1',
				timestamp: new Date().toISOString(),
				content: 'Hard day of JEE study.',
				mood: 'stressed' as const,
				analysis: {
					stressLevel: 8,
					burnoutRisk: 'High' as const,
					triggers: ['Math', 'Sleep'],
					insights: 'You are studying too much without sleep.',
					recommendations: ['Sleep now', 'Go out'],
				},
			},
		]

		render(
			<StressDashboard
				entries={entries}
				profile={null}
				onNavigate={mockNavigate}
			/>
		)

		expect(screen.getByText('8.0')).toBeInTheDocument() // Avg Stress Level
		expect(screen.getByText('High (Touch Grass)')).toBeInTheDocument()
		expect(screen.getByText('Stressed')).toBeInTheDocument()
		expect(screen.getByText('Math')).toBeInTheDocument()
		expect(
			screen.getByText(/You are studying too much without sleep/i)
		).toBeInTheDocument()
	})

	it('renders fatigue warning alert if study hours >= 10', () => {
		const profile = {
			name: 'Amit',
			exam: 'JEE' as const,
			studyHoursPerDay: 12,
		}

		render(
			<StressDashboard
				entries={[]}
				profile={profile}
				onNavigate={mockNavigate}
			/>
		)

		expect(
			screen.getByText('Fatigue Accumulation Alert')
		).toBeInTheDocument()
		expect(screen.getByText(/12 hours/i)).toBeInTheDocument()
	})
})
