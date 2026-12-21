import { CardBrand, MemberAuthType, MemberStatus, MemberType } from '../../enums/member.enum';
import { OrderAddress } from '../order/order';
import { MetaCounter } from '../common';

export interface MemberCard {
	_id: string;
	cardBrand: CardBrand;
	cardLast4: string;
	cardName: string;
	cardExpiry: string;
	createdAt?: Date;
}

export interface Member {
	_id: string;
	memberType: MemberType;
	memberStatus: MemberStatus;
	memberAuthType: MemberAuthType;
	memberEmail: string;
	memberFullName: string;
	memberPhone?: string;
	memberImage: string;
	memberDesc?: string;
	memberVerified: boolean;
	memberStoreName?: string;
	memberStoreLogo?: string;
	memberStoreDesc?: string;
	memberProducts: number;
	memberSales: number;
	memberOrders: number;
	memberReviews: number;
	memberLikes: number;
	memberViews: number;
	memberBillingAddress?: OrderAddress | null;
	memberShippingAddress?: OrderAddress | null;
	memberCards?: MemberCard[];
	approvedAt?: Date;
	deletedAt?: Date;
	createdAt: Date;
	updatedAt: Date;
	accessToken?: string;
}

export interface Members {
	list: Member[];
	metaCounter: MetaCounter[];
}
