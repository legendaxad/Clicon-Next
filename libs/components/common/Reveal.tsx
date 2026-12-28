import React, { useEffect, useRef, useState } from 'react';
import { isDeviceKnown } from '../../hooks/useDeviceDetect';

interface RevealProps {
	children: React.ReactNode;
	className?: string;
	delay?: number;
	/** height to keep free until the section comes near. The first page then starts without the parts nobody sees yet **/
	hold?: number;
}

/** fades a section up the first time it scrolls into view **/
const Reveal = ({ children, className = '', delay = 0, hold }: RevealProps) => {
	const ref = useRef<HTMLDivElement>(null);
	const [visible, setVisible] = useState<boolean>(false);
	// later pages show everything at once, so going back lands on the same spot
	const [near, setNear] = useState<boolean>(() => !hold || isDeviceKnown());

	/** LIFECYCLES **/
	useEffect(() => {
		const element = ref.current;
		if (near || !element) return;
		if (typeof IntersectionObserver === 'undefined') {
			setNear(true);
			return;
		}
		const observer = new IntersectionObserver((entries) => entries[0].isIntersecting && setNear(true), {
			rootMargin: '900px 0px',
		});
		observer.observe(element);
		return () => observer.disconnect();
	}, [near]);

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
			style={{ transitionDelay: `${delay}ms`, minHeight: near ? undefined : hold }}
		>
			{near && children}
		</div>
	);
};

export default Reveal;
