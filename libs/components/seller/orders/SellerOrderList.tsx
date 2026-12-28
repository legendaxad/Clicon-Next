import React from 'react';
import moment from 'moment';
import {
	Avatar,
	AvatarGroup,
	Box,
	Button,
	Chip,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TableRow,
} from '@mui/material';
import { Order } from '../../../types/order/order';
import { OrderStatus, PaymentStatus } from '../../../enums/order.enum';
import { paymentStatusLabels } from '../../../order';
import { getImageUrl } from '../../../utils';
import { formatMoney } from '../../common/PriceTag';
import { paymentLabel } from '../../order/PaymentOptions';
import { useTranslation } from 'next-i18next/pages';

export const orderStatusColor: Record<string, 'default' | 'info' | 'warning' | 'primary' | 'success' | 'error'> = {
	PLACED: 'info',
	PACKAGING: 'warning',
	ON_THE_ROAD: 'primary',
	DELIVERED: 'success',
	CANCELLED: 'error',
};
export const nextStep: { [key: string]: { status: OrderStatus; label: string } } = {
	PLACED: { status: OrderStatus.PACKAGING, label: 'Start packing' },
	PACKAGING: { status: OrderStatus.ON_THE_ROAD, label: 'Hand to courier' },
	ON_THE_ROAD: { status: OrderStatus.DELIVERED, label: 'Mark delivered' },
};
export const statusLabel = (status: OrderStatus) => status.replace(/_/g, ' ');
const usd = { currencyCode: 'USD', currencySymbol: '$', currencyRate: 1 };

interface SellerOrderListProps {
	orders: Order[];
	freshIds: string[];
	openOrderHandler: (order: Order) => void;
	moveOrderHandler: (order: Order, status: OrderStatus) => void;
}

export const SellerOrderList = ({ orders, freshIds, openOrderHandler, moveOrderHandler }: SellerOrderListProps) => {
	const { t } = useTranslation('common');
	return (
		<TableContainer className={'panel-table'}>
			<Table>
				<TableHead>
					<TableRow>
						<TableCell>{t('Order')}</TableCell>
						<TableCell>{t('Customer')}</TableCell>
						<TableCell>{t('Items')}</TableCell>
						<TableCell>{t('Total')}</TableCell>
						<TableCell>{t('Payment')}</TableCell>
						<TableCell>{t('Status')}</TableCell>
						<TableCell align="right">{t('Next step')}</TableCell>
					</TableRow>
				</TableHead>
				<TableBody>
					{orders.length === 0 && (
						<TableRow>
							<TableCell colSpan={7} className={'empty'}>
								{t('No orders here yet. New orders show up on this page by themselves.')}
							</TableCell>
						</TableRow>
					)}
					{orders.map((order) => {
						const step = nextStep[order.orderStatus];
						const itemCount = order.orderItems.reduce((sum, ele) => sum + ele.itemQuantity, 0);
						return (
							<TableRow
								key={order._id}
								hover
								className={`clickable ${freshIds.includes(order._id) ? 'fresh-row' : ''}`}
								onClick={() => openOrderHandler(order)}
							>
								<TableCell>
									<Box className={'order-cell'}>
										<strong>#{order.orderCode}</strong>
										<span>{moment(order.createdAt).format('D MMM YYYY, h:mm A')}</span>
									</Box>
								</TableCell>
								<TableCell>
									<Box className={'member-cell'}>
										<Avatar src={getImageUrl(order.memberData?.memberImage)} sx={{ width: 32, height: 32 }} />
										<div>
											<strong>
												{order.orderAddress.firstName} {order.orderAddress.lastName}
											</strong>
											<span>{order.orderAddress.city}</span>
										</div>
									</Box>
								</TableCell>
								<TableCell>
									<Box className={'items-cell'}>
										<AvatarGroup max={3} className={'thumbs'}>
											{order.orderItems.map((item, index) => (
												<Avatar key={index} variant="rounded" src={getImageUrl(item.itemImage)} />
											))}
										</AvatarGroup>
										<span>
											{itemCount} {t('pcs')}
										</span>
									</Box>
								</TableCell>
								<TableCell>
									<strong>{formatMoney(order.orderTotal, usd)}</strong>
								</TableCell>
								<TableCell>
									<Box className={'order-cell'}>
										<span>{t(paymentLabel(order.paymentMethod))}</span>
										<Chip
											size="small"
											variant="outlined"
											label={t(paymentStatusLabels[order.paymentStatus])}
											color={
												order.paymentStatus === PaymentStatus.PAID
													? 'success'
													: order.paymentStatus === PaymentStatus.REFUNDED
														? 'default'
														: 'warning'
											}
										/>
									</Box>
								</TableCell>
								<TableCell>
									<Chip
										size="small"
										label={t(statusLabel(order.orderStatus))}
										color={orderStatusColor[order.orderStatus]}
									/>
								</TableCell>
								<TableCell align="right">
									{step ? (
										<Button
											size="small"
											variant="contained"
											onClick={(e) => {
												e.stopPropagation();
												moveOrderHandler(order, step.status);
											}}
										>
											{t(step.label)}
										</Button>
									) : (
										<span className={'muted'}>-</span>
									)}
								</TableCell>
							</TableRow>
						);
					})}
				</TableBody>
			</Table>
		</TableContainer>
	);
};
