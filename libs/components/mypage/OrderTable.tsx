import React from 'react';
import moment from 'moment';
import { useRouter } from 'next/router';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { Order } from '../../types/order/order';
import { OrderStatus } from '../../enums/order.enum';
import { useMoney } from '../common/PriceTag';
import { useTranslation } from 'next-i18next/pages';

/** Figma shows three words: in progress, completed and canceled **/
export const buyerStatus = (status: OrderStatus): { label: string; className: string } => {
	if (status === OrderStatus.DELIVERED) return { label: 'COMPLETED', className: 'completed' };
	if (status === OrderStatus.CANCELLED) return { label: 'CANCELED', className: 'canceled' };
	if (status === OrderStatus.ON_THE_ROAD) return { label: 'ON THE ROAD', className: 'progress' };
	return { label: 'IN PROGRESS', className: 'progress' };
};

/** recent orders (27) and order history (28) **/
const OrderTable = ({ orders }: { orders: Order[] }) => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const money = useMoney();

	const openHandler = async (order: Order) => {
		await router.push({ pathname: '/mypage', query: { category: 'order', orderId: order._id } });
	};

	return (
		<table className={'order-table'}>
			<thead>
				<tr>
					<th>{t('ORDER ID')}</th>
					<th>{t('STATUS')}</th>
					<th>{t('DATE')}</th>
					<th>{t('TOTAL')}</th>
					<th>{t('ACTION')}</th>
				</tr>
			</thead>
			<tbody>
				{orders.map((order) => {
					const status = buyerStatus(order.orderStatus);
					const count = order.orderItems.reduce((sum, ele) => sum + ele.itemQuantity, 0);
					return (
						<tr key={order._id} onClick={() => openHandler(order)}>
							<td className={'code'}>#{order.orderCode}</td>
							<td>
								<span className={`status ${status.className}`}>{t(status.label)}</span>
							</td>
							<td className={'date'}>{moment(order.createdAt).format('MMM D, YYYY HH:mm')}</td>
							<td className={'total'}>
								{money(order.orderTotal)} ({count} {count > 1 ? t('Products') : t('Product')})
							</td>
							<td>
								<a className={'view'}>
									{t('View Details')} <ArrowForwardRoundedIcon />
								</a>
							</td>
						</tr>
					);
				})}
			</tbody>
		</table>
	);
};

export default OrderTable;
