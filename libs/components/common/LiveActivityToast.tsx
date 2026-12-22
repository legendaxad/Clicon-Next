import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useSubscription } from '@apollo/client';
import { Box, IconButton } from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { LIVE_ACTIVITY } from '../../../apollo/user/subscription';
import { LiveActivity } from '../../types/order/order';
import { T } from '../../types/common';
import { getImageUrl } from '../../utils';
import { useTranslation } from 'next-i18next';

const SHOW_TIME = 6000;

/** "Kevin G. from Seoul just bought ..." made from real orders over graphql-ws **/
const LiveActivityToast = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const [queue, setQueue] = useState<LiveActivity[]>([]);
	const [current, setCurrent] = useState<LiveActivity | null>(null);
	const hidden = router.pathname.startsWith('/checkout');

	useSubscription(LIVE_ACTIVITY, {
		onData: ({ data }: T) => {
			const activity: LiveActivity = data?.data?.liveActivity;
			if (activity) setQueue((list) => [...list.slice(-4), activity]);
		},
	});

	/** LIFECYCLES **/
	useEffect(() => {
		if (current || !queue.length) return;
		setCurrent(queue[0]);
		setQueue((list) => list.slice(1));
	}, [queue, current]);

	useEffect(() => {
		if (!current) return;
		const timer = setTimeout(() => setCurrent(null), SHOW_TIME);
		return () => clearTimeout(timer);
	}, [current]);

	if (!current || hidden) return null;
	return (
		<Box
			key={`${current.productId}-${current.createdAt}`}
			className={'live-activity'}
			onClick={() => router.push(`/shop/detail?id=${current.productId}`)}
		>
			<img src={getImageUrl(current.productImage)} alt="" />
			<Box className={'texts'}>
				<span className={'who'}>
					<span className={'live-dot'} /> {current.buyerName} {t('from')} {current.buyerCity}
				</span>
				<p>
					{t('just bought')} {current.productTitle}
				</p>
				<span className={'when'}>{t('a few seconds ago')}</span>
			</Box>
			<IconButton
				className={'close'}
				size="small"
				aria-label={t('Close')}
				onClick={(e) => {
					e.stopPropagation();
					setCurrent(null);
				}}
			>
				<CloseRoundedIcon />
			</IconButton>
			<span className={'timer'} />
		</Box>
	);
};

export default LiveActivityToast;
