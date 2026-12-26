import React, { useEffect, useRef, useState } from 'react';

interface AnimatedTitleProps {
	text: string;
	tag?: 'h1' | 'h2' | 'h3';
	className?: string;
	/** letters flip in one by one (banner), words rise one by one (section titles) **/
	by?: 'word' | 'letter';
	/** the parent decides when to play, without it the title plays the first time it scrolls into view **/
	play?: boolean;
}

/** header text that comes in piece by piece. Screen readers get the whole text from aria-label **/
const AnimatedTitle = ({ text, tag: Tag = 'h2', className = '', by = 'word', play }: AnimatedTitleProps) => {
	const ref = useRef<HTMLHeadingElement>(null);
	const [seen, setSeen] = useState<boolean>(false);
	const controlled = play !== undefined;

	/** LIFECYCLES **/
	useEffect(() => {
		const element = ref.current;
		if (controlled || !element) return;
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
	}, [controlled]);

	let order = 0;
	const piece = (value: string, key: number) => (
		<span key={key} className={'piece'} style={{ '--order': order++ } as React.CSSProperties}>
			{value}
		</span>
	);

	return (
		<Tag
			ref={ref}
			className={`animated-title by-${by} ${(controlled ? play : seen) ? 'play' : ''} ${className}`}
			aria-label={text}
		>
			{text.split(' ').map((word, index) => (
				<React.Fragment key={index}>
					{index > 0 && ' '}
					<span className={'word'} aria-hidden>
						{by === 'letter' ? Array.from(word).map(piece) : piece(word, 0)}
					</span>
				</React.Fragment>
			))}
		</Tag>
	);
};

export default AnimatedTitle;
