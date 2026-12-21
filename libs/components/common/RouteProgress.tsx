import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';

/** thin orange bar on top of the page while the next page loads **/
const RouteProgress = () => {
	const router = useRouter();
	const [progress, setProgress] = useState<number>(0);
	const [active, setActive] = useState<boolean>(false);
	const timer = useRef<ReturnType<typeof setInterval> | null>(null);

	/** LIFECYCLES **/
	useEffect(() => {
		const start = (url: string) => {
			if (url.split('?')[0] === router.asPath.split('?')[0]) return; // filters on the same page don't need it
			if (timer.current) clearInterval(timer.current);
			setActive(true);
			setProgress(8);
			timer.current = setInterval(() => setProgress((value) => (value < 85 ? value + (90 - value) / 10 : value)), 150);
		};
		const done = () => {
			if (timer.current) clearInterval(timer.current);
			setProgress(100);
			setTimeout(() => {
				setActive(false);
				setProgress(0);
			}, 300);
		};

		router.events.on('routeChangeStart', start);
		router.events.on('routeChangeComplete', done);
		router.events.on('routeChangeError', done);
		return () => {
			router.events.off('routeChangeStart', start);
			router.events.off('routeChangeComplete', done);
			router.events.off('routeChangeError', done);
			if (timer.current) clearInterval(timer.current);
		};
	}, [router]);

	return (
		<div className={`route-progress ${active ? 'active' : ''}`}>
			<span style={{ width: `${progress}%` }} />
		</div>
	);
};

export default RouteProgress;
