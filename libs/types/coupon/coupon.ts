import { CouponStatus, CouponType } from '../../enums/coupon.enum';
import { MetaCounter } from '../common';

export interface Coupon {
	_id: string;
	couponCode: string;
	couponStatus: CouponStatus;
	couponType: CouponType;
	couponValue: number;
	couponMinAmount: number;
	couponMaxUses?: number;
	couponUsed: number;
	couponDesc?: string;
	couponExpiresAt?: Date;
	memberId?: string;
	createdAt: Date;
	updatedAt: Date;
}

export interface Coupons {
	list: Coupon[];
	metaCounter: MetaCounter[];
}

export interface CouponInput {
	couponCode: string;
	couponType: CouponType;
	couponValue: number;
	couponMinAmount?: number;
	couponMaxUses?: number;
	couponDesc?: string;
	couponExpiresAt?: string;
}

export interface CouponsInquiry {
	page: number;
	limit: number;
	search: {
		couponStatus?: CouponStatus;
	};
}
