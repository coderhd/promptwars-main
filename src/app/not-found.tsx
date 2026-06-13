import Link from 'next/link'

export default function NotFound () {
	return (
		<div
			className={
				'min-h-screen flex flex-col items-center justify-center ' +
				'p-6 text-center bg-background text-foreground'
			}
		>
			<div className='max-w-md space-y-6'>
				<span
					className={
						'text-xs font-semibold uppercase tracking-widest ' +
						'text-primary bg-primary/10 border border-primary/20 ' +
						'px-3 py-1 rounded-full'
					}
				>
					404 Error
				</span>
				<h1 className='text-2xl sm:text-3xl font-bold tracking-tight'>
					Syllabus Out of Bounds
				</h1>
				<p className='text-sm text-muted-foreground leading-relaxed'>
					{'The page you are looking for is not in the current ' +
						'syllabus. Please return to your study dashboard ' +
						'before your daily study hours lapse.'}
				</p>
				<div>
					<Link
						href='/'
						className={
							'inline-flex items-center justify-center ' +
							'px-5 py-2.5 bg-primary text-primary-foreground ' +
							'hover:bg-primary-hover rounded-md text-xs ' +
							'font-semibold transition-colors'
						}
					>
						Back to Dashboard
					</Link>
				</div>
			</div>
		</div>
	)
}
