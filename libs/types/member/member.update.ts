import { MemberStatus, MemberType } from '../../enums/member.enum';

export interface MemberUpdate {
	memberFullName?: string;
	memberPhone?: string;
	memberImage?: string;
	memberDesc?: string;
	memberStoreName?: string;
	memberStoreLogo?: string;
	memberStoreDesc?: string;
}

export interface MemberUpdateByAdmin {
	_id: string;
	memberType?: MemberType;
	memberStatus?: MemberStatus;
}
