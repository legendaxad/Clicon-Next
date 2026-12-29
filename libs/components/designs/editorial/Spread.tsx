import React, { useEffect, useRef, useState } from 'react';
import styles from '../../../../scss/designs/editorial.module.scss';

interface SpreadProps {
	id?: string;
	className: string;
	label?: string;
	/** the last page is not covered by another one **/
	last?: boolean;
	children: React.ReactNode;
}

/** one page of the magazine. It stays where it is once you have read it, and the next page slides over it **/
const Spread = ({ id, className, label, last = false, children }: SpreadProps) => {
	const ref = useRef<HTMLElement>(null);
	const [height, setHeight] = useState<number>(0);

	/** LIFECYCLES **/
	// a page that is higher than the window has to stop with its lower edge, so CSS needs its height
	useEffect(() => {
		const element = ref.current;
		if (!element || last || typeof ResizeObserver === 'undefined') return;
		const observer = new ResizeObserver((entries) => setHeight(Math.round(entries[0].borderBoxSize[0].blockSize)));
		observer.observe(element);
		return () => observer.disconnect();
	}, [last]);

	return (
		<section
			ref={ref}
			id={id}
			aria-label={label}
			className={`${styles.spread} ${className}`}
			style={height ? { position: 'sticky', top: `min(var(--bar-height), 100svh - ${height}px)` } : undefined}
		>
			{children}
		</section>
	);
};

export default Spread;
