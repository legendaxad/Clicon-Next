import React from 'react';
import moment from 'moment';
import {
	Avatar,
	AvatarGroup,
	Box,
	Chip,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TableRow,
} from '@mui/material';
import { Order } from '../../../types/order/order';
import { PaymentStatus } from '../../../enums/order.enum';
import { paymentStatusLabels } from '../../../order';
import { getImageUrl } from '../../../utils';
import { formatMoney } from '../../common/PriceTag';
import { paymentLabel } from '../../order/PaymentOptions';
import { orderStatusColor, statusLabel } from '../../seller/orders/SellerOrderList';
import { useTranslation } from 'next-i18next/pages';

const usd = { currencyCode: 'USD', currencySymbol: '$', currencyRate: 1 };

interface AdminOrderListProps {
	orders: Order[];
	freshIds: string[];
	openOrderHandler: (order: Order) => void;
}

export const AdminOrderList = ({ orders, freshIds, openOrderHandler }: AdminOrderListProps) => {
	const { t } = useTranslation('common');
	return (
		<TableContainer className={'panel-table'}>
			<Table>
				<TableHead>
					<TableRow>
						<TableCell>{t('Order')}</TableCell>
						<TableCell>{t('Buyer')}</TableCell>
						<TableCell>{t('Store')}</TableCell>
						<TableCell>{t('Items')}</TableCell>
						<TableCell>{t('Total')}</TableCell>
						<TableCell>{t('Payment')}</TableCell>
						<TableCell>{t('Status')}</TableCell>
					</TableRow>
				</TableHead>
				<TableBody>
					{orders.length === 0 && (
						<TableRow>
							<TableCell colSpan={7} className={'empty'}>
								{t('No orders match these filters.')}
							</TableCell>
						</TableRow>
					)}
					{orders.map((order) => {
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
											<strong>{order.memberData?.memberFullName ?? order.orderAddress.firstName}</strong>
											<span>{order.memberData?.memberEmail ?? order.orderAddress.email}</span>
										</div>
									</Box>
								</TableCell>
								<TableCell>{order.sellerData?.memberStoreName ?? '-'}</TableCell>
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
							</TableRow>
						);
					})}
				</TableBody>
			</Table>
		</TableContainer>
	);
};
