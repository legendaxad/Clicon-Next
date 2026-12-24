import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useSubscription } from '@apollo/client';
import { Box, IconButton } from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { LIVE_ACTIVITY } from '../../../apollo/user/subscription';
import { LiveActivity } from '../../types/order/order';
import { T } from '../../types/common';
import AppImage from './AppImage';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { useTranslation } from 'next-i18next/pages';

const SHOW_TIME = 6000;
const REST_TIME = 60000;
const MAX_SHOWN = 3;
const OFF_KEY = 'liveActivityOff';
const QUIET_PAGES = ['/cart', '/checkout', '/account', '/mypage'];

/** "Kevin G. from Seoul just bought ..." made from real orders over graphql-ws.
 * Kept calm: one toast a minute, three per visit, none on phones or while paying, and "close" stops it for the visit **/
const LiveActivityToast = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const [queue, setQueue] = useState<LiveActivity[]>([]);
	const [current, setCurrent] = useState<LiveActivity | null>(null);
	const [shown, setShown] = useState<number>(0);
	const [restUntil, setRestUntil] = useState<number>(0);
	const [off, setOff] = useState<boolean>(false);
	const device = useDeviceDetect();
	const hidden = off || device === 'mobile' || QUIET_PAGES.some((page) => router.pathname.startsWith(page));

	useSubscription(LIVE_ACTIVITY, {
		onData: ({ data }: T) => {
			const activity: LiveActivity = data?.data?.liveActivity;
			// only the newest order waits, older ones are stale by the time the rest ends
			if (activity) setQueue([activity]);
		},
	});

	/** LIFECYCLES **/
	useEffect(() => {
		setOff(sessionStorage.getItem(OFF_KEY) === 'true');
	}, []);

	useEffect(() => {
		if (current || !queue.length || hidden || shown >= MAX_SHOWN) return;
		const wait = Math.max(restUntil - Date.now(), 0);
		const timer = setTimeout(() => {
			setCurrent(queue[0]);
			setQueue([]);
			setShown((count) => count + 1);
			setRestUntil(Date.now() + REST_TIME);
		}, wait);
		return () => clearTimeout(timer);
	}, [queue, current, hidden, shown, restUntil]);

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
			<AppImage src={current.productImage} alt="" sizes={'56px'} />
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
					setOff(true);
					sessionStorage.setItem(OFF_KEY, 'true');
				}}
			>
				<CloseRoundedIcon />
			</IconButton>
			<span className={'timer'} />
		</Box>
	);
};

export default LiveActivityToast;
