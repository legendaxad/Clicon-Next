import React, { useEffect, useRef } from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import moment from 'moment';
import { useMutation, useReactiveVar } from '@apollo/client';
import { Box, Button, CircularProgress, Stack } from '@mui/material';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import HourglassEmptyRoundedIcon from '@mui/icons-material/HourglassEmptyRounded';
import SearchOffRoundedIcon from '@mui/icons-material/SearchOffRounded';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { useTranslation } from 'next-i18next/pages';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { CONFIRM_PAYMENT } from '../../apollo/user/mutation';
import { cartVar, userVar } from '../../apollo/store';
import { OrderGroup } from '../../libs/types/order/order';
import { OrderStatus, PaymentStatus } from '../../libs/enums/order.enum';
import { clearCart, getPendingOrder, setPendingOrder } from '../../libs/shop';
import AppImage from '../../libs/components/common/AppImage';
import EmptyState from '../../libs/components/common/EmptyState';
import { useMoney } from '../../libs/components/common/PriceTag';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

type OrderState = 'placed' | 'waiting' | 'closed';

/** after the checkout. The server asks the payment provider what happened, this page only repeats its answer **/
const CheckoutSuccess: NextPage = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const money = useMoney();
	const user = useReactiveVar(userVar);
	const cart = useReactiveVar(cartVar);
	const askedRef = useRef<string>('');
	// "group" was the name in links of older mails
	const orderCode = `${router.query.order ?? router.query.group ?? ''}`;

	/** APOLLO REQUESTS **/
	const [confirmPayment, { data, loading, error, called }] = useMutation(CONFIRM_PAYMENT);
	const group: OrderGroup | undefined = data?.confirmPayment;
	const orders = group?.orders ?? [];
	const state: OrderState = orders.some((ele) => ele.paymentStatus === PaymentStatus.PENDING)
		? 'waiting'
		: orders.length > 0 && orders.every((ele) => ele.orderStatus === OrderStatus.CANCELLED)
			? 'closed'
			: 'placed';

	const checkHandler = () => {
		// the page shows the error itself
		confirmPayment({ variables: { input: orderCode } }).catch(() => null);
	};

	/** LIFECYCLES **/
	useEffect(() => {
		if (!orderCode || !user?._id || askedRef.current === orderCode) return;
		askedRef.current = orderCode;
		checkHandler();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [orderCode, user?._id]);

	useEffect(() => {
		if (!group) return;
		// a card order left its products in the cart until now
		if (getPendingOrder() === group.orderGroupCode && state !== 'waiting') {
			if (state === 'placed') clearCart();
			setPendingOrder('');
		}
	}, [group, state]);

	if (router.isReady && (!orderCode || !user?._id || (error && !group))) {
		return (
			<Stack className={'success-page'}>
				<Box className={'container'}>
					<EmptyState
						icon={<SearchOffRoundedIcon />}
						title={!user?._id && orderCode ? t('Sign in to see this order') : t('We could not find this order')}
						text={
							(!user?._id && orderCode
								? t('Orders are only shown to the person who placed them.')
								: t('Check the link, or look in your order history.')) as string
						}
					>
						<Link
							href={
								user?._id ? '/mypage?category=orders' : `/account/join?referrer=${encodeURIComponent(router.asPath)}`
							}
						>
							<Button variant="contained" component={'span'}>
								{user?._id ? t('Order History') : t('Sign In')}
							</Button>
						</Link>
						{!!user?._id && !!orderCode && (
							<Button variant="outlined" onClick={checkHandler}>
								{t('Try again')}
							</Button>
						)}
					</EmptyState>
				</Box>
			</Stack>
		);
	}

	if (!group || (loading && !called)) {
		return (
			<Stack className={'success-page'}>
				<Box className={'container'}>
					<Box className={'success-wait'} role={'status'}>
						<CircularProgress />
						<p>{t('Checking your order')}</p>
					</Box>
				</Box>
			</Stack>
		);
	}

	const first = orders[0];
	const sumOf = (key: 'orderSubtotal' | 'orderDiscount' | 'orderPointsDiscount' | 'orderShipping') =>
		orders.reduce((sum, order) => sum + (order[key] ?? 0), 0);
	const texts: { [key in OrderState]: { title: string; text: string; icon: React.ReactNode } } = {
		placed: {
			title: t('Thank you, your order is placed'),
			text: t('You can follow every step of the delivery from your account.'),
			icon: <CheckRoundedIcon />,
		},
		waiting: {
			title: t('The payment is not finished'),
			text: t('Your products are held for you for a short time. Pay now to place the order.'),
			icon: <HourglassEmptyRoundedIcon />,
		},
		closed: {
			title: t('This order was not paid'),
			text: cart.length
				? t('Nothing was charged and the order is closed. Your products are still in the cart.')
				: t('Nothing was charged and the order is closed.'),
			icon: <CloseRoundedIcon />,
		},
	};
	const shown = texts[state];

	return (
		<Stack className={'success-page'}>
			<Box className={'container'}>
				<Box className={`success-box ${state}`}>
					<span className={'mark'}>{shown.icon}</span>
					<h1>{shown.title}</h1>
					<p>{shown.text}</p>
					<Box className={'row'}>
						{state === 'waiting' && group.paymentUrl && (
							<Button variant="contained" onClick={() => window.location.assign(group.paymentUrl as string)}>
								{t('Pay {{amount}} now', { amount: money(group.groupTotal) })}
							</Button>
						)}
						{state === 'waiting' && (
							<Button variant="outlined" disabled={loading} onClick={checkHandler}>
								{t('I have paid, check again')}
							</Button>
						)}
						{state === 'placed' && (
							<Link href={`/mypage?category=order&orderId=${first?._id}`}>
								<Button variant="contained" component={'span'}>
									{t('Follow your order')}
								</Button>
							</Link>
						)}
						{state === 'closed' && (
							<Link href={'/cart'}>
								<Button variant="contained" component={'span'}>
									{t('Back to your cart')}
								</Button>
							</Link>
						)}
						{state !== 'waiting' && (
							<Link href={'/shop'}>
								<Button variant="outlined" component={'span'}>
									{t('Keep shopping')}
								</Button>
							</Link>
						)}
					</Box>
				</Box>

				<Box className={'success-orders'}>
					{orders.map((order) => (
						<Box key={order._id} className={'success-order'}>
							<Box className={'order-head'}>
								<b>{t('Order #{{code}}', { code: order.orderCode })}</b>
								<span>
									{order.sellerData?.memberStoreName}
									{state === 'placed' && order.expectedAt && (
										<>, {t('Arrives by {{date}}', { date: moment(order.expectedAt).format('dddd, D MMMM') })}</>
									)}
								</span>
							</Box>
							{order.orderItems.map((item, index) => (
								<Box key={item.productId + index} className={'summary-item'}>
									<span className={'photo'}>
										<AppImage src={item.itemImage} alt={''} sizes={'64px'} />
									</span>
									<Box className={'info'}>
										<p>{item.itemTitle}</p>
										<span>
											{[...item.itemOptions.map((ele) => ele.optionValue), `x ${item.itemQuantity}`].join(' / ')}
										</span>
									</Box>
									<strong>{money(item.itemPrice * item.itemQuantity)}</strong>
								</Box>
							))}
						</Box>
					))}
					<Box className={'cart-totals'}>
						{[
							{ label: t('Products'), value: sumOf('orderSubtotal') },
							{ label: t('Coupon'), value: -sumOf('orderDiscount') },
							{ label: t('Points'), value: -sumOf('orderPointsDiscount') },
							{ label: t('Shipping'), value: sumOf('orderShipping') },
						]
							.filter((ele) => ele.value !== 0)
							.map((ele) => (
								<Box key={ele.label} className={'line'}>
									<span>{ele.label}</span>
									<strong>{ele.value < 0 ? `-${money(-ele.value)}` : money(ele.value)}</strong>
								</Box>
							))}
					</Box>
					<Box className={'success-total'}>
						<span>{t('Total')}</span>
						<strong>{money(group.groupTotal)}</strong>
					</Box>
				</Box>
			</Box>
		</Stack>
	);
};

export default withLayoutBasic(CheckoutSuccess);
