import { InquiryStatus } from '../../enums/inquiry.enum';
import { MetaCounter } from '../common';

export interface InquiryInput {
	inquiryName: string;
	inquiryEmail: string;
	inquirySubject: string;
	inquiryMessage: string;
}

export interface Inquiry {
	_id: string;
	inquiryStatus: InquiryStatus;
	inquiryName: string;
	inquiryEmail: string;
	inquirySubject: string;
	inquiryMessage: string;
	memberId?: string;
	createdAt: Date;
}

export interface Inquiries {
	list: Inquiry[];
	metaCounter: MetaCounter[];
}
