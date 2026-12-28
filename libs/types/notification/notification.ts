import { AlertType, NotificationStatus, NotificationType } from '../../enums/notification.enum';
import { OrderStatus } from '../../enums/order.enum';
import { TotalCounter } from '../common';
import { Product } from '../product/product';

export interface Notification {
	_id: string;
	notificationType: NotificationType;
	notificationStatus: NotificationStatus;
	notificationTitle: string;
	notificationImage?: string;
	notificationPrice?: number;
	orderStatus?: OrderStatus;
	productId?: string;
	orderId?: string;
	createdAt: Date;
}

export interface Notifications {
	list: Notification[];
	metaCounter: TotalCounter[];
	waitCounter: TotalCounter[];
}

export interface Alert {
	_id: string;
	alertType: AlertType;
	alertPrice?: number;
	productId: string;
	createdAt: Date;
	productData?: Product;
}
