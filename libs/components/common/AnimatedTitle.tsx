import React, { useEffect, useRef, useState } from 'react';

interface AnimatedTitleProps {
	text: string;
	tag?: 'h1' | 'h2' | 'h3';
	className?: string;
}

/** section title, its words rise the first time it scrolls into view. Screen readers get the whole text **/
const AnimatedTitle = ({ text, tag: Tag = 'h2', className = '' }: AnimatedTitleProps) => {
	const ref = useRef<HTMLHeadingElement>(null);
	const [seen, setSeen] = useState<boolean>(false);

	/** LIFECYCLES **/
	useEffect(() => {
		const element = ref.current;
		if (!element) return;
		if (typeof IntersectionObserver === 'undefined') {
			setSeen(true);
			return;
		}
		const observer = new IntersectionObserver(
			(entries) => {
				if (!entries[0].isIntersecting) return;
				setSeen(true);
				observer.disconnect();
			},
			{ rootMargin: '0px 0px -60px 0px' },
		);
		observer.observe(element);
		return () => observer.disconnect();
	}, []);

	return (
		<Tag ref={ref} className={`animated-title ${seen ? 'play' : ''} ${className}`} aria-label={text}>
			{text.split(' ').map((word, index) => (
				<React.Fragment key={index}>
					{index > 0 && ' '}
					<span className={'word'} aria-hidden>
						<span className={'piece'} style={{ '--order': index } as React.CSSProperties}>
							{word}
						</span>
					</span>
				</React.Fragment>
			))}
		</Tag>
	);
};

export default AnimatedTitle;
