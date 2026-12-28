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

/** the server writes order activities in English; the ones with a store name or a number inside need a phrase of their own **/
export const activityPhrase = (text: string): { key: string; values: { [key: string]: string } } => {
	const packing = text.match(/^Your order is successfully verified and (.+) is packing it\.$/);
	if (packing) return { key: '{{store}} checked your order and is packing it.', values: { store: packing[1] } };

	if (text.startsWith('Cancelled automatically')) {
		const key = 'Canceled automatically, the seller did not confirm it in time.';
		return { key: text.includes('on its way back') ? `${key} Your payment is on its way back.` : key, values: {} };
	}
	return { key: text, values: {} };
};
