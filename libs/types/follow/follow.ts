import { Member } from '../member/member';
import { Product } from '../product/product';
import { MetaCounter } from '../common';

export interface MeFollowed {
	followingId: string;
	followerId: string;
	myFollowing: boolean;
}

export interface Follower {
	_id: string;
	followingId: string;
	followerId: string;
	createdAt: Date;
	updatedAt: Date;
	followerData?: Member;
}

export interface Following {
	_id: string;
	followingId: string;
	followerId: string;
	createdAt: Date;
	updatedAt: Date;
	followingData?: Member;
	followingProducts?: Product[];
}

export interface Followers {
	list: Follower[];
	metaCounter: MetaCounter[];
}

export interface Followings {
	list: Following[];
	metaCounter: MetaCounter[];
}

export interface StoreFollowers {
	_id: string;
	memberFollowers: number;
	meFollowed?: MeFollowed[] | null;
}

export interface FollowerDay {
	date: string;
	count: number;
}

export interface FollowerStats {
	days: number;
	followers: number;
	newFollowers: number;
	followersChange?: number | null;
	daily: FollowerDay[];
}
