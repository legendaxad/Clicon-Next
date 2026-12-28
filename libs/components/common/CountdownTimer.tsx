import React, { useEffect, useState } from 'react';
import { useTranslation } from 'next-i18next/pages';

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
	const { t } = useTranslation('common');
	const [left, setLeft] = useState(endsAt ? getLeft(endsAt) : null);

	/** LIFECYCLES **/
	useEffect(() => {
		if (!endsAt) return;
		setLeft(getLeft(endsAt));
		const timer = setInterval(() => setLeft(getLeft(endsAt)), 1000);
		return () => clearInterval(timer);
	}, [endsAt]);

	if (!left) return null;
	const parts = [
		{ value: String(left.days), unit: t('d') },
		{ value: pad(left.hours), unit: t('h') },
		{ value: pad(left.minutes), unit: t('m') },
		{ value: pad(left.seconds), unit: t('s') },
	];
	return (
		<span className={'countdown'}>
			{parts.map((part, index) => (
				<React.Fragment key={index}>
					{index > 0 && <span className={'sep'}> : </span>}
					{/* the key changes with the value, so each change replays the tick animation */}
					<span key={part.value} className={'tick'}>
						{part.value}
						{part.unit}
					</span>
				</React.Fragment>
			))}
		</span>
	);
};

export default CountdownTimer;
