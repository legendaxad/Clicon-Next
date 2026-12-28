import React from 'react';
import Link from 'next/link';
import moment from 'moment';
import { Box } from '@mui/material';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import { useTranslation } from 'next-i18next/pages';
import { Order, OrderItem } from '../../types/order/order';
import { OrderStatus, PaymentStatus } from '../../enums/order.enum';
import { activityPhrase, orderStatusLabels, paymentStatusLabels } from '../../order';
import AppImage from '../common/AppImage';
import { useMoney } from '../common/PriceTag';
import { paymentLabel } from './PaymentOptions';

const steps = [OrderStatus.PLACED, OrderStatus.PACKAGING, OrderStatus.ON_THE_ROAD, OrderStatus.DELIVERED];

interface OrderTrackerProps {
	order: Order;
	index: number;
	count: number;
	/** the account page adds "Rate it" to each product **/
	itemAction?: (item: OrderItem) => React.ReactNode;
}

/** where one package is. An order from two stores has two of these **/
const OrderTracker = ({ order, index, count, itemAction }: OrderTrackerProps) => {
	const { t } = useTranslation('common');
	const money = useMoney();
	const cancelled = order.orderStatus === OrderStatus.CANCELLED;
	const waiting = order.paymentStatus === PaymentStatus.PENDING;
	const current = steps.indexOf(order.orderStatus);

	const headline = () => {
		if (cancelled) return t('This order was cancelled');
		if (waiting) return t('Waiting for your payment');
		if (order.orderStatus === OrderStatus.DELIVERED)
			return t('Delivered on {{date}}', { date: moment(order.deliveredAt).format('D MMMM') });
		return t('Arrives by {{date}}', { date: moment(order.expectedAt).format('dddd, D MMMM') });
	};

	const sums = [
		{ label: t('Products'), value: order.orderSubtotal },
		{ label: order.orderCoupon ? `${t('Coupon')} ${order.orderCoupon}` : t('Coupon'), value: -order.orderDiscount },
		{ label: t('Points'), value: -(order.orderPointsDiscount ?? 0) },
		{ label: t('Shipping'), value: order.orderShipping },
	].filter((ele) => ele.value);

	return (
		<Box className={`order-tracker ${cancelled ? 'cancelled' : ''}`} component={'section'}>
			<Box className={'tracker-head'}>
				<Box>
					{count > 1 && (
						<span className={'package-label'}>{t('Package {{n}} of {{count}}', { n: index + 1, count })}</span>
					)}
					<h2>{headline()}</h2>
					<p>
						#{order.orderCode}, {moment(order.createdAt).format('D MMM YYYY')}
						{order.sellerData?.memberStoreName && (
							<>
								, {t('Sold by')} <Link href={`/store?id=${order.sellerId}`}>{order.sellerData.memberStoreName}</Link>
							</>
						)}
					</p>
				</Box>
			</Box>

			{!cancelled && (
				<ol className={'track-steps'}>
					{steps.map((status, stepIndex) => {
						const done = !waiting && stepIndex <= current;
						return (
							<li
								key={status}
								className={`${done ? 'done' : ''} ${!waiting && stepIndex === current ? 'current' : ''}`}
								aria-current={!waiting && stepIndex === current ? 'step' : undefined}
							>
								<span className={'dot'}>{done && <CheckRoundedIcon />}</span>
								<span className={'label'}>{t(orderStatusLabels[status])}</span>
							</li>
						);
					})}
				</ol>
			)}

			<Box className={'tracker-body'}>
				<Box className={'items'}>
					{order.orderItems.map((item, itemIndex) => (
						<Box key={itemIndex} className={'summary-item'}>
							<Link href={`/shop/detail?id=${item.productId}`} className={'photo'}>
								<AppImage src={item.itemImage} alt={''} sizes={'64px'} />
							</Link>
							<Box className={'info'}>
								<p>{item.itemTitle}</p>
								<span>{[...item.itemOptions.map((ele) => ele.optionValue), `x ${item.itemQuantity}`].join(' / ')}</span>
								{itemAction?.(item)}
							</Box>
							<strong>{money(item.itemPrice * item.itemQuantity)}</strong>
						</Box>
					))}
					<Box className={'cart-totals'}>
						{sums.map((ele) => (
							<Box key={ele.label} className={'line'}>
								<span>{ele.label}</span>
								<strong>{ele.value < 0 ? `-${money(-ele.value)}` : money(ele.value)}</strong>
							</Box>
						))}
						<Box className={'line total'}>
							<span>{t('Total')}</span>
							<strong>{money(order.orderTotal)}</strong>
						</Box>
						<p className={'charge-note'}>
							{t(paymentLabel(order.paymentMethod))}
							{order.orderPaymentCard ? ` ${order.orderPaymentCard}` : ''},{' '}
							{t(paymentStatusLabels[order.paymentStatus])}
						</p>
					</Box>
				</Box>
				<Box className={'activity'}>
					<h3>{t('Order Activity')}</h3>
					<ul>
						{[...order.orderActivities].reverse().map((activity, activityIndex) => (
							<li key={activityIndex}>
								<p>{t(activityPhrase(activity.activityText).key, activityPhrase(activity.activityText).values)}</p>
								<span>{moment(activity.createdAt).format('D MMM YYYY, HH:mm')}</span>
							</li>
						))}
					</ul>
				</Box>
			</Box>
		</Box>
	);
};

export default OrderTracker;
