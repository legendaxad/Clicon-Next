import React, { useState } from 'react';
import { Box } from '@mui/material';
import { useTranslation } from 'next-i18next/pages';

export interface Segment {
	key: string;
	label: string;
	value: number;
	slot: number;
}

/** part of a whole: one bar split by 2px gaps, the legend carries the names and numbers **/
const SegmentBar = ({ segments, unit }: { segments: Segment[]; unit: string }) => {
	const { t } = useTranslation('common');
	const [hover, setHover] = useState<string>('');
	const total = segments.reduce((sum, ele) => sum + ele.value, 0);

	if (!total)
		return (
			<p className={'chart-empty'}>
				{t('No')} {unit} {t('in this period')}
			</p>
		);

	return (
		<Box className={'segment-chart'}>
			<Box className={'segment-bar'} role="img" aria-label={`${unit} by status`}>
				{segments
					.filter((ele) => ele.value > 0)
					.map((ele) => (
						<div
							key={ele.key}
							className={`segment ${hover && hover !== ele.key ? 'dim' : ''}`}
							style={{ flexGrow: ele.value, background: `var(--series-${ele.slot})` }}
							onMouseEnter={() => setHover(ele.key)}
							onMouseLeave={() => setHover('')}
						/>
					))}
			</Box>
			<ul className={'segment-legend'}>
				{segments.map((ele) => (
					<li
						key={ele.key}
						className={hover === ele.key ? 'active' : ''}
						onMouseEnter={() => setHover(ele.key)}
						onMouseLeave={() => setHover('')}
					>
						<i style={{ background: `var(--series-${ele.slot})` }} />
						<span>{t(ele.label)}</span>
						<b>{ele.value}</b>
						<em>{Math.round((ele.value / total) * 100)}%</em>
					</li>
				))}
			</ul>
		</Box>
	);
};

export default SegmentBar;
