import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { Box, Button, Pagination, Skeleton } from '@mui/material';
import { useTranslation } from 'next-i18next/pages';
import { GET_MY_ORDERS } from '../../../apollo/user/query';
import { Order } from '../../types/order/order';
import { OrderStatus } from '../../enums/order.enum';
import { OrdersInquiry } from '../../types/order/order.input';
import EmptyState from '../common/EmptyState';
import OrderList from './OrderList';

const tabs: { label: string; status?: OrderStatus }[] = [
	{ label: 'All' },
	{ label: 'Placed', status: OrderStatus.PLACED },
	{ label: 'Packaging', status: OrderStatus.PACKAGING },
	{ label: 'On The Road', status: OrderStatus.ON_THE_ROAD },
	{ label: 'Delivered', status: OrderStatus.DELIVERED },
	{ label: 'Canceled', status: OrderStatus.CANCELLED },
];

const OrderHistory = () => {
	const { t } = useTranslation('common');
	const [searchFilter, setSearchFilter] = useState<OrdersInquiry>({ page: 1, limit: 10, search: {} });

	/** APOLLO REQUESTS **/
	const { data, loading } = useQuery(GET_MY_ORDERS, {
		fetchPolicy: 'cache-and-network',
		variables: { input: searchFilter },
	});
	const orders: Order[] = data?.getMyOrders?.list ?? [];
	const total: number = data?.getMyOrders?.metaCounter?.[0]?.total ?? 0;
	const filtered = !!searchFilter.search.orderStatus;

	/** HANDLERS **/
	const tabHandler = (status?: OrderStatus) => {
		setSearchFilter({ ...searchFilter, page: 1, search: status ? { orderStatus: status } : {} });
	};

	return (
		<>
			<Box className={'account-head'}>
				<h1>{t('Order History')}</h1>
			</Box>
			<Box className={'status-tabs'} role={'group'} aria-label={t('Status') as string}>
				{tabs.map((tab) => (
					<button
						key={tab.label}
						type="button"
						aria-pressed={searchFilter.search.orderStatus === tab.status}
						className={searchFilter.search.orderStatus === tab.status ? 'active' : ''}
						onClick={() => tabHandler(tab.status)}
					>
						{t(tab.label)}
					</button>
				))}
			</Box>
			{orders.length > 0 && <OrderList orders={orders} />}
			{!orders.length && loading && <Skeleton variant="rounded" height={280} />}
			{!orders.length && !loading && (
				<EmptyState title={filtered ? t('No orders here') : t('You have no orders yet')}>
					{!filtered && (
						<Link href={'/shop'}>
							<Button variant="contained" component={'span'}>
								{t('Start shopping')}
							</Button>
						</Link>
					)}
				</EmptyState>
			)}
			{total > searchFilter.limit && (
				<Pagination
					className={'page-numbers'}
					count={Math.ceil(total / searchFilter.limit)}
					page={searchFilter.page}
					color="primary"
					onChange={(_, page) => setSearchFilter({ ...searchFilter, page })}
				/>
			)}
		</>
	);
};

export default OrderHistory;
