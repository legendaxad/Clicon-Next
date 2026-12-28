import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { useMutation, useQuery, useSubscription } from '@apollo/client';
import { useTranslation } from 'next-i18next/pages';
import moment from 'moment';
import { Badge, Box, IconButton, Popover, Tooltip } from '@mui/material';
import NotificationsNoneRoundedIcon from '@mui/icons-material/NotificationsNoneRounded';
import { GET_MY_NOTIFICATIONS } from '../../../apollo/user/query';
import { READ_MY_NOTIFICATIONS } from '../../../apollo/user/mutation';
import { ORDER_STATUS_CHANGED } from '../../../apollo/user/subscription';
import { Notification, Notifications } from '../../types/notification/notification';
import { NotificationStatus, NotificationType } from '../../enums/notification.enum';
import { orderStatusLabels } from '../../order';
import AppImage from './AppImage';
import { useMoney } from './PriceTag';

/** what one notification says and where it leads; the account page uses the same **/
export const useNotificationText = () => {
	const { t } = useTranslation('common');
	const money = useMoney();
	return (ele: Notification): { title: string; link: string } => {
		if (ele.notificationType === NotificationType.PRICE_DROP)
			return {
				title: t('Price drop: now {{price}}', { price: money(ele.notificationPrice ?? 0) }),
				link: `/shop/detail?id=${ele.productId}`,
			};
		if (ele.notificationType === NotificationType.RESTOCK)
			return { title: t('Back in stock'), link: `/shop/detail?id=${ele.productId}` };
		return {
			title: t(ele.orderStatus ? orderStatusLabels[ele.orderStatus] : 'Order update'),
			link: `/mypage?category=order&orderId=${ele.orderId}`,
		};
	};
};

/** bell in the header: order steps, price drops and restocks **/
const NotificationMenu = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const getText = useNotificationText();
	const [anchor, setAnchor] = useState<null | HTMLElement>(null);

	/** APOLLO REQUESTS **/
	const { data, refetch } = useQuery(GET_MY_NOTIFICATIONS, {
		fetchPolicy: 'cache-and-network',
		variables: { input: { page: 1, limit: 6 } },
	});
	const [readMyNotifications] = useMutation(READ_MY_NOTIFICATIONS);
	const result: Notifications | undefined = data?.getMyNotifications;
	const waiting = result?.waitCounter?.[0]?.total ?? 0;
	useSubscription(ORDER_STATUS_CHANGED, { onData: () => refetch().then() });

	/** HANDLERS **/
	const openHandler = (e: React.MouseEvent<HTMLElement>) => setAnchor(e.currentTarget);

	const closeHandler = async () => {
		setAnchor(null);
		if (!waiting) return;
		await readMyNotifications();
		await refetch();
	};

	const goHandler = async (link: string) => {
		closeHandler().then();
		await router.push(link);
	};

	return (
		<>
			<Tooltip title={t('Notifications')}>
				<IconButton className={'icon'} aria-label={t('Notifications') as string} onClick={openHandler}>
					<Badge badgeContent={waiting || null} className={'count-badge'}>
						<NotificationsNoneRoundedIcon />
					</Badge>
				</IconButton>
			</Tooltip>
			<Popover
				open={!!anchor}
				anchorEl={anchor}
				onClose={closeHandler}
				anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
				transformOrigin={{ vertical: 'top', horizontal: 'right' }}
				slotProps={{ paper: { className: 'notification-menu' } }}
				disableScrollLock
			>
				<h4>{t('Notifications')}</h4>
				{!result?.list.length && (
					<p className={'empty'}>{t('Nothing new. Order updates and the prices you watch show up here.')}</p>
				)}
				{result?.list.map((ele) => {
					const { title, link } = getText(ele);
					return (
						<button
							key={ele._id}
							type="button"
							className={`note ${ele.notificationStatus === NotificationStatus.WAIT ? 'new' : ''}`}
							onClick={() => goHandler(link)}
						>
							<span className={'photo'}>
								<AppImage src={ele.notificationImage} alt={''} sizes={'48px'} />
							</span>
							<Box className={'text'}>
								<b>{title}</b>
								<span>{ele.notificationTitle}</span>
								<em>{moment(ele.createdAt).fromNow()}</em>
							</Box>
						</button>
					);
				})}
				<button type="button" className={'all'} onClick={() => goHandler('/mypage?category=alerts')}>
					{t('All notifications and alerts')}
				</button>
			</Popover>
		</>
	);
};

export default NotificationMenu;
