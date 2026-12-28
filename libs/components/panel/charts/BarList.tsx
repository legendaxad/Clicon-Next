import React, { useState } from 'react';
import { Box } from '@mui/material';
import { useTranslation } from 'next-i18next/pages';

export interface BarItem {
	key: string;
	label: string;
	value: number;
	display: string;
	detail?: string;
	image?: string;
}

interface BarListProps {
	items: BarItem[];
	emptyText?: string;
}

/** horizontal bars from one baseline, value at the tip, details in the tooltip **/
const BarList = ({ items, emptyText = 'No data for this period' }: BarListProps) => {
	const { t } = useTranslation('common');
	const [hover, setHover] = useState<string>('');
	const max = Math.max(...items.map((ele) => ele.value), 0) || 1;

	if (!items.length) return <p className={'chart-empty'}>{t(emptyText)}</p>;

	return (
		<Box className={'bar-list'}>
			{items.map((item, index) => (
				<Box
					key={item.key}
					className={'bar-row'}
					onMouseEnter={() => setHover(item.key)}
					onMouseLeave={() => setHover('')}
				>
					<div className={'bar-label'}>
						{item.image && <img src={item.image} alt={''} />}
						<span title={t(item.label)}>{t(item.label)}</span>
					</div>
					<div className={'bar-track'}>
						<div
							className={'bar'}
							style={{ width: `${Math.max(2, (item.value / max) * 100)}%`, animationDelay: `${index * 60}ms` }}
						/>
						<b>{item.display}</b>
						{hover === item.key && item.detail && <div className={'chart-tooltip small'}>{item.detail}</div>}
					</div>
				</Box>
			))}
		</Box>
	);
};

export default BarList;
