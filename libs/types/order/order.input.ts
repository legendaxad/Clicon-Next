import { OrderStatus, PaymentMethod } from '../../enums/order.enum';
import { Direction } from '../../enums/common.enum';
import { OrderAddress, OrderItemOption } from './order';

export interface OrderItemInput {
	productId: string;
	itemQuantity: number;
	itemOptions?: OrderItemOption[];
}

export interface CartInput {
	items: OrderItemInput[];
	couponCode?: string;
}

export interface CardInput {
	cardName: string;
	cardNumber: string;
	cardExpiry: string;
	cardCvc: string;
}

export interface OrderInput {
	items: OrderItemInput[];
	couponCode?: string;
	paymentMethod: PaymentMethod;
	card?: CardInput;
	orderAddress: OrderAddress;
	orderNote?: string;
}

export interface OrdersInquiry {
	page: number;
	limit: number;
	sort?: string;
	direction?: Direction;
	search: {
		orderStatus?: OrderStatus;
		text?: string;
	};
}
