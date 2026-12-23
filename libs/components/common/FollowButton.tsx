import React from 'react';
import { Box, Button } from '@mui/material';
import PersonAddAlt1OutlinedIcon from '@mui/icons-material/PersonAddAlt1Outlined';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import useStoreFollow from '../../hooks/useStoreFollow';
import { useTranslation } from 'next-i18next/pages';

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
	const { t } = useTranslation('common');
	const { followers, followed, busy, isMine, toggleFollowHandler } = useStoreFollow(storeId, initialFollowers);

	return (
		<Box className={`follow-box ${size} ${className}`}>
			{showCount && (
				<span className={'follow-count'}>
					<strong key={followers}>{followers.toLocaleString('en-US')}</strong>{' '}
					{followers === 1 ? t('follower') : t('followers')}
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
					<span className={'label-on'}>{followed ? t('Following') : t('Follow')}</span>
					{followed && <span className={'label-hover'}>{t('Unfollow')}</span>}
				</Button>
			)}
		</Box>
	);
};

export default FollowButton;
