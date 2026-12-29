import { splitTitle } from './designs';

describe('splitTitle', () => {
	it.each([
		['Apple iPhone 15 Pro 128GB - Natural Titanium', 'Apple', 'iPhone 15 Pro', 'Natural Titanium'],
		['Amazon Basics Power Bank 10,000 mAh', 'Amazon Basics', 'Power Bank 10,000 mAh', ''],
		['Amazon Basics Retro Bluetooth Speaker, 40 W - Walnut', 'Amazon Basics', 'Retro Bluetooth Speaker', 'Walnut'],
		['Sony PlayStation 5 Disc Edition with DualSense Controller', 'Sony', 'PlayStation 5 Disc Edition', ''],
		['OnePlus 9 Pro 5G 256GB - Pine Green', 'OnePlus', 'OnePlus 9 Pro 5G', 'Pine Green'],
	])('%s', (title, brand, name, finish) => {
		expect(splitTitle(title, brand)).toEqual({ name, finish });
	});
});
