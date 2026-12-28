import { CartItem, cartVar, compareVar, couponVar, currencyVar, savedVar } from '../apollo/store';
import { Product, ProductOption } from './types/product/product';
import { ProductOptionGroup } from './enums/product.enum';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from './sweetAlert';
import { flyToCart } from './motion';
import { i18n } from 'next-i18next/pages';

const COMPARE_KEY = 'compareList';
const CART_KEY = 'cartItems';
const CURRENCY_KEY = 'currency';
const COUPON_KEY = 'couponCode';
const SAVED_KEY = 'savedItems';
const PENDING_KEY = 'pendingOrder';
const VIEWED_KEY = 'viewedProducts';
const VIEWED_MAX = 20;
export const COMPARE_MAX = 4;

/** called once in _app to bring back what the guest had before **/
export const restoreShopState = () => {
	if (typeof window === 'undefined') return;
	try {
		const compare = localStorage.getItem(COMPARE_KEY);
		if (compare) compareVar(JSON.parse(compare));
		const cart = localStorage.getItem(CART_KEY);
		if (cart) cartVar(JSON.parse(cart));
		const saved = localStorage.getItem(SAVED_KEY);
		if (saved) savedVar(JSON.parse(saved));
		const currency = localStorage.getItem(CURRENCY_KEY);
		if (currency) currencyVar(JSON.parse(currency));
		couponVar(localStorage.getItem(COUPON_KEY) ?? '');
	} catch (err) {
		console.log('ERROR, restoreShopState:', err);
	}
};

export const saveCurrency = (value: { currencyCode: string; currencySymbol: string; currencyRate: number }) => {
	currencyVar(value);
	localStorage.setItem(CURRENCY_KEY, JSON.stringify(value));
};

/** RECENTLY VIEWED: product ids of this browser, the newest first **/
export const readViewed = (): string[] => {
	try {
		return JSON.parse(localStorage.getItem(VIEWED_KEY) ?? '[]');
	} catch {
		return [];
	}
};

export const rememberViewed = (productId: string) => {
	const list = [productId, ...readViewed().filter((ele) => ele !== productId)].slice(0, VIEWED_MAX);
	localStorage.setItem(VIEWED_KEY, JSON.stringify(list));
};

/** PRICE **/
export const getFinalPrice = (product: { productPrice: number; productSalePrice?: number | null }): number => {
	return product.productSalePrice ?? product.productPrice;
};

export const isDealOn = (endsAt?: Date | string | null): boolean => !!endsAt && new Date(endsAt).getTime() > Date.now();

export const getDiscountPercent = (product: { productPrice: number; productSalePrice?: number | null }): number => {
	if (!product.productSalePrice) return 0;
	return Math.round(((product.productPrice - product.productSalePrice) / product.productPrice) * 100);
};

/** price and stock for the chosen variant: deltas add up, stock is the lowest of product and options **/
export const getVariantState = (product: Product, selected: { [group: string]: string }) => {
	const chosen: ProductOption[] = product.productOptions.filter((ele) => selected[ele.optionGroup] === ele.optionValue);
	const delta = chosen.reduce((sum, ele) => sum + (ele.optionPriceDelta ?? 0), 0);
	const stock = chosen.reduce((min, ele) => Math.min(min, ele.optionStock ?? 0), product.productStock);

	return {
		price: product.productPrice + delta,
		salePrice: product.productSalePrice ? product.productSalePrice + delta : null,
		stock: stock,
	};
};

export const getOptionGroups = (product: Product): ProductOptionGroup[] => {
	const groups: ProductOptionGroup[] = [];
	product.productOptions.forEach((ele) => {
		if (!groups.includes(ele.optionGroup)) groups.push(ele.optionGroup);
	});
	return groups;
};

export const getDefaultOptions = (product: Product): { [group: string]: string } => {
	const selected: { [group: string]: string } = {};
	getOptionGroups(product).forEach((group) => {
		const first = product.productOptions.find((ele) => ele.optionGroup === group && ele.optionStock > 0);
		const fallback = product.productOptions.find((ele) => ele.optionGroup === group);
		selected[group] = (first ?? fallback)?.optionValue ?? '';
	});
	return selected;
};

/** COMPARE **/
export const saveCompare = (list: string[]) => {
	compareVar(list);
	localStorage.setItem(COMPARE_KEY, JSON.stringify(list));
};

export const toggleCompare = async (productId: string) => {
	const list = [...compareVar()];
	const index = list.indexOf(productId);
	if (index > -1) list.splice(index, 1);
	else {
		if (list.length >= COMPARE_MAX) {
			await sweetMixinErrorAlert(
				i18n
					? i18n.t('You can compare up to {{n}} products', { n: COMPARE_MAX })
					: `You can compare up to ${COMPARE_MAX} products`,
			);
			return;
		}
		list.push(productId);
	}
	saveCompare(list);
	if (index < 0) await sweetTopSmallSuccessAlert('Added to compare', 800);
};

/** CART **/
export const cartItemKey = (item: { productId: string; itemOptions: { optionValue: string }[] }): string =>
	item.productId + '|' + item.itemOptions.map((ele) => ele.optionValue).join('|');

const saveCart = (list: CartItem[]) => {
	cartVar(list);
	localStorage.setItem(CART_KEY, JSON.stringify(list));
};

export const updateCartQuantity = (key: string, quantity: number) => {
	saveCart(cartVar().map((ele) => (cartItemKey(ele) === key ? { ...ele, itemQuantity: Math.max(1, quantity) } : ele)));
};

export const removeFromCart = (key: string) => {
	saveCart(cartVar().filter((ele) => cartItemKey(ele) !== key));
};

/** SAVED FOR LATER **/
const saveSaved = (list: CartItem[]) => {
	savedVar(list);
	localStorage.setItem(SAVED_KEY, JSON.stringify(list));
};

export const saveForLater = (key: string) => {
	const item = cartVar().find((ele) => cartItemKey(ele) === key);
	if (!item) return;
	saveSaved([item, ...savedVar().filter((ele) => cartItemKey(ele) !== key)]);
	removeFromCart(key);
};

export const moveToCart = (key: string) => {
	const item = savedVar().find((ele) => cartItemKey(ele) === key);
	if (!item) return;
	const exist = cartVar().some((ele) => cartItemKey(ele) === key);
	if (exist)
		updateCartQuantity(key, cartVar().find((ele) => cartItemKey(ele) === key)!.itemQuantity + item.itemQuantity);
	else saveCart([...cartVar(), item]);
	removeSaved(key);
};

export const removeSaved = (key: string) => {
	saveSaved(savedVar().filter((ele) => cartItemKey(ele) !== key));
};

export const saveCoupon = (code: string) => {
	couponVar(code);
	if (code) localStorage.setItem(COUPON_KEY, code);
	else localStorage.removeItem(COUPON_KEY);
};

export const clearCart = () => {
	saveCart([]);
	saveCoupon('');
};

/** the order that is being paid on the provider's page, its products stay in the cart until it is paid **/
export const getPendingOrder = (): string => localStorage.getItem(PENDING_KEY) ?? '';
export const setPendingOrder = (orderGroupCode: string) => {
	if (orderGroupCode) localStorage.setItem(PENDING_KEY, orderGroupCode);
	else localStorage.removeItem(PENDING_KEY);
};

/** what getCartSummary and createOrder take **/
export const toCartItems = (list: CartItem[]) =>
	list.map((ele) => ({ productId: ele.productId, itemQuantity: ele.itemQuantity, itemOptions: ele.itemOptions }));

/** the server price wins: keep the saved cart in line with getCartSummary **/
export const syncCartPrices = (
	lines: { productId: string; itemOptions: { optionValue: string }[]; itemPrice: number; available: boolean }[],
) => {
	let changed = false;
	const list = cartVar().map((ele) => {
		const line = lines.find((item) => item.available && cartItemKey(item) === cartItemKey(ele));
		if (line && line.itemPrice !== ele.itemPrice) {
			changed = true;
			return { ...ele, itemPrice: line.itemPrice };
		}
		return ele;
	});
	if (changed) saveCart(list);
};
export const addToCart = async (
	product: Product,
	quantity: number = 1,
	selected: { [group: string]: string } = getDefaultOptions(product),
	from?: Element | null,
) => {
	const variant = getVariantState(product, selected);
	if (variant.stock < 1) {
		await sweetMixinErrorAlert('This product is out of stock');
		return;
	}

	const itemOptions = Object.keys(selected).map((group) => ({ optionGroup: group, optionValue: selected[group] }));
	const key = cartItemKey;

	const list: CartItem[] = [...cartVar()];
	const newItem: CartItem = {
		productId: product._id,
		itemTitle: product.productTitle,
		itemImage: product.productImages[0],
		itemPrice: variant.salePrice ?? variant.price,
		itemQuantity: quantity,
		itemOptions: itemOptions,
		sellerId: product.memberId,
	};
	const exist = list.find((ele) => key(ele) === key(newItem));
	if (exist) exist.itemQuantity = Math.min(exist.itemQuantity + quantity, variant.stock);
	else list.push(newItem);

	saveCart(list);
	if (!flyToCart(from)) await sweetTopSmallSuccessAlert('Added to cart', 800);
};
