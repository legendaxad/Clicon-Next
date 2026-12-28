import { OrderStatus, PaymentStatus } from './enums/order.enum';

/** words for order and payment states, the same in the account, the checkout and the notifications **/
export const orderStatusLabels: { [key in OrderStatus]: string } = {
	[OrderStatus.PLACED]: 'Order Placed',
	[OrderStatus.PACKAGING]: 'Packaging',
	[OrderStatus.ON_THE_ROAD]: 'On The Road',
	[OrderStatus.DELIVERED]: 'Delivered',
	[OrderStatus.CANCELLED]: 'Order canceled',
};

export const paymentStatusLabels: { [key in PaymentStatus]: string } = {
	[PaymentStatus.UNPAID]: 'Pay on delivery',
	[PaymentStatus.PENDING]: 'Waiting for payment',
	[PaymentStatus.PAID]: 'Paid',
	[PaymentStatus.FAILED]: 'Not paid',
	[PaymentStatus.REFUND_PENDING]: 'Refund on its way',
	[PaymentStatus.REFUNDED]: 'Refunded',
};
