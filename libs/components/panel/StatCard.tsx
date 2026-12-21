import React from 'react';
import { Box, Skeleton, Stack } from '@mui/material';
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded';
import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded';

interface StatCardProps {
	label: string;
	value?: number | string;
	icon: React.ReactNode;
	tone: 'blue' | 'orange' | 'green' | 'red';
	note?: string;
	loading?: boolean;
	delta?: number | null;
	deltaLabel?: string;
	onClick?: () => void;
}

/** stat tile: label, value, optional signed change against the previous period **/
const StatCard = ({ label, value, icon, tone, note, loading, delta, deltaLabel, onClick }: StatCardProps) => {
	const hasDelta = delta !== undefined && delta !== null;
	const up = (delta ?? 0) >= 0;

	return (
		<Stack className={`stat-card ${tone} ${onClick ? 'clickable' : ''}`} onClick={onClick}>
			<Box className={'stat-icon'}>{icon}</Box>
			<Box className={'stat-info'}>
				<span>{label}</span>
				{loading ? <Skeleton width={80} height={36} /> : <strong key={String(value)}>{value ?? 0}</strong>}
				{hasDelta && !loading && (
					<em className={`delta ${up ? 'up' : 'down'}`}>
						{up ? <ArrowUpwardRoundedIcon /> : <ArrowDownwardRoundedIcon />}
						{up ? '+' : ''}
						{delta}% <small>{deltaLabel}</small>
					</em>
				)}
				{note && !hasDelta && <em>{note}</em>}
			</Box>
		</Stack>
	);
};

export default StatCard;
