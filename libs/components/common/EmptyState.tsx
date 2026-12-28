import React from 'react';
import { Box } from '@mui/material';

interface EmptyStateProps {
	icon?: React.ReactNode;
	title: string;
	text?: string;
	children?: React.ReactNode;
}

/** a page or list with nothing in it: what this is and what to do next **/
const EmptyState = ({ icon, title, text, children }: EmptyStateProps) => (
	<Box className={'empty-state'}>
		{icon}
		<h2>{title}</h2>
		{text && <p>{text}</p>}
		{children && <Box className={'row'}>{children}</Box>}
	</Box>
);

export default EmptyState;
