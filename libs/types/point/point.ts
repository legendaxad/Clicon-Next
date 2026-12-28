import { PointType } from '../../enums/point.enum';
import { TotalCounter } from '../common';

export interface PointHistory {
	_id: string;
	pointType: PointType;
	pointAmount: number;
	orderId: string;
	orderCode: string;
	createdAt: Date;
}

export interface MyPoints {
	memberPoints: number;
	/** what the balance is worth in USD **/
	pointsValue: number;
	list: PointHistory[];
	metaCounter: TotalCounter[];
}
