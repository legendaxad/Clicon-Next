import { MetaCounter } from '../common';

export interface Newsletter {
	_id: string;
	newsletterEmail: string;
	couponCode?: string;
	memberId?: string;
	createdAt: Date;
}

export interface Newsletters {
	list: Newsletter[];
	metaCounter: MetaCounter[];
}
