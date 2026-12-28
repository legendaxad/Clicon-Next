import React from 'react';
import Link from 'next/link';
import moment from 'moment';
import { Box } from '@mui/material';
import { useTranslation } from 'next-i18next/pages';
import { Order } from '../../types/order/order';
import { OrderStatus, PaymentStatus } from '../../enums/order.enum';
import { orderStatusLabels, paymentStatusLabels } from '../../order';
import AppImage from '../common/AppImage';
import { useMoney } from '../common/PriceTag';
import { productCount } from '../../utils';

const PHOTOS = 3;

const stateClass = (order: Order): string => {
	if (order.orderStatus === OrderStatus.CANCELLED) return 'canceled';
	if (order.paymentStatus === PaymentStatus.PENDING) return 'waiting';
	return order.orderStatus === OrderStatus.DELIVERED ? 'completed' : 'progress';
};

/** one line per order: what is in it, where it is and what it cost **/
const OrderList = ({ orders }: { orders: Order[] }) => {
	const { t } = useTranslation('common');
	const money = useMoney();

	return (
		<Box className={'order-list'}>
			{orders.map((order) => {
				const count = order.orderItems.reduce((sum, ele) => sum + ele.itemQuantity, 0);
				const waiting = order.paymentStatus === PaymentStatus.PENDING;
				return (
					<Link key={order._id} href={`/mypage?category=order&orderId=${order._id}`} className={'order-line'}>
						<span className={'photos'}>
							{order.orderItems.slice(0, PHOTOS).map((item, index) => (
								<span key={index} className={'photo'}>
									<AppImage src={item.itemImage} alt={''} sizes={'64px'} />
								</span>
							))}
						</span>
						<span className={'what'}>
							<b>
								{order.orderItems[0]?.itemTitle}
								{order.orderItems.length > 1 && <em> {t('and {{n}} more', { n: order.orderItems.length - 1 })}</em>}
							</b>
							<span>
								#{order.orderCode}, {moment(order.createdAt).format('D MMM YYYY')}, {productCount(t, count)}
							</span>
						</span>
						<span className={`state ${stateClass(order)}`}>
							{t(waiting ? paymentStatusLabels[PaymentStatus.PENDING] : orderStatusLabels[order.orderStatus])}
						</span>
						<strong>{money(order.orderTotal)}</strong>
					</Link>
				);
			})}
		</Box>
	);
};

export default OrderList;
