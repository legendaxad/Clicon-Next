import React from 'react';
import moment from 'moment';
import { Avatar, Box, Button, Chip, Divider, Drawer, IconButton, Typography } from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { Order } from '../../../types/order/order';
import { OrderStatus } from '../../../enums/order.enum';
import { activityPhrase, paymentStatusLabels } from '../../../order';
import { getImageUrl } from '../../../utils';
import { formatMoney } from '../../common/PriceTag';
import { paymentLabel } from '../../order/PaymentOptions';
import { nextStep, orderStatusColor, statusLabel } from './SellerOrderList';
import { useTranslation } from 'next-i18next/pages';

const usd = { currencyCode: 'USD', currencySymbol: '$', currencyRate: 1 };

interface SellerOrderDrawerProps {
	order: Order | null;
	onClose: () => void;
	moveOrderHandler: (order: Order, status: OrderStatus) => void;
}

/** order detail for the seller: items, ship-to address, payment and the activity timeline **/
export const SellerOrderDrawer = ({ order, onClose, moveOrderHandler }: SellerOrderDrawerProps) => {
	const { t } = useTranslation('common');
	const step = order ? nextStep[order.orderStatus] : undefined;
	const canCancel = order && [OrderStatus.PLACED, OrderStatus.PACKAGING].includes(order.orderStatus);

	return (
		<Drawer anchor="right" open={!!order} onClose={onClose} PaperProps={{ className: 'order-drawer' }}>
			{order && (
				<Box className={'order-drawer-body'}>
					<Box className={'drawer-head'}>
						<div>
							<Typography variant="h6">
								{t('Order #')}
								{order.orderCode}
							</Typography>
							<span>{moment(order.createdAt).format('D MMM YYYY, h:mm A')}</span>
						</div>
						<IconButton onClick={onClose} aria-label={t('Close')}>
							<CloseRoundedIcon />
						</IconButton>
					</Box>
					<Chip label={t(statusLabel(order.orderStatus))} color={orderStatusColor[order.orderStatus]} />

					<Box className={'drawer-section'}>
						<h4>{t('Items')}</h4>
						{order.orderItems.map((item, index) => (
							<Box key={index} className={'drawer-item'}>
								<Avatar variant="rounded" src={getImageUrl(item.itemImage)} />
								<div>
									<strong>{item.itemTitle}</strong>
									<span>
										{item.itemOptions.map((ele) => ele.optionValue).join(' · ')}
										{item.itemOptions.length > 0 ? ' · ' : ''}
										{t('SKU')} {item.itemSku}
									</span>
								</div>
								<span className={'qty'}>
									{item.itemQuantity} {t('x')} {formatMoney(item.itemPrice, usd)}
								</span>
							</Box>
						))}
						<Divider />
						<Box className={'money-line'}>
							<span>{t('Subtotal')}</span>
							<span>{formatMoney(order.orderSubtotal, usd)}</span>
						</Box>
						{order.orderDiscount > 0 && (
							<Box className={'money-line'}>
								<span>
									{t('Discount')} {order.orderCoupon ? `(${order.orderCoupon})` : ''}
								</span>
								<span>-{formatMoney(order.orderDiscount, usd)}</span>
							</Box>
						)}
						<Box className={'money-line'}>
							<span>{t('Shipping')}</span>
							<span>{order.orderShipping ? formatMoney(order.orderShipping, usd) : t('Free')}</span>
						</Box>
						<Box className={'money-line total'}>
							<span>{t('Total')}</span>
							<strong>{formatMoney(order.orderTotal, usd)}</strong>
						</Box>
					</Box>

					<Box className={'drawer-section'}>
						<h4>{t('Ship to')}</h4>
						<p>
							<strong>
								{order.orderAddress.firstName} {order.orderAddress.lastName}
							</strong>
							{order.orderAddress.companyName ? `, ${order.orderAddress.companyName}` : ''}
							<br />
							{order.orderAddress.address}, {order.orderAddress.city}
							{order.orderAddress.region ? `, ${order.orderAddress.region}` : ''} {order.orderAddress.zipCode}
							<br />
							{order.orderAddress.country}
							<br />
							{order.orderAddress.phone} · {order.orderAddress.email}
						</p>
						{order.orderNote && (
							<p className={'note'}>
								{t('Note:')} {order.orderNote}
							</p>
						)}
					</Box>

					<Box className={'drawer-section'}>
						<h4>{t('Payment')}</h4>
						<p>
							{t(paymentLabel(order.paymentMethod))} {order.orderPaymentCard ?? ''} ·{' '}
							{t(paymentStatusLabels[order.paymentStatus])}
						</p>
					</Box>

					<Box className={'drawer-section'}>
						<h4>{t('Activity')}</h4>
						<Box className={'timeline'}>
							{[...order.orderActivities].reverse().map((activity, index) => (
								<Box key={index} className={`timeline-row ${activity.activityStatus.toLowerCase()}`}>
									<span className={'dot'} />
									<div>
										<p>{t(activityPhrase(activity.activityText).key, activityPhrase(activity.activityText).values)}</p>
										<span>{moment(activity.createdAt).format('D MMM YYYY, h:mm A')}</span>
									</div>
								</Box>
							))}
						</Box>
					</Box>

					<Box className={'drawer-actions'}>
						{canCancel && (
							<Button color="error" variant="outlined" onClick={() => moveOrderHandler(order, OrderStatus.CANCELLED)}>
								{t('Cancel order')}
							</Button>
						)}
						{step && (
							<Button variant="contained" onClick={() => moveOrderHandler(order, step.status)}>
								{t(step.label)}
							</Button>
						)}
					</Box>
				</Box>
			)}
		</Drawer>
	);
};
