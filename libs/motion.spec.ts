import { can3d, getOpenedProduct, openProduct } from './motion';
import { Product } from './types/product/product';

const product = { _id: 'p1', productTitle: 'PlayStation 5' } as Product;
const router = { push: jest.fn().mockResolvedValue(true), prefetch: jest.fn().mockResolvedValue(undefined) } as any;

const setReducedMotion = (matches: boolean) => {
	window.matchMedia = jest.fn().mockReturnValue({ matches }) as any;
};
const cardWithPhoto = () => {
	const card = document.createElement('div');
	card.appendChild(document.createElement('img'));
	return card;
};

describe('motion', () => {
	beforeEach(() => {
		jest.clearAllMocks();
		setReducedMotion(false);
		delete (document as any).startViewTransition;
		delete (navigator as any).connection;
	});

	it('skips 3D for people who asked for less motion or less data', () => {
		expect(can3d()).toBe(true);
		setReducedMotion(true);
		expect(can3d()).toBe(false);
		setReducedMotion(false);
		(navigator as any).connection = { saveData: true };
		expect(can3d()).toBe(false);
	});

	it('opens the product page in browsers without page transitions', async () => {
		await openProduct(router, product, cardWithPhoto());
		expect(router.push).toHaveBeenCalledWith('/shop/detail?id=p1');
		expect(getOpenedProduct('p1')?.product).toBe(product);
		expect(getOpenedProduct('p2')).toBeNull();
	});

	it('opens the product page inside a transition once it is prefetched', async () => {
		const start = jest.fn((change: () => Promise<void>) => ({ ready: Promise.resolve(), finished: change() }));
		(document as any).startViewTransition = start;
		await openProduct(router, product, cardWithPhoto());
		expect(start).toHaveBeenCalledTimes(1);
		expect(router.push).toHaveBeenCalledTimes(1);
	});

	it('opens the product page without a transition when the prefetch fails', async () => {
		const start = jest.fn();
		(document as any).startViewTransition = start;
		router.prefetch.mockRejectedValueOnce(new Error('offline'));
		await openProduct(router, product, cardWithPhoto());
		expect(start).not.toHaveBeenCalled();
		expect(router.push).toHaveBeenCalledTimes(1);
	});
});
