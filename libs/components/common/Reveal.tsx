import React, { useEffect, useRef, useState } from 'react';

interface RevealProps {
	children: React.ReactNode;
	className?: string;
	delay?: number;
}

/** fades a section up the first time it scrolls into view **/
const Reveal = ({ children, className = '', delay = 0 }: RevealProps) => {
	const ref = useRef<HTMLDivElement>(null);
	const [visible, setVisible] = useState<boolean>(false);

	/** LIFECYCLES **/
	useEffect(() => {
		const element = ref.current;
		if (!element || typeof IntersectionObserver === 'undefined') {
			setVisible(true);
			return;
		}
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0].isIntersecting) {
					setVisible(true);
					observer.disconnect();
				}
			},
			{ rootMargin: '0px 0px -80px 0px', threshold: 0.05 },
		);
		observer.observe(element);
		return () => observer.disconnect();
	}, []);

	return (
		<div
			ref={ref}
			className={`reveal ${visible ? 'visible' : ''} ${className}`}
			style={{ transitionDelay: `${delay}ms` }}
		>
			{children}
		</div>
	);
};

export default Reveal;
