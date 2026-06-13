import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, Mock } from 'vitest'
import ChatCompanion from '../components/chat-companion'

describe('ChatCompanion Component', () => {
	const mockOnSendMessage = vi.fn()
	const mockOnReceiveMessage = vi.fn()

	beforeEach(() => {
		mockOnSendMessage.mockClear()
		mockOnReceiveMessage.mockClear()
		global.fetch = vi.fn()
	})

	it('renders empty chat state and suggestion buttons', () => {
		render(
			<ChatCompanion
				messages={[]}
				onSendMessage={mockOnSendMessage}
				onReceiveMessage={mockOnReceiveMessage}
			/>
		)

		expect(screen.getByText('Chat with Dhyana')).toBeInTheDocument()
		expect(
			screen.getByText(/Your Empathetic Digital Companion/i)
		).toBeInTheDocument()

		// Check quick action suggestions are rendered
		expect(
			screen.getByRole('button', {
				name: /How do I deal with pre-exam panic/i,
			})
		).toBeInTheDocument()
	})

	it('renders message history correctly', () => {
		const messages = [
			{
				id: '1',
				sender: 'user' as const,
				text: 'Hello Dhyana',
				timestamp: new Date().toISOString(),
			},
			{
				id: '2',
				sender: 'bot' as const,
				text: 'Hello student, how is study prep going?',
				timestamp: new Date().toISOString(),
			},
		]

		render(
			<ChatCompanion
				messages={messages}
				onSendMessage={mockOnSendMessage}
				onReceiveMessage={mockOnReceiveMessage}
			/>
		)

		expect(screen.getByText('Hello Dhyana')).toBeInTheDocument()
		expect(
			screen.getByText(/how is study prep going/i)
		).toBeInTheDocument()
	})

	it('sends message on form submit and calls api', async () => {
		const mockResponse = {
			reply: 'I hear you. Let us take a deep breath.',
		}
		;(global.fetch as unknown as Mock).mockResolvedValueOnce({
			ok: true,
			json: async () => mockResponse,
		})

		render(
			<ChatCompanion
				messages={[]}
				onSendMessage={mockOnSendMessage}
				onReceiveMessage={mockOnReceiveMessage}
			/>
		)

		const input = screen.getByPlaceholderText(/Share your study worries/i)
		fireEvent.change(input, { target: { value: 'Very stressed today' } })

		const sendBtn = screen.getByRole('button', { name: /send/i })
		fireEvent.click(sendBtn)

		expect(mockOnSendMessage).toHaveBeenCalledWith(
			expect.objectContaining({
				sender: 'user',
				text: 'Very stressed today',
			})
		)

		await waitFor(() => {
			expect(global.fetch).toHaveBeenCalled()
			expect(mockOnReceiveMessage).toHaveBeenCalledWith(
				expect.objectContaining({
					sender: 'bot',
					text: 'I hear you. Let us take a deep breath.',
				})
			)
		})
	})
})
