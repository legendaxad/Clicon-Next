import { MetaCounter } from '../common';
import { Member } from '../member/member';
import { Product } from '../product/product';

export interface Review {
	_id: string;
	reviewStatus: string;
	reviewRating: number;
	reviewContent: string;
	reviewReply?: string;
	repliedAt?: Date;
	productId: string;
	orderId: string;
	memberId: string;
	sellerId: string;
	createdAt: Date;
	updatedAt: Date;
	memberData?: Member;
	productData?: Product;
	sellerData?: Member;
}

export interface RatingCount {
	rating: number;
	count: number;
}

export interface Reviews {
	list: Review[];
	metaCounter: MetaCounter[];
	averageRating?: number;
	ratingCounts?: RatingCount[];
}
