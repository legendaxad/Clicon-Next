import { OrderStatus, PaymentMethod, ShippingMethod } from '../../enums/order.enum';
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
	shippingMethod?: ShippingMethod;
	/** true spends as many loyalty points as the cart allows **/
	usePoints?: boolean;
}

export interface OrderInput {
	items: OrderItemInput[];
	couponCode?: string;
	shippingMethod?: ShippingMethod;
	/** true spends as many loyalty points as the cart allows **/
	usePoints?: boolean;
	paymentMethod: PaymentMethod;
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
