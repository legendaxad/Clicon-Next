import React, { useState } from 'react';
import Link from 'next/link';
import { useApolloClient, useMutation, useQuery, useSubscription } from '@apollo/client';
import { Box, Button, Rating, Skeleton } from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import { useTranslation } from 'next-i18next/pages';
import { GET_MY_REVIEWS, GET_ORDER, GET_PRODUCTS_BY_IDS } from '../../../apollo/user/query';
import { CANCEL_ORDER } from '../../../apollo/user/mutation';
import { ORDER_STATUS_CHANGED } from '../../../apollo/user/subscription';
import { cartDrawerVar } from '../../../apollo/store';
import { Order, OrderItem } from '../../types/order/order';
import { Product } from '../../types/product/product';
import { Review } from '../../types/review/review';
import { OrderStatus, PaymentStatus } from '../../enums/order.enum';
import { T } from '../../types/common';
import { addToCart } from '../../shop';
import { getErrorMessage } from '../../auth';
import { sweetConfirmAlert, sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../sweetAlert';
import EmptyState from '../common/EmptyState';
import OrderTracker from '../order/OrderTracker';
import ReviewModal from './ReviewModal';

const OrderDetail = ({ orderId }: { orderId: string }) => {
	const { t } = useTranslation('common');
	const client = useApolloClient();
	const [rateItem, setRateItem] = useState<OrderItem | null>(null);
	const [adding, setAdding] = useState<boolean>(false);

	/** APOLLO REQUESTS **/
	const [cancelOrder, { loading: cancelling }] = useMutation(CANCEL_ORDER);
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

	// the steps move by themselves when the seller ships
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
			await sweetMixinErrorAlert(getErrorMessage(err));
		}
	};

	/** today's price and stock count, not the ones from back then **/
	const buyAgainHandler = async () => {
		if (!order || adding) return;
		try {
			setAdding(true);
			const { data: result } = await client.query({
				query: GET_PRODUCTS_BY_IDS,
				variables: { input: Array.from(new Set(order.orderItems.map((ele) => ele.productId))) },
				fetchPolicy: 'network-only',
			});
			const products: Product[] = result?.getProductsByIds ?? [];
			if (!products.length) throw new Error('These products are not sold any more');
			for (const item of order.orderItems) {
				const product = products.find((ele) => ele._id === item.productId);
				if (!product) continue;
				const options: { [group: string]: string } = {};
				item.itemOptions.forEach((ele) => (options[ele.optionGroup] = ele.optionValue));
				await addToCart(product, item.itemQuantity, item.itemOptions.length ? options : undefined);
			}
			cartDrawerVar(true);
		} catch (err: any) {
			await sweetMixinErrorAlert(getErrorMessage(err));
		} finally {
			setAdding(false);
		}
	};

	const reviewOf = (item: OrderItem) => reviews.find((ele) => ele.productId === item.productId);

	const itemAction = (item: OrderItem) => {
		if (order?.orderStatus !== OrderStatus.DELIVERED) return null;
		const review = reviewOf(item);
		return (
			<button type="button" className={'rate-btn'} onClick={() => setRateItem(item)}>
				{review && <Rating value={review.reviewRating} readOnly size="small" />}
				{review ? t('Edit') : t('Leave a Rating')}
			</button>
		);
	};

	return (
		<>
			<Link href={'/mypage?category=orders'} className={'back-link'}>
				<ArrowBackRoundedIcon /> {t('Order History')}
			</Link>
			{loading && !order && <Skeleton variant="rounded" height={420} />}
			{error && !order && (
				<EmptyState title={t('We could not find this order')}>
					<Button variant="contained" onClick={() => refetch()}>
						{t('Try again')}
					</Button>
				</EmptyState>
			)}
			{order && (
				<>
					<OrderTracker order={order} index={0} count={1} itemAction={itemAction} />
					<Box className={'order-actions'}>
						{order.paymentStatus === PaymentStatus.PENDING && (
							<Link href={`/checkout/success?order=${order.orderGroupCode}`}>
								<Button variant="contained" component={'span'}>
									{t('Finish the payment')}
								</Button>
							</Link>
						)}
						{[OrderStatus.DELIVERED, OrderStatus.CANCELLED].includes(order.orderStatus) && (
							<Button variant="contained" disabled={adding} onClick={buyAgainHandler}>
								{t('Buy it again')}
							</Button>
						)}
						{order.orderStatus === OrderStatus.PLACED && (
							<Button variant="outlined" color="error" disabled={cancelling} onClick={cancelHandler}>
								{t('Cancel Order')}
							</Button>
						)}
						<Link href={'/cs'}>
							<Button variant="outlined" component={'span'}>
								{t('Get help')}
							</Button>
						</Link>
					</Box>
					<Box className={'detail-addresses'}>
						<Box>
							<h3>{t('Shipping Address')}</h3>
							<p>
								{order.orderAddress.firstName} {order.orderAddress.lastName}
							</p>
							<p>
								{[
									order.orderAddress.address,
									order.orderAddress.city,
									order.orderAddress.region,
									order.orderAddress.zipCode,
									order.orderAddress.country,
								]
									.filter(Boolean)
									.join(', ')}
							</p>
							<p>{order.orderAddress.phone}</p>
							<p>{order.orderAddress.email}</p>
						</Box>
						{order.orderNote && (
							<Box>
								<h3>{t('Order Notes')}</h3>
								<p>{order.orderNote}</p>
							</Box>
						)}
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
		</>
	);
};

export default OrderDetail;
