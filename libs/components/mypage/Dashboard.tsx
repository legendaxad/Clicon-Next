import React from 'react';
import Link from 'next/link';
import moment from 'moment';
import { useQuery } from '@apollo/client';
import { Avatar, Box, Skeleton } from '@mui/material';
import { useTranslation } from 'next-i18next/pages';
import { GET_MY_ALERTS, GET_MY_ORDER_STATS, GET_MY_ORDERS, GET_VISITED } from '../../../apollo/user/query';
import { Member } from '../../types/member/member';
import { Order, OrderStats } from '../../types/order/order';
import { Product } from '../../types/product/product';
import { OrderStatus } from '../../enums/order.enum';
import { orderStatusLabels } from '../../order';
import { getImageUrl } from '../../utils';
import AppImage from '../common/AppImage';
import ProductRow from '../common/ProductRow';
import OrderList from './OrderList';

const onTheWay = [OrderStatus.PLACED, OrderStatus.PACKAGING, OrderStatus.ON_THE_ROAD];

/** the first page of the account: what is on its way, the last orders and the way to everything else **/
const Dashboard = ({ profile }: { profile: Member }) => {
	const { t } = useTranslation('common');

	/** APOLLO REQUESTS **/
	const { data: statsData } = useQuery(GET_MY_ORDER_STATS, { fetchPolicy: 'cache-and-network' });
	const { data: ordersData, loading: ordersLoading } = useQuery(GET_MY_ORDERS, {
		fetchPolicy: 'cache-and-network',
		variables: { input: { page: 1, limit: 20, search: {} } },
	});
	const { data: visitedData } = useQuery(GET_VISITED, {
		fetchPolicy: 'cache-and-network',
		variables: { input: { page: 1, limit: 6 } },
	});
	const { data: alertsData } = useQuery(GET_MY_ALERTS);
	const stats: OrderStats | undefined = statsData?.getMyOrderStats;
	const orders: Order[] = ordersData?.getMyOrders?.list ?? [];
	const visited: Product[] = visitedData?.getVisited?.list ?? [];
	const next = orders.find((ele) => onTheWay.includes(ele.orderStatus));

	const facts = [
		{ label: 'Orders', value: stats?.totalOrders, category: 'orders' },
		{ label: 'On the way', value: stats?.pendingOrders, category: 'orders' },
		{ label: 'Points', value: profile.memberPoints, category: 'points' },
		{ label: 'Products you watch', value: alertsData?.getMyAlerts?.length, category: 'alerts' },
	];

	return (
		<>
			<Box className={'account-head hello'}>
				<Avatar src={getImageUrl(profile.memberImage)} alt={''} />
				<Box>
					<h1>{t('Hello, {{name}}', { name: profile.memberFullName.split(' ')[0] })}</h1>
					<p>
						{profile.memberEmail}
						{!profile.memberVerified && <Link href={'/account/verify-email'}>{t('Verify your email')}</Link>}
					</p>
				</Box>
			</Box>

			{next && (
				<Link href={`/mypage?category=order&orderId=${next._id}`} className={'next-order'}>
					<span className={'photo'}>
						<AppImage src={next.orderItems[0]?.itemImage} alt={''} sizes={'120px'} />
					</span>
					<span className={'text'}>
						<em>{t(orderStatusLabels[next.orderStatus])}</em>
						<b>{t('Arrives by {{date}}', { date: moment(next.expectedAt).format('dddd, D MMMM') })}</b>
						<span>{next.orderItems[0]?.itemTitle}</span>
						<span className={'bar'} aria-hidden>
							{[...onTheWay, OrderStatus.DELIVERED].map((status, index) => (
								<i key={status} className={index <= onTheWay.indexOf(next.orderStatus) ? 'done' : ''} />
							))}
						</span>
					</span>
				</Link>
			)}

			<Box className={'account-facts'}>
				{facts.map((ele) => (
					<Link key={ele.label} href={`/mypage?category=${ele.category}`}>
						<strong>{ele.value?.toLocaleString('en-US') ?? '-'}</strong>
						<span>{t(ele.label)}</span>
					</Link>
				))}
			</Box>

			<Box className={'account-part'}>
				<h2>
					{t('Last orders')} {orders.length > 0 && <Link href={'/mypage?category=orders'}>{t('See all')}</Link>}
				</h2>
				{orders.length > 0 && <OrderList orders={orders.slice(0, 5)} />}
				{!orders.length &&
					(ordersLoading ? (
						<Skeleton variant="rounded" height={200} />
					) : (
						<p className={'box-empty'}>
							{t('You have no orders yet.')} <Link href={'/shop'}>{t('Start shopping')}</Link>
						</p>
					))}
			</Box>

			{visited.length > 0 && (
				<Box className={'account-part'}>
					<h2>
						{t('You looked at')} <Link href={'/mypage?category=history'}>{t('See all')}</Link>
					</h2>
					<Box className={'row-grid'}>
						{visited.map((product) => (
							<ProductRow key={product._id} product={product} />
						))}
					</Box>
				</Box>
			)}
		</>
	);
};

export default Dashboard;
