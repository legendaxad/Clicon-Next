import React, { useEffect, useState } from 'react';

const pad = (value: number) => String(value).padStart(2, '0');

const getLeft = (endsAt: Date | string) => {
	const diff = Math.max(new Date(endsAt).getTime() - Date.now(), 0);
	return {
		days: Math.floor(diff / 86400000),
		hours: Math.floor((diff / 3600000) % 24),
		minutes: Math.floor((diff / 60000) % 60),
		seconds: Math.floor((diff / 1000) % 60),
	};
};

const CountdownTimer = ({ endsAt }: { endsAt?: Date | string }) => {
	const [left, setLeft] = useState(endsAt ? getLeft(endsAt) : null);

	/** LIFECYCLES **/
	useEffect(() => {
		if (!endsAt) return;
		setLeft(getLeft(endsAt));
		const timer = setInterval(() => setLeft(getLeft(endsAt)), 1000);
		return () => clearInterval(timer);
	}, [endsAt]);

	if (!left) return null;
	return (
		<span className={'countdown'}>
			{left.days}d : {pad(left.hours)}h : {pad(left.minutes)}m : {pad(left.seconds)}s
		</span>
	);
};

export default CountdownTimer;
