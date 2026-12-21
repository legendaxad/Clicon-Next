import React from 'react';
import { Box, Skeleton, Stack } from '@mui/material';

interface StatCardProps {
	label: string;
	value?: number | string;
	icon: React.ReactNode;
	tone: 'blue' | 'orange' | 'green' | 'red';
	note?: string;
	loading?: boolean;
}

const StatCard = ({ label, value, icon, tone, note, loading }: StatCardProps) => {
	return (
		<Stack className={`stat-card ${tone}`}>
			<Box className={'stat-icon'}>{icon}</Box>
			<Box className={'stat-info'}>
				{loading ? <Skeleton width={60} height={36} /> : <strong>{value ?? 0}</strong>}
				<span>{label}</span>
				{note && <em>{note}</em>}
			</Box>
		</Stack>
	);
};

export default StatCard;
