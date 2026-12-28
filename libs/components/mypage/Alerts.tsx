import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import moment from 'moment';
import { useMutation, useQuery } from '@apollo/client';
import { Box, IconButton, Pagination, Tooltip } from '@mui/material';
import NotificationsOffOutlinedIcon from '@mui/icons-material/NotificationsOffOutlined';
import { useTranslation } from 'next-i18next/pages';
import { GET_MY_ALERTS, GET_MY_NOTIFICATIONS } from '../../../apollo/user/query';
import { READ_MY_NOTIFICATIONS, REMOVE_ALERT } from '../../../apollo/user/mutation';
import { Alert, Notifications } from '../../types/notification/notification';
import { AlertType, NotificationStatus } from '../../enums/notification.enum';
import { getFinalPrice } from '../../shop';
import { getErrorMessage } from '../../auth';
import { sweetMixinErrorAlert } from '../../sweetAlert';
import AppImage from '../common/AppImage';
import { useNotificationText } from '../common/NotificationMenu';
import { useMoney } from '../common/PriceTag';

const LIMIT = 10;

/** what the store should tell this member about, and what it told them so far **/
const Alerts = () => {
	const { t } = useTranslation('common');
	const money = useMoney();
	const getText = useNotificationText();
	const [page, setPage] = useState<number>(1);

	/** APOLLO REQUESTS **/
	const { data: alertsData } = useQuery(GET_MY_ALERTS, { fetchPolicy: 'cache-and-network' });
	const { data, previousData } = useQuery(GET_MY_NOTIFICATIONS, {
		fetchPolicy: 'cache-and-network',
		variables: { input: { page, limit: LIMIT } },
	});
	const [removeAlert] = useMutation(REMOVE_ALERT, { refetchQueries: [GET_MY_ALERTS] });
	const [readMyNotifications] = useMutation(READ_MY_NOTIFICATIONS);
	const alerts: Alert[] = alertsData?.getMyAlerts ?? [];
	const notes: Notifications | undefined = (data ?? previousData)?.getMyNotifications;
	const total = notes?.metaCounter?.[0]?.total ?? 0;

	/** LIFECYCLES **/
	useEffect(() => {
		// they count as read once the page is left, so the new ones stand out while it is open
		return () => {
			readMyNotifications().catch(() => null);
		};
	}, [readMyNotifications]);

	/** HANDLERS **/
	const removeHandler = async (alert: Alert) => {
		try {
			await removeAlert({ variables: { input: alert._id } });
		} catch (err: any) {
			await sweetMixinErrorAlert(getErrorMessage(err));
		}
	};

	const alertText = (alert: Alert): string => {
		if (alert.alertType === AlertType.RESTOCK) return t('We tell you when it is back');
		return t('We tell you when it costs less than {{price}}', {
			price: money(alert.alertPrice ?? (alert.productData ? getFinalPrice(alert.productData) : 0)),
		});
	};

	return (
		<>
			<Box className={'account-head'}>
				<h1>{t('Notifications')}</h1>
			</Box>
			<Box className={'account-part'}>
				<h2>{t('Products you watch')}</h2>
				{alerts.length > 0 ? (
					<ul className={'plain-list'}>
						{alerts.map((alert) => (
							<li key={alert._id}>
								<Link href={`/shop/detail?id=${alert.productId}`} className={'photo'}>
									<AppImage src={alert.productData?.productImages?.[0]} alt={''} sizes={'64px'} />
								</Link>
								<Box className={'text'}>
									<b>{alert.productData?.productTitle}</b>
									<span>{alertText(alert)}</span>
								</Box>
								<Tooltip title={t('Stop watching')}>
									<IconButton aria-label={t('Stop watching') as string} onClick={() => removeHandler(alert)}>
										<NotificationsOffOutlinedIcon />
									</IconButton>
								</Tooltip>
							</li>
						))}
					</ul>
				) : (
					<p className={'box-empty'}>
						{t('Open a product and choose "Tell me when the price drops". We watch it for you.')}
					</p>
				)}
			</Box>
			<Box className={'account-part'}>
				<h2>{t('What happened')}</h2>
				{notes?.list.length ? (
					<ul className={'plain-list'}>
						{notes.list.map((ele) => {
							const { title, link } = getText(ele);
							return (
								<li key={ele._id} className={ele.notificationStatus === NotificationStatus.WAIT ? 'new' : ''}>
									<Link href={link} className={'photo'}>
										<AppImage src={ele.notificationImage} alt={''} sizes={'64px'} />
									</Link>
									<Box className={'text'}>
										<Link href={link}>
											<b>{title}</b>
										</Link>
										<span>
											{ele.notificationTitle}, {moment(ele.createdAt).fromNow()}
										</span>
									</Box>
								</li>
							);
						})}
					</ul>
				) : (
					<p className={'box-empty'}>{t('Nothing new. Order updates and the prices you watch show up here.')}</p>
				)}
				{total > LIMIT && (
					<Pagination
						className={'page-numbers'}
						count={Math.ceil(total / LIMIT)}
						page={page}
						color="primary"
						onChange={(_, value) => setPage(value)}
					/>
				)}
			</Box>
		</>
	);
};

export default Alerts;
