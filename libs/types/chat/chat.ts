import { Member } from '../member/member';

/** clicon-api sends these over its chat WebSocket, not over GraphQL **/
export interface ChatMessage {
	_id: string;
	messageText: string;
	memberId: string;
	createdAt: string;
	memberData: Pick<Member, '_id' | 'memberFullName' | 'memberImage' | 'memberType'>;
}

/** who the server says we are; no memberId means a guest **/
export interface ChatMe {
	memberId: string;
	memberType: string;
}

export type ChatStatus = 'connecting' | 'open' | 'offline';
