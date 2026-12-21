import { CommentGroup, CommentStatus } from '../../enums/comment.enum';
import { MetaCounter } from '../common';
import { Member } from '../member/member';

export interface Comment {
	_id: string;
	commentStatus: CommentStatus;
	commentGroup: CommentGroup;
	commentContent: string;
	commentRefId: string;
	memberId: string;
	createdAt: Date;
	updatedAt: Date;
	memberData?: Member;
}

export interface Comments {
	list: Comment[];
	metaCounter: MetaCounter[];
}

export interface CommentsInquiry {
	page: number;
	limit: number;
	search: { commentRefId: string };
}
