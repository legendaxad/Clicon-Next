import { MemberAuthType, MemberStatus, MemberType } from '../../enums/member.enum';
import { MetaCounter } from '../common';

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
