import { OrderStatus, PaymentMethod, PaymentStatus } from '../../enums/order.enum';
import { Member } from '../member/member';
import { TotalCounter } from '../common';

export interface OrderItemOption {
	optionGroup: string;
	optionValue: string;
}

export interface OrderItem {
	productId: string;
	itemTitle: string;
	itemImage?: string;
	itemSku?: string;
	itemPrice: number;
	itemQuantity: number;
	itemOptions: OrderItemOption[];
}

export interface OrderAddress {
	firstName: string;
	lastName: string;
	companyName?: string;
	address: string;
	country: string;
	region?: string;
	city: string;
	zipCode?: string;
	email: string;
	phone: string;
}

export interface OrderActivity {
	activityStatus: OrderStatus;
	activityText: string;
	createdAt: Date;
}

export interface Order {
	_id: string;
	orderCode: string;
	orderGroupCode: string;
	orderStatus: OrderStatus;
	paymentMethod: PaymentMethod;
	paymentStatus: PaymentStatus;
	orderPaymentCard?: string;
	orderItems: OrderItem[];
	orderSubtotal: number;
	orderDiscount: number;
	orderShipping: number;
	orderTotal: number;
	orderCoupon?: string;
	orderAddress: OrderAddress;
	orderNote?: string;
	orderActivities: OrderActivity[];
	expectedAt?: Date;
	deliveredAt?: Date;
	cancelledAt?: Date;
	memberId: string;
	sellerId: string;
	createdAt: Date;
	updatedAt: Date;
	sellerData?: Member;
	memberData?: Member;
}

export interface Orders {
	list: Order[];
	metaCounter: TotalCounter[];
}

export interface OrderGroup {
	orderGroupCode: string;
	groupTotal: number;
	orders: Order[];
	createdAt: Date;
}

export interface CartLine {
	productId: string;
	itemTitle: string;
	itemImage?: string;
	itemPrice: number;
	itemRegularPrice: number;
	itemQuantity: number;
	itemStock: number;
	itemOptions: OrderItemOption[];
	sellerId?: string;
	sellerName?: string;
	available: boolean;
	problem?: string;
}

export interface CartSummary {
	lines: CartLine[];
	subtotal: number;
	discount: number;
	shipping: number;
	total: number;
	sellerCount: number;
	couponCode?: string;
	couponProblem?: string;
}

export interface LiveActivity {
	productId: string;
	productTitle: string;
	productImage?: string;
	buyerName: string;
	buyerCity: string;
	createdAt: Date;
}

export interface OrderStats {
	totalOrders: number;
	pendingOrders: number;
	completedOrders: number;
	cancelledOrders: number;
}
