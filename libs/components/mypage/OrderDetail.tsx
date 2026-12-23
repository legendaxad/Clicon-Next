import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { useMutation, useQuery, useSubscription } from '@apollo/client';
import { Box, Button, Rating } from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import StarOutlineRoundedIcon from '@mui/icons-material/StarOutlineRounded';
import { GET_MY_REVIEWS, GET_ORDER } from '../../../apollo/user/query';
import { CANCEL_ORDER } from '../../../apollo/user/mutation';
import { ORDER_STATUS_CHANGED } from '../../../apollo/user/subscription';
import { Order, OrderItem } from '../../types/order/order';
import { Review } from '../../types/review/review';
import { OrderStatus } from '../../enums/order.enum';
import { T } from '../../types/common';
import { sweetConfirmAlert, sweetErrorHandling, sweetTopSmallSuccessAlert } from '../../sweetAlert';
import OrderTracker from '../order/OrderTracker';
import ReviewModal from './ReviewModal';
import { useTranslation } from 'next-i18next/pages';

/** screen 29 order detail with screen 30 "Leave a Rating" **/
const OrderDetail = ({ orderId }: { orderId: string }) => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const [rateItem, setRateItem] = useState<OrderItem | null>(null);

	/** APOLLO REQUESTS **/
	const [cancelOrder] = useMutation(CANCEL_ORDER);
	const { data, loading, error, refetch } = useQuery(GET_ORDER, {
		fetchPolicy: 'network-only',
		variables: { input: orderId },
		skip: !orderId,
	});
	const { data: reviewsData, refetch: reviewsRefetch } = useQuery(GET_MY_REVIEWS, {
		fetchPolicy: 'network-only',
		variables: { orderId: orderId },
		skip: !orderId,
	});
	const order: Order | undefined = data?.getOrder;
	const reviews: Review[] = reviewsData?.getMyReviews ?? [];

	// the timeline moves by itself when the seller ships
	useSubscription(ORDER_STATUS_CHANGED, {
		skip: !order,
		onData: ({ data: event }: T) => {
			if (event?.data?.orderStatusChanged?._id === order?._id) refetch();
		},
	});

	/** HANDLERS **/
	const cancelHandler = async () => {
		if (!order) return;
		try {
			if (!(await sweetConfirmAlert('Do you want to cancel this order?'))) return;
			await cancelOrder({ variables: { input: order._id } });
			await refetch();
			await sweetTopSmallSuccessAlert('Your order was cancelled', 1500);
		} catch (err: any) {
			await sweetErrorHandling(err?.graphQLErrors?.[0] ?? err);
		}
	};

	const reviewOf = (item: OrderItem) => reviews.find((ele) => ele.productId === item.productId);

	const itemAction = (item: OrderItem) => {
		if (order?.orderStatus !== OrderStatus.DELIVERED) return null;
		const review = reviewOf(item);
		if (review) {
			return (
				<button className={'rated'} onClick={() => setRateItem(item)} title={t('Edit your rating')}>
					<Rating value={review.reviewRating} readOnly size="small" />
					<span>{t('Edit')}</span>
				</button>
			);
		}
		return (
			<button className={'rate-btn'} onClick={() => setRateItem(item)}>
				<StarOutlineRoundedIcon /> {t('Leave a Rating')}
			</button>
		);
	};

	return (
		<Box className={'mypage-box order-detail'}>
			<Box className={'box-title row'}>
				<a className={'back'} onClick={() => router.push({ pathname: '/mypage', query: { category: 'orders' } })}>
					<ArrowBackRoundedIcon /> {t('Order Details')}
				</a>
				{order?.orderStatus === OrderStatus.DELIVERED && (
					<span className={'muted'}>{t('Tell other buyers what you think, rate the products below.')}</span>
				)}
				{order?.orderStatus === OrderStatus.PLACED && (
					<Button variant="outlined" color="error" size="small" onClick={cancelHandler}>
						{t('Cancel Order')}
					</Button>
				)}
			</Box>
			{loading && !order && <p className={'box-empty'}>{t('Loading...')}</p>}
			{error && <p className={'box-empty'}>{t('We could not find this order.')}</p>}
			{order && (
				<>
					<OrderTracker order={order} index={0} count={1} itemAction={itemAction} />
					<Box className={'detail-addresses'}>
						<Box className={'address-col'}>
							<h4>{t('Shipping Address')}</h4>
							<strong>
								{order.orderAddress.firstName} {order.orderAddress.lastName}
							</strong>
							<p>
								{order.orderAddress.address}, {order.orderAddress.city}
								{order.orderAddress.region ? `, ${order.orderAddress.region}` : ''}, {order.orderAddress.country}
							</p>
							<p>
								<span>{t('Phone:')}</span> {order.orderAddress.phone}
							</p>
							<p>
								<span>{t('Email:')}</span> {order.orderAddress.email}
							</p>
						</Box>
						<Box className={'address-col'}>
							<h4>{t('Sold By')}</h4>
							<strong>{order.sellerData?.memberStoreName}</strong>
							<p>
								{t('Order #')}
								{order.orderCode}
							</p>
							{order.orderCoupon && (
								<p>
									<span>{t('Coupon:')}</span> {order.orderCoupon}
								</p>
							)}
						</Box>
						<Box className={'address-col'}>
							<h4>{t('Order Notes')}</h4>
							<p>{order.orderNote || t('No notes for this order.')}</p>
						</Box>
					</Box>
				</>
			)}
			<ReviewModal
				orderId={orderId}
				item={rateItem}
				review={rateItem ? reviewOf(rateItem) : undefined}
				onClose={() => setRateItem(null)}
				onSaved={() => reviewsRefetch()}
			/>
		</Box>
	);
};

export default OrderDetail;
