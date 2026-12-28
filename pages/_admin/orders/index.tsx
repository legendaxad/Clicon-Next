import React, { useEffect, useState } from 'react';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useMutation, useQuery, useSubscription } from '@apollo/client';
import {
	Alert,
	Box,
	InputAdornment,
	OutlinedInput,
	Snackbar,
	Stack,
	Tab,
	Tabs,
	TablePagination,
	Typography,
} from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import withAdminLayout from '../../../libs/components/layout/LayoutAdmin';
import { AdminOrderList } from '../../../libs/components/admin/orders/AdminOrderList';
import { SellerOrderDrawer } from '../../../libs/components/seller/orders/SellerOrderDrawer';
import { GET_ALL_ORDERS_BY_ADMIN } from '../../../apollo/admin/query';
import { UPDATE_ORDER_BY_ADMIN } from '../../../apollo/admin/mutation';
import { LIVE_ACTIVITY } from '../../../apollo/user/subscription';
import { Order } from '../../../libs/types/order/order';
import { OrdersInquiry } from '../../../libs/types/order/order.input';
import { OrderStatus } from '../../../libs/enums/order.enum';
import { Direction } from '../../../libs/enums/common.enum';
import { T } from '../../../libs/types/common';
import { sweetConfirmAlert, sweetErrorHandlingForAdmin, sweetTopSmallSuccessAlert } from '../../../libs/sweetAlert';
import { useTranslation } from 'next-i18next/pages';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const statusTabs = [
	'ALL',
	OrderStatus.PLACED,
	OrderStatus.PACKAGING,
	OrderStatus.ON_THE_ROAD,
	OrderStatus.DELIVERED,
	OrderStatus.CANCELLED,
];

const initialInquiry: OrdersInquiry = {
	page: 1,
	limit: 10,
	sort: 'createdAt',
	direction: Direction.DESC,
	search: {},
};

const AdminOrders: NextPage = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const [ordersInquiry, setOrdersInquiry] = useState<OrdersInquiry>(initialInquiry);
	const [orders, setOrders] = useState<Order[]>([]);
	const [ordersTotal, setOrdersTotal] = useState<number>(0);
	const [statusTab, setStatusTab] = useState<string>('ALL');
	const [searchText, setSearchText] = useState<string>('');
	const [ready, setReady] = useState<boolean>(false);
	const [openOrder, setOpenOrder] = useState<Order | null>(null);
	const [freshIds, setFreshIds] = useState<string[]>([]);
	const [arrived, setArrived] = useState<string>('');

	/** APOLLO REQUESTS **/
	const [updateOrderByAdmin] = useMutation(UPDATE_ORDER_BY_ADMIN);

	const { loading, refetch: getAllOrdersRefetch } = useQuery(GET_ALL_ORDERS_BY_ADMIN, {
		fetchPolicy: 'network-only',
		variables: { input: ordersInquiry },
		skip: !ready,
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			const list: Order[] = data?.getAllOrdersByAdmin?.list ?? [];
			setOrders(list);
			setOrdersTotal(data?.getAllOrdersByAdmin?.metaCounter[0]?.total ?? 0);
			setOpenOrder((prev) => (prev ? (list.find((ele) => ele._id === prev._id) ?? prev) : prev));
		},
	});

	/** live: a buyer just paid somewhere on Clicon, the new orders appear at the top with a short highlight **/
	useSubscription(LIVE_ACTIVITY, {
		onData: async ({ data }: T) => {
			const activity = data?.data?.liveActivity;
			if (!activity) return;
			setArrived(
				t('{{buyer}} from {{city}} just bought {{product}}', {
					buyer: activity.buyerName,
					city: activity.buyerCity,
					product: activity.productTitle,
				}),
			);
			const result: T = await getAllOrdersRefetch({ input: ordersInquiry });
			const since = Date.now() - 15000;
			const ids: string[] = (result?.data?.getAllOrdersByAdmin?.list ?? [])
				.filter((ele: Order) => new Date(ele.createdAt).getTime() > since)
				.map((ele: Order) => ele._id);
			setFreshIds(ids);
			setTimeout(() => setFreshIds([]), 6000);
		},
	});

	/** LIFECYCLES **/
	useEffect(() => {
		// the search box in the top bar brings its text along
		if (!router.isReady) return;
		const text = `${router.query.text ?? ''}`.trim();
		if (text) {
			setSearchText(text);
			setOrdersInquiry((prev) => ({ ...prev, page: 1, search: { ...prev.search, text } }));
		}
		setReady(true);
	}, [router.isReady, router.query.text]);

	useEffect(() => {
		const timer = setTimeout(() => {
			setOrdersInquiry((prev) => {
				const search: T = { ...prev.search };
				if (searchText.trim()) search.text = searchText.trim();
				else delete search.text;
				return { ...prev, page: 1, search };
			});
		}, 400);
		return () => clearTimeout(timer);
	}, [searchText]);

	/** HANDLERS **/
	const tabChangeHandler = (event: React.SyntheticEvent, value: string) => {
		setStatusTab(value);
		const search: T = { ...ordersInquiry.search };
		if (value === 'ALL') delete search.orderStatus;
		else search.orderStatus = value;
		setOrdersInquiry({ ...ordersInquiry, page: 1, search });
	};

	const changePageHandler = (event: unknown, newPage: number) => {
		setOrdersInquiry({ ...ordersInquiry, page: newPage + 1 });
	};

	const changeRowsPerPageHandler = (event: React.ChangeEvent<HTMLInputElement>) => {
		setOrdersInquiry({ ...ordersInquiry, page: 1, limit: parseInt(event.target.value, 10) });
	};

	const moveOrderHandler = async (order: Order, orderStatus: OrderStatus) => {
		try {
			if (orderStatus === OrderStatus.CANCELLED) {
				const confirmed = await sweetConfirmAlert(
					`Cancel order #${order.orderCode}? The stock goes back and a paid order is refunded.`,
				);
				if (!confirmed) return;
			}
			await updateOrderByAdmin({ variables: { input: { _id: order._id, orderStatus } } });
			await getAllOrdersRefetch({ input: ordersInquiry });
			await sweetTopSmallSuccessAlert(
				t('Order #{{code}} is now {{status}}', {
					code: order.orderCode,
					status: t(orderStatus.replace(/_/g, ' ')).toLowerCase(),
				}),
			);
		} catch (err: any) {
			await sweetErrorHandlingForAdmin(err);
		}
	};

	return (
		<Stack className={'panel-page'}>
			<Box className={'panel-page-head'}>
				<div>
					<Typography variant="h4">{t('Orders')}</Typography>
					<span>
						<span className={'live-dot'} />{' '}
						{t(
							'Live. Orders from every store appear here as buyers pay. You can move or cancel any order when a seller needs help.',
						)}
					</span>
				</div>
			</Box>

			<Stack className={'panel-card'}>
				<Box className={'panel-card-toolbar'}>
					<Tabs
						value={statusTab}
						onChange={tabChangeHandler}
						textColor="primary"
						indicatorColor="primary"
						variant="scrollable"
					>
						{statusTabs.map((tab) => (
							<Tab key={tab} value={tab} label={t(tab.replace(/_/g, ' '))} />
						))}
					</Tabs>
					<Box className={'toolbar-right'}>
						<OutlinedInput
							size="small"
							value={searchText}
							placeholder={t('Search order ID, buyer or product')}
							onChange={(e) => setSearchText(e.target.value)}
							startAdornment={
								<InputAdornment position="start">
									<SearchRoundedIcon />
								</InputAdornment>
							}
							className={'panel-search-input'}
						/>
					</Box>
				</Box>

				<Box className={loading || !ready ? 'loading' : ''}>
					<AdminOrderList orders={orders} freshIds={freshIds} openOrderHandler={setOpenOrder} />
				</Box>

				<TablePagination
					rowsPerPageOptions={[10, 20, 40]}
					component="div"
					count={ordersTotal}
					rowsPerPage={ordersInquiry.limit}
					page={ordersInquiry.page - 1}
					onPageChange={changePageHandler}
					onRowsPerPageChange={changeRowsPerPageHandler}
				/>
			</Stack>

			<SellerOrderDrawer order={openOrder} onClose={() => setOpenOrder(null)} moveOrderHandler={moveOrderHandler} />
			<Snackbar
				open={!!arrived}
				autoHideDuration={5000}
				onClose={() => setArrived('')}
				anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
			>
				<Alert severity="info" variant="filled" onClose={() => setArrived('')}>
					{arrived}
				</Alert>
			</Snackbar>
		</Stack>
	);
};

export default withAdminLayout(AdminOrders, 'Orders');
