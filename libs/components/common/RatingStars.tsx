import React from 'react';
import { Rating } from '@mui/material';

interface RatingStarsProps {
	value: number;
	count?: number;
	size?: 'small' | 'medium';
}

const RatingStars = ({ value, count, size = 'small' }: RatingStarsProps) => {
	return (
		<div className={'rating-stars'}>
			<Rating value={value} precision={0.5} readOnly size={size} />
			{count !== undefined && <span className={'count'}>({count.toLocaleString('en-US')})</span>}
		</div>
	);
};

export default RatingStars;
