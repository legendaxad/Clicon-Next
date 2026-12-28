import { getReferrer } from './index';

jest.mock('../../apollo/client', () => ({ initializeApollo: jest.fn(), restartWsClient: jest.fn() }));

describe('getReferrer', () => {
	it('keeps pages of this website with their query', () => {
		expect(getReferrer('/checkout')).toBe('/checkout');
		expect(getReferrer('/shop/detail?id=1#reviews')).toBe('/shop/detail?id=1#reviews');
	});

	it('refuses other websites and scripts', () => {
		expect(getReferrer('https://evil.example')).toBeNull();
		expect(getReferrer('//evil.example')).toBeNull();
		expect(getReferrer('/\\evil.example')).toBeNull();
		expect(getReferrer('javascript:alert(1)')).toBeNull();
		expect(getReferrer(undefined)).toBeNull();
	});
});
