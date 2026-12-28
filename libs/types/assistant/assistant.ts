import { Product } from '../product/product';

export interface AssistantMessage {
	role: 'user' | 'assistant';
	content: string;
	products?: Product[];
}
