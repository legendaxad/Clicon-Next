import { Direction } from '../../enums/common.enum';

export interface FollowInquiry {
	page: number;
	limit: number;
	sort?: string;
	direction?: Direction;
	search?: {
		text?: string;
	};
}
