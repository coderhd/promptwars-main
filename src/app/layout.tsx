import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
	title: 'Dhyana | Student Mental Wellness Tracker',
	description:
		'Generative AI-powered mental wellness companion and stress tracker ' +
		'for students preparing for high-stakes competitive exams.',
	manifest: '/manifest.json',
	appleWebApp: {
		title: 'Dhyana',
		statusBarStyle: 'default',
		capable: true,
	},
}

export const viewport = {
	width: 'device-width',
	initialScale: 1,
	themeColor: '#1b4332',
}

export default function RootLayout ({
	children,
}: Readonly<{
	children: React.ReactNode
}>) {
	return (
		<html
			lang='en'
			className='h-full antialiased'
			suppressHydrationWarning
		>
			<head>
				<meta name='color-scheme' content='light dark' />
				<script
					dangerouslySetInnerHTML={{
						__html: `
							(function() {
								try {
									const theme = localStorage.getItem('dhyana_theme') || 'system';
									const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
									const isDark = theme === 'dark' || (theme === 'system' && systemDark);
									if (isDark) {
										document.documentElement.classList.add('dark');
										document.documentElement.style.colorScheme = 'dark';
									} else {
										document.documentElement.classList.remove('dark');
										document.documentElement.style.colorScheme = 'light';
									}
								} catch (e) {}
							})()
						`,
					}}
				/>
			</head>
			<body
				className={
					'min-h-full flex flex-col bg-background text-foreground ' +
					'transition-colors duration-200 font-sans'
				}
			>
				<a href='#main-content' className='skip-link'>
					Skip to main content
				</a>
				{children}
			</body>
		</html>
	)
}
