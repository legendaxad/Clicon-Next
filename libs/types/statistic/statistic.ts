import { OrderStatus, PaymentStatus } from '../../enums/order.enum';

export interface StatPoint {
	date: string;
	revenue: number;
	orders: number;
}

export interface StatCount {
	key: string;
	count: number;
	amount?: number;
}

export interface TopProduct {
	_id: string;
	productTitle: string;
	productImage?: string;
	sold: number;
	revenue: number;
}

export interface TopSeller {
	_id: string;
	memberStoreName: string;
	memberImage?: string;
	orders: number;
	revenue: number;
}

export interface LowStockProduct {
	_id: string;
	productTitle: string;
	productImage?: string;
	productStock: number;
}

export interface TopCustomer {
	_id: string;
	memberFullName: string;
	memberImage?: string;
	orders: number;
	revenue: number;
}

export interface RecentOrder {
	_id: string;
	orderCode: string;
	orderStatus: OrderStatus;
	paymentStatus: PaymentStatus;
	buyerName: string;
	items: number;
	orderTotal: number;
	createdAt: Date;
}

export interface DashboardStats {
	days: number;
	revenue: number;
	revenueChange?: number | null;
	orders: number;
	ordersChange?: number | null;
	averageOrder: number;
	products: number;
	lowStockProducts: number;
	reviews: number;
	averageRating: number;
	buyers?: number | null;
	newBuyers?: number | null;
	sellers?: number | null;
	pendingSellers?: number | null;
	newInquiries?: number | null;
	notRepliedReviews?: number | null;
	followers?: number | null;
	newFollowers?: number | null;
	daily: StatPoint[];
	statusCounts: StatCount[];
	paymentCounts: StatCount[];
	categoryShare: StatCount[];
	topProducts: TopProduct[];
	topSellers?: TopSeller[] | null;
	lowStockList: LowStockProduct[];
	customers: number;
	returningCustomers: number;
	outOfStockProducts: number;
	topCustomers: TopCustomer[];
	recentOrders: RecentOrder[];
}
