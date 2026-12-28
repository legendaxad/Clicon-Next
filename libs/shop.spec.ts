import { cartVar, couponVar, savedVar } from '../apollo/store';
import { Product } from './types/product/product';
import {
	addToCart,
	clearCart,
	getDefaultOptions,
	getDiscountPercent,
	getVariantState,
	moveToCart,
	restoreShopState,
	saveCoupon,
	saveForLater,
	syncCartPrices,
	updateCartQuantity,
	cartItemKey,
} from './shop';
import { sweetMixinErrorAlert } from './sweetAlert';

jest.mock('./sweetAlert', () => ({ sweetMixinErrorAlert: jest.fn(), sweetTopSmallSuccessAlert: jest.fn() }));

const product = {
	_id: 'laptop',
	productTitle: 'Laptop',
	productImages: ['laptop.jpg'],
	productPrice: 1000,
	productSalePrice: 900,
	productStock: 5,
	memberId: 'seller',
	productOptions: [
		{ optionGroup: 'MEMORY', optionValue: '8GB', optionPriceDelta: 0, optionStock: 0 },
		{ optionGroup: 'MEMORY', optionValue: '16GB', optionPriceDelta: 100, optionStock: 3 },
	],
} as unknown as Product;

beforeEach(() => {
	localStorage.clear();
	clearCart();
	jest.clearAllMocks();
});

describe('prices and variants', () => {
	it('adds the option price to the normal and the sale price, and uses the lowest stock', () => {
		expect(getVariantState(product, { MEMORY: '16GB' })).toEqual({ price: 1100, salePrice: 1000, stock: 3 });
	});

	it('picks the first option that is in stock', () => {
		expect(getDefaultOptions(product)).toEqual({ MEMORY: '16GB' });
	});

	it('shows the discount in percent, or 0 without a sale', () => {
		expect(getDiscountPercent({ productPrice: 80, productSalePrice: 60 })).toBe(25);
		expect(getDiscountPercent({ productPrice: 80, productSalePrice: null })).toBe(0);
	});
});

describe('cart', () => {
	it('joins the same product into one line and stops at the stock', async () => {
		await addToCart(product, 2);
		await addToCart(product, 2);

		expect(cartVar()).toHaveLength(1);
		expect(cartVar()[0]).toMatchObject({ itemPrice: 1000, itemQuantity: 3 });
	});

	it('does not add a sold out option', async () => {
		await addToCart(product, 1, { MEMORY: '8GB' });

		expect(cartVar()).toHaveLength(0);
		expect(sweetMixinErrorAlert).toHaveBeenCalled();
	});

	it('never goes under 1 item', async () => {
		await addToCart(product);
		updateCartQuantity(cartItemKey(cartVar()[0]), 0);

		expect(cartVar()[0].itemQuantity).toBe(1);
	});

	it('takes the new price from the server', async () => {
		await addToCart(product);
		const { productId, itemOptions } = cartVar()[0];
		syncCartPrices([{ productId, itemOptions, itemPrice: 950, available: true }]);

		expect(cartVar()[0].itemPrice).toBe(950);
	});

	it('comes back after a page reload', async () => {
		await addToCart(product);
		saveCoupon('SAVE10');
		cartVar([]);
		couponVar('');
		restoreShopState();

		expect(cartVar()[0].productId).toBe('laptop');
		expect(couponVar()).toBe('SAVE10');
	});
});

describe('saved for later', () => {
	it('moves a line out of the cart and back with its quantity', async () => {
		await addToCart(product, 2);
		const key = cartItemKey(cartVar()[0]);
		saveForLater(key);
		expect(cartVar()).toHaveLength(0);
		expect(savedVar()).toHaveLength(1);

		moveToCart(key);
		expect(cartVar()[0]).toMatchObject({ productId: 'laptop', itemQuantity: 2 });
		expect(savedVar()).toHaveLength(0);
	});
});
