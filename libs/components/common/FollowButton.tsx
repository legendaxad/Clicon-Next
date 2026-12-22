import React from 'react';
import { Box, Button } from '@mui/material';
import PersonAddAlt1OutlinedIcon from '@mui/icons-material/PersonAddAlt1Outlined';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import useStoreFollow from '../../hooks/useStoreFollow';

interface FollowButtonProps {
	storeId: string;
	initialFollowers?: number;
	showCount?: boolean;
	size?: 'small' | 'medium';
	className?: string;
}

/** Follow / Following toggle for a store, with the live follower count **/
const FollowButton = ({
	storeId,
	initialFollowers = 0,
	showCount = true,
	size = 'medium',
	className = '',
}: FollowButtonProps) => {
	const { followers, followed, busy, isMine, toggleFollowHandler } = useStoreFollow(storeId, initialFollowers);

	return (
		<Box className={`follow-box ${size} ${className}`}>
			{showCount && (
				<span className={'follow-count'}>
					<strong key={followers}>{followers.toLocaleString('en-US')}</strong>{' '}
					{followers === 1 ? 'follower' : 'followers'}
				</span>
			)}
			{!isMine && (
				<Button
					className={`follow-btn ${followed ? 'followed' : ''}`}
					variant={followed ? 'outlined' : 'contained'}
					size={size}
					disabled={busy}
					onClick={toggleFollowHandler}
				>
					{followed ? <CheckRoundedIcon /> : <PersonAddAlt1OutlinedIcon />}
					<span className={'label-on'}>{followed ? 'Following' : 'Follow'}</span>
					{followed && <span className={'label-hover'}>Unfollow</span>}
				</Button>
			)}
		</Box>
	);
};

export default FollowButton;
