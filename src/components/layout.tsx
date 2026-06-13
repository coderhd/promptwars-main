'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import {
	LayoutDashboard,
	BookOpen,
	MessageSquare,
	Wind,
	Timer,
	Sun,
	Moon,
	Laptop,
	User,
	Menu,
	X,
} from 'lucide-react'
import { UserProfile } from '../types'
import { getTheme, saveTheme } from '../lib/storage'

interface LayoutProps {
	currentTab: string
	onTabChange: (tab: string) => void
	profile: UserProfile | null
	onProfileUpdate: (profile: UserProfile) => void
	children: React.ReactNode
}

const getPersonalizedRole = (exam: UserProfile['exam']) => {
	switch (exam) {
		case 'JEE':
			return 'JEE Crusader'
		case 'NEET':
			return 'NEET Warrior'
		case 'UPSC':
			return 'UPSC Conqueror'
		case 'GATE':
			return 'GATE Scholar'
		case 'CAT':
			return 'CAT Mastermind'
		case 'Board Exams':
			return 'Board Candidate'
		default:
			return 'Wellness Champion'
	}
}

export default function Layout ({
	currentTab,
	onTabChange,
	profile,
	onProfileUpdate,
	children,
}: LayoutProps) {
	const [themeMode, setThemeMode] = useState<
		'light' | 'dark' | 'system'
	>(() => getTheme())
	const [isProfileModalOpen, setIsProfileModalOpen] = useState(false)
	const [isMenuOpen, setIsMenuOpen] = useState(false)
	const [formData, setFormData] = useState<UserProfile>({
		name: '',
		exam: 'JEE',
		studyHoursPerDay: 8,
	})
	const [prevProfile, setPrevProfile] = useState<
		UserProfile | null | undefined
	>(undefined)

	if (profile !== prevProfile) {
		setPrevProfile(profile)
		if (profile) {
			setFormData(profile)
		} else {
			setIsProfileModalOpen(true)
		}
	}

	const handleThemeToggle = () => {
		let nextTheme: 'light' | 'dark' | 'system' = 'system'
		const systemDark = window.matchMedia(
			'(prefers-color-scheme: dark)'
		).matches

		if (themeMode === 'system') {
			nextTheme = systemDark ? 'light' : 'dark'
		} else {
			nextTheme = 'system'
		}

		setThemeMode(nextTheme)
		saveTheme(nextTheme)

		const isDark =
			nextTheme === 'dark' ||
			(nextTheme === 'system' &&
				window.matchMedia('(prefers-color-scheme: dark)')
					.matches)

		if (isDark) {
			document.documentElement.classList.add('dark')
			document.documentElement.style.colorScheme = 'dark'
		} else {
			document.documentElement.classList.remove('dark')
			document.documentElement.style.colorScheme = 'light'
		}
	}

	const handleProfileSubmit = (e: React.FormEvent) => {
		e.preventDefault()
		if (!formData.name.trim()) {
			return
		}
		onProfileUpdate(formData)
		setIsProfileModalOpen(false)
	}

	const navItems = [
		{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
		{ id: 'journal', label: 'Daily Journal', icon: BookOpen },
		{ id: 'chat', label: 'Companion Chat', icon: MessageSquare },
		{ id: 'breathing', label: 'Breathing Reset', icon: Wind },
		{ id: 'timer', label: 'Study Timer', icon: Timer },
	]

	return (
		<div
			className={
				'min-h-screen flex flex-col md:flex-row bg-background ' +
				'text-foreground'
			}
		>
			{/* Navigation Sidebar */}
			<aside
				className={
					'w-full md:w-64 bg-surface border-b md:border-b-0 ' +
					'md:border-r border-border p-4 flex flex-col ' +
					'justify-between md:min-h-screen relative'
				}
				aria-label='Sidebar Navigation'
			>
				{/* Logo Header - Always visible */}
				<div
					className={
						'flex items-center justify-between md:mb-8 ' +
						'px-2 py-2 md:py-0'
					}
				>
					<div className='flex items-center space-x-3'>
						<Image
							src='/logo.png'
							alt='Dhyana logo showing stylized lotus flower'
							width={40}
							height={40}
							className='rounded-md border border-border'
							priority
						/>
						<div className='whitespace-nowrap'>
							<span className='font-bold text-lg tracking-wide block'>
								Dhyana
							</span>
							<span
								className={
									'text-[10px] text-muted-foreground ' +
									'block -mt-1'
								}
							>
								Exam Wellness Companion
							</span>
						</div>
					</div>

					{/* Hamburger Button (Mobile only) */}
					<button
						onClick={() => setIsMenuOpen((prev) => !prev)}
						className={
							'md:hidden p-2 rounded-md hover:bg-background ' +
							'text-foreground focus:outline-none'
						}
						aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
						aria-expanded={isMenuOpen}
					>
						{isMenuOpen ? (
							<X className='h-5 w-5' />
						) : (
							<Menu className='h-5 w-5' />
						)}
					</button>
				</div>

				{/* Collapsible Menu Overlay */}
				<div
					className={
						isMenuOpen
							? 'absolute top-full left-0 right-0 z-50 ' +
								'bg-surface border-b border-border p-4 ' +
								'shadow-lg flex flex-col justify-between ' +
								'md:relative md:top-0 md:p-0 md:border-0 ' +
								'md:shadow-none md:flex-1 md:flex md:flex-col ' +
								'md:justify-between'
							: 'hidden md:flex md:flex-col md:flex-1 ' +
								'md:justify-between'
					}
				>
					{/* Navigation List */}
					<nav aria-label='Main navigation' className='mt-4 md:mt-0'>
						<ul className='space-y-1' role='list'>
							{navItems.map((item) => {
								const Icon = item.icon
								const isActive = currentTab === item.id
								return (
									<li key={item.id}>
										<button
											onClick={() => {
												onTabChange(item.id)
												setIsMenuOpen(false)
											}}
											className={
												'w-full flex items-center space-x-3 ' +
												'px-3 py-2.5 rounded-md text-sm ' +
												'font-medium transition-colors ' +
												'whitespace-nowrap ' +
												(isActive
													? 'bg-primary text-primary-foreground'
													: 'text-muted-foreground hover:bg-background ' +
														'hover:text-foreground')
											}
											aria-current={isActive ? 'page' : undefined}
										>
											<Icon
												className='h-4 w-4 shrink-0'
												aria-hidden='true'
											/>
											<span>{item.label}</span>
										</button>
									</li>
								)
							})}
						</ul>
					</nav>

					{/* User and Theme Section */}
					<div
						className={
							'mt-6 md:mt-8 pt-4 border-t border-border ' +
							'space-y-3'
						}
					>
						{/* Profile Trigger */}
						{profile && (
							<button
								onClick={() => {
									setIsProfileModalOpen(true)
									setIsMenuOpen(false)
								}}
								className={
									'w-full flex items-center space-x-3 px-3 py-2 ' +
									'rounded-md text-sm hover:bg-background ' +
									'text-left transition-colors'
								}
								aria-label='Edit User Profile'
							>
								<div className='bg-primary/10 text-primary p-1.5 rounded-full'>
									<User className='h-4 w-4' aria-hidden='true' />
								</div>
								<div className='truncate'>
									<span className='font-medium block text-xs truncate'>
										{profile.name} ({getPersonalizedRole(profile.exam)})
									</span>
									<span className='text-[10px] text-muted-foreground block truncate'>
										Exam: {profile.exam}
									</span>
								</div>
							</button>
						)}

						{/* Theme Control Button */}
						<button
							onClick={handleThemeToggle}
							className={
								'w-full flex items-center justify-between px-3 py-2 ' +
								'rounded-md text-xs font-medium border border-border ' +
								'hover:bg-background transition-colors whitespace-nowrap'
							}
							aria-label={`Current theme: ${themeMode}. Click to toggle theme.`}
						>
							<span className='flex items-center space-x-2'>
								{themeMode === 'system' && (
									<>
										<Laptop className='h-3.5 w-3.5' aria-hidden='true' />
										<span>Theme: System</span>
									</>
								)}
								{themeMode === 'light' && (
									<>
										<Sun className='h-3.5 w-3.5' aria-hidden='true' />
										<span>Theme: Light</span>
									</>
								)}
								{themeMode === 'dark' && (
									<>
										<Moon className='h-3.5 w-3.5' aria-hidden='true' />
										<span>Theme: Dark</span>
									</>
								)}
							</span>
							<span
								className={
									'text-[10px] text-muted-foreground ' +
									'uppercase tracking-wider'
								}
							>
								Toggle
							</span>
						</button>
					</div>
				</div>
			</aside>

			{/* Main Workspace */}
			<main
				id='main-content'
				className='flex-1 p-6 md:p-10 focus:outline-none'
				tabIndex={-1}
			>
				{children}
			</main>

			{/* Profile Settings Modal */}
			{isProfileModalOpen && (
				<div
					className={
						'fixed inset-0 z-50 flex items-center ' +
						'justify-center bg-black/60 backdrop-blur-xs p-4'
					}
					role='dialog'
					aria-modal='true'
					aria-labelledby='profile-modal-title'
				>
					<div
						className={
							'bg-surface border border-border max-w-md ' +
							'w-full rounded-lg p-6 shadow-xl'
						}
					>
						<h2
							id='profile-modal-title'
							className='text-xl font-bold tracking-tight mb-2'
						>
							Exam Prep Survival Form
						</h2>
						<p className='text-sm text-muted-foreground mb-6'>
							Tell Dhyana about your exam preparation details. We promise not
							to leak it to your relatives.
						</p>

						<form onSubmit={handleProfileSubmit} className='space-y-4'>
							<div>
								<label
									htmlFor='student-name'
									className={
										'block text-xs font-semibold uppercase ' +
										'tracking-wider text-muted-foreground mb-1.5'
									}
								>
									Your Name
								</label>
								<input
									id='student-name'
									type='text'
									required
									value={formData.name}
									onChange={(e) =>
										setFormData({ ...formData, name: e.target.value })
									}
									placeholder='Enter your name'
									className={
										'w-full px-3 py-2 bg-background border ' +
										'border-border rounded-md text-sm ' +
										'focus:border-primary focus:ring-1 ' +
										'focus:ring-primary focus:outline-none'
									}
								/>
							</div>

							<div>
								<label
									htmlFor='target-exam'
									className={
										'block text-xs font-semibold uppercase ' +
										'tracking-wider text-muted-foreground mb-1.5'
									}
								>
									Target Exam
								</label>
								<select
									id='target-exam'
									value={formData.exam}
									onChange={(e) =>
										setFormData({
											...formData,
											exam: e.target.value as UserProfile['exam'],
										})
									}
									className={
										'w-full px-3 py-2 bg-background border ' +
										'border-border rounded-md text-sm ' +
										'focus:border-primary focus:ring-1 ' +
										'focus:ring-primary focus:outline-none'
									}
								>
									<option value='JEE'>JEE (Engineering)</option>
									<option value='NEET'>NEET (Medical)</option>
									<option value='UPSC'>UPSC (Civil Services)</option>
									<option value='GATE'>GATE (Technical)</option>
									<option value='CAT'>CAT (Business)</option>
									<option value='Board Exams'>Board Exams</option>
									<option value='Other'>Other Competitive Exam</option>
								</select>
							</div>

							<div>
								<label
									htmlFor='study-hours'
									className={
										'block text-xs font-semibold uppercase ' +
										'tracking-wider text-muted-foreground ' +
										'mb-1.5'
									}
								>
									{'Avg. Study Hours Per Day ' +
										'(Be honest, wall-staring doesn\'t count)'}
								</label>
								<input
									id='study-hours'
									type='number'
									min={1}
									max={24}
									required
									value={formData.studyHoursPerDay}
									onChange={(e) =>
										setFormData({
											...formData,
											studyHoursPerDay: parseInt(e.target.value) || 8,
										})
									}
									className={
										'w-full px-3 py-2 bg-background border ' +
										'border-border rounded-md text-sm ' +
										'focus:border-primary focus:ring-1 ' +
										'focus:ring-primary focus:outline-none'
									}
								/>
							</div>

							<div className='flex justify-end pt-2 space-x-3'>
								{profile && (
									<button
										type='button'
										onClick={() => setIsProfileModalOpen(false)}
										className={
											'px-4 py-2 border border-border ' +
											'rounded-md text-xs font-medium ' +
											'hover:bg-background'
										}
									>
										Cancel
									</button>
								)}
								<button
									type='submit'
									className={
										'px-4 py-2 bg-primary text-primary-foreground ' +
										'hover:bg-primary-hover rounded-md text-xs ' +
										'font-semibold transition-colors'
									}
								>
									Confirm Survival Details
								</button>
							</div>
						</form>
					</div>
				</div>
			)}
		</div>
	)
}
