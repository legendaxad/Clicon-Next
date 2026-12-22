import { makeVar } from '@apollo/client';
import { CustomJwtPayload } from '../libs/types/customJwtPayload';

export const themeVar = makeVar<{ mode: 'light' | 'dark' }>({ mode: 'light' });

/** the store has its own light/dark choice, separate from the panels **/
export const storeThemeVar = makeVar<{ mode: 'light' | 'dark' }>({ mode: 'light' });

export const userVar = makeVar<CustomJwtPayload>({
	_id: '',
	memberType: '',
	memberStatus: '',
	memberAuthType: '',
	memberEmail: '',
	memberFullName: '',
	memberPhone: '',
	memberImage: '',
	memberVerified: false,
	memberStoreName: '',
	memberStoreLogo: '',
});

/** CURRENCY: prices come in USD, PriceTag converts with the rate from getCurrencyRates **/
export interface CurrencyState {
	currencyCode: string;
	currencySymbol: string;
	currencyRate: number;
}
export const currencyVar = makeVar<CurrencyState>({ currencyCode: 'USD', currencySymbol: '$', currencyRate: 1 });

/** COMPARE: up to 4 product ids, saved in localStorage so guests can use it **/
export const compareVar = makeVar<string[]>([]);

/** CART: lines saved in localStorage; the server re-checks every price and stock at checkout (phase 3) **/
export interface CartItem {
	productId: string;
	itemTitle: string;
	itemImage: string;
	itemPrice: number;
	itemQuantity: number;
	itemOptions: { optionGroup: string; optionValue: string }[];
	sellerId: string;
}
export const cartVar = makeVar<CartItem[]>([]);

/** COUPON: applied on the cart page, sent again with the order at checkout **/
export const couponVar = makeVar<string>('');
