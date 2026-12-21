export enum OrderStatus {
	PLACED = 'PLACED',
	PACKAGING = 'PACKAGING',
	ON_THE_ROAD = 'ON_THE_ROAD',
	DELIVERED = 'DELIVERED',
	CANCELLED = 'CANCELLED',
}

export enum PaymentMethod {
	CASH = 'CASH',
	VENMO = 'VENMO',
	PAYPAL = 'PAYPAL',
	AMAZON_PAY = 'AMAZON_PAY',
	CARD = 'CARD',
}

export enum PaymentStatus {
	UNPAID = 'UNPAID',
	PAID = 'PAID',
	REFUNDED = 'REFUNDED',
}
