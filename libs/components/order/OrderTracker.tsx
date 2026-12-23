import React from 'react';
import moment from 'moment';
import { Box } from '@mui/material';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import HandshakeOutlinedIcon from '@mui/icons-material/HandshakeOutlined';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import { Order, OrderItem } from '../../types/order/order';
import { OrderStatus } from '../../enums/order.enum';
import AppImage from '../common/AppImage';
import { useMoney } from '../common/PriceTag';
import { paymentLabel } from './PaymentOptions';
import { useTranslation } from 'next-i18next/pages';

const steps = [
	{ status: OrderStatus.PLACED, label: 'Order Placed', icon: <ReceiptLongOutlinedIcon /> },
	{ status: OrderStatus.PACKAGING, label: 'Packaging', icon: <Inventory2OutlinedIcon /> },
	{ status: OrderStatus.ON_THE_ROAD, label: 'On The Road', icon: <LocalShippingOutlinedIcon /> },
	{ status: OrderStatus.DELIVERED, label: 'Delivered', icon: <HandshakeOutlinedIcon /> },
];

const activityIcon = (status: OrderStatus) => {
	if (status === OrderStatus.CANCELLED) return <CancelOutlinedIcon />;
	if (status === OrderStatus.DELIVERED) return <CheckCircleOutlineRoundedIcon />;
	return steps.find((ele) => ele.status === status)?.icon;
};

/** screen 18 Track Order detail, one block per seller order **/
interface OrderTrackerProps {
	order: Order;
	index: number;
	count: number;
	/** /mypage order detail (29) adds "Leave a Rating" to each product **/
	itemAction?: (item: OrderItem) => React.ReactNode;
}

const OrderTracker = ({ order, index, count, itemAction }: OrderTrackerProps) => {
	const { t } = useTranslation('common');
	const money = useMoney();
	const cancelled = order.orderStatus === OrderStatus.CANCELLED;
	const current = steps.findIndex((ele) => ele.status === order.orderStatus);
	const itemCount = order.orderItems.reduce((sum, ele) => sum + ele.itemQuantity, 0);
	const progress = cancelled ? 0 : (Math.max(current, 0) / (steps.length - 1)) * 100;

	return (
		<Box className={`order-tracker ${cancelled ? 'cancelled' : ''}`}>
			{count > 1 && (
				<p className={'package-label'}>
					{t('Package')} {index + 1} {t('of')} {count} {t('· sold by')}{' '}
					<strong>{order.sellerData?.memberStoreName}</strong>
				</p>
			)}
			<Box className={'tracker-head'}>
				<Box>
					<h3>#{order.orderCode}</h3>
					<p>
						{itemCount} {t('Products • Order Placed in')} {moment(order.createdAt).format('D MMM, YYYY [at] h:mm A')}
					</p>
				</Box>
				<strong className={'total'}>{money(order.orderTotal)}</strong>
			</Box>

			<p className={'expected'}>
				{cancelled ? (
					<>
						{t('This order was cancelled')} {order.cancelledAt && moment(order.cancelledAt).format('D MMM, YYYY')}.
					</>
				) : order.orderStatus === OrderStatus.DELIVERED ? (
					<>
						{t('Delivered on')} <strong>{moment(order.deliveredAt).format('D MMM, YYYY')}</strong>
					</>
				) : (
					<>
						{t('Order expected arrival')} <strong>{moment(order.expectedAt).format('D MMM, YYYY')}</strong>
					</>
				)}
			</p>

			{!cancelled && (
				<Box className={'steps'}>
					<Box className={'bar'}>
						<span style={{ width: `${progress}%` }} />
					</Box>
					{steps.map((step, stepIndex) => (
						<Box
							key={step.status}
							className={`step ${stepIndex <= current ? 'done' : ''} ${stepIndex === current ? 'current' : ''}`}
						>
							<span className={'dot'} />
							<span className={'icon'}>{step.icon}</span>
							<span className={'label'}>{t(step.label)}</span>
						</Box>
					))}
				</Box>
			)}

			<Box className={'tracker-body'}>
				<Box className={'activity'}>
					<h4>{t('Order Activity')}</h4>
					{[...order.orderActivities].reverse().map((activity, activityIndex) => (
						<Box key={activityIndex} className={`activity-row ${activity.activityStatus.toLowerCase()}`}>
							<span className={'icon'}>{activityIcon(activity.activityStatus)}</span>
							<Box>
								<p>{activity.activityText}</p>
								<span>{moment(activity.createdAt).format('D MMM, YYYY [at] h:mm A')}</span>
							</Box>
						</Box>
					))}
				</Box>
				<Box className={'items'}>
					<h4>
						{t('Product')} <span>({String(order.orderItems.length).padStart(2, '0')})</span>
					</h4>
					{order.orderItems.map((item, itemIndex) => (
						<Box key={itemIndex} className={'item'}>
							<AppImage src={item.itemImage} alt={item.itemTitle} sizes={'80px'} />
							<Box className={'info'}>
								<p>{item.itemTitle}</p>
								{item.itemOptions.length > 0 && (
									<span className={'options'}>{item.itemOptions.map((ele) => ele.optionValue).join(' · ')}</span>
								)}
								<span>
									{item.itemQuantity} {t('x')} {money(item.itemPrice)}
								</span>
							</Box>
							{itemAction && <Box className={'item-action'}>{itemAction(item)}</Box>}
						</Box>
					))}
					<Box className={'payment'}>
						<span>
							{t(paymentLabel(order.paymentMethod))}
							{order.orderPaymentCard ? ` ${order.orderPaymentCard}` : ''}
						</span>
						<span className={`pay-status ${order.paymentStatus.toLowerCase()}`}>{t(order.paymentStatus)}</span>
					</Box>
				</Box>
			</Box>
		</Box>
	);
};

export default OrderTracker;
