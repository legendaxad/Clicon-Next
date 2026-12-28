import { CardBrand, MemberAuthType, MemberStatus, MemberType } from '../../enums/member.enum';
import { OrderAddress } from '../order/order';
import { MetaCounter } from '../common';
import { MeFollowed } from '../follow/follow';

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
	memberFollowers: number;
	memberFollowings: number;
	memberBillingAddress?: OrderAddress | null;
	memberShippingAddress?: OrderAddress | null;
	memberCards?: MemberCard[];
	/** only in your own profile **/
	memberPoints?: number;
	approvedAt?: Date;
	deletedAt?: Date;
	createdAt: Date;
	updatedAt: Date;
	accessToken?: string;
	meFollowed?: MeFollowed[] | null;
}

export interface Members {
	list: Member[];
	metaCounter: MetaCounter[];
}
