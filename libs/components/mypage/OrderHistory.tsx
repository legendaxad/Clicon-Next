import React, { useState } from 'react';
import { useQuery } from '@apollo/client';
import { Box, Pagination } from '@mui/material';
import { GET_MY_ORDERS } from '../../../apollo/user/query';
import { Order } from '../../types/order/order';
import { OrderStatus } from '../../enums/order.enum';
import { OrdersInquiry } from '../../types/order/order.input';
import OrderTable from './OrderTable';
import { useTranslation } from 'next-i18next/pages';

const tabs: { label: string; status?: OrderStatus }[] = [
	{ label: 'All' },
	{ label: 'Placed', status: OrderStatus.PLACED },
	{ label: 'Packaging', status: OrderStatus.PACKAGING },
	{ label: 'On The Road', status: OrderStatus.ON_THE_ROAD },
	{ label: 'Completed', status: OrderStatus.DELIVERED },
	{ label: 'Canceled', status: OrderStatus.CANCELLED },
];

/** screen 28 **/
const OrderHistory = ({ initialInput = { page: 1, limit: 12, search: {} } }: { initialInput?: OrdersInquiry }) => {
	const { t } = useTranslation('common');
	const [searchFilter, setSearchFilter] = useState<OrdersInquiry>(initialInput);

	/** APOLLO REQUESTS **/
	const { data, loading } = useQuery(GET_MY_ORDERS, {
		fetchPolicy: 'cache-and-network',
		variables: { input: searchFilter },
	});
	const orders: Order[] = data?.getMyOrders?.list ?? [];
	const total: number = data?.getMyOrders?.metaCounter?.[0]?.total ?? 0;

	/** HANDLERS **/
	const tabHandler = (status?: OrderStatus) => {
		setSearchFilter({ ...searchFilter, page: 1, search: status ? { orderStatus: status } : {} });
	};

	return (
		<Box className={'mypage-box'}>
			<Box className={'box-title row'}>
				<h4>{t('Order History')}</h4>
				<span className={'muted'}>
					{total} {t('orders')}
				</span>
			</Box>
			<Box className={'status-tabs'}>
				{tabs.map((tab) => (
					<button
						key={tab.label}
						className={searchFilter.search.orderStatus === tab.status ? 'active' : ''}
						onClick={() => tabHandler(tab.status)}
					>
						{t(tab.label)}
					</button>
				))}
			</Box>
			{orders.length > 0 ? (
				<OrderTable orders={orders} />
			) : (
				<p className={'box-empty'}>{loading ? t('Loading...') : t('No orders here.')}</p>
			)}
			{total > searchFilter.limit && (
				<Box className={'pagination-box'}>
					<Pagination
						count={Math.ceil(total / searchFilter.limit)}
						page={searchFilter.page}
						shape="circular"
						color="primary"
						onChange={(_, page) => setSearchFilter({ ...searchFilter, page })}
					/>
				</Box>
			)}
		</Box>
	);
};

export default OrderHistory;
