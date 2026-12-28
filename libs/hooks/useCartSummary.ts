import { useEffect, useState } from 'react';
import { useQuery, useReactiveVar } from '@apollo/client';
import { GET_CART_SUMMARY } from '../../apollo/user/query';
import { cartVar, couponVar } from '../../apollo/store';
import { CartSummary } from '../types/order/order';
import { ShippingMethod } from '../enums/order.enum';
import { cartItemKey, saveCoupon, syncCartPrices, toCartItems } from '../shop';

interface CartSummaryOptions {
	skip?: boolean;
	shippingMethod?: ShippingMethod;
	usePoints?: boolean;
}

const QUANTITY_WAIT = 250;

/** prices, stock, shipping and totals of the cart. All of them come from the server, the page only shows them **/
const useCartSummary = ({ skip = false, shippingMethod, usePoints }: CartSummaryOptions = {}) => {
	const cart = useReactiveVar(cartVar);
	const couponCode = useReactiveVar(couponVar);
	const [items, setItems] = useState(cart);
	const [summary, setSummary] = useState<CartSummary | undefined>(undefined);
	const [couponMessage, setCouponMessage] = useState<string>('');

	/** APOLLO REQUESTS **/
	const { data, loading, error, refetch } = useQuery(GET_CART_SUMMARY, {
		fetchPolicy: 'network-only',
		variables: {
			input: { items: toCartItems(items), couponCode: couponCode || undefined, shippingMethod, usePoints },
		},
		skip: skip || items.length === 0,
		notifyOnNetworkStatusChange: true,
	});
	const result: CartSummary | undefined = data?.getCartSummary;

	/** LIFECYCLES **/
	useEffect(() => {
		// fast taps on + and - ask the server once
		const timer = setTimeout(() => setItems(cart), QUANTITY_WAIT);
		return () => clearTimeout(timer);
	}, [cart]);

	useEffect(() => {
		// the last answer stays on screen while the next one is on its way
		if (!result) return;
		setSummary(result);
		syncCartPrices(result.lines ?? []);
		if (result.couponProblem) {
			setCouponMessage(result.couponProblem);
			saveCoupon('');
		}
	}, [result]);

	const lineOf = (key: string) => summary?.lines.find((ele) => cartItemKey(ele) === key);
	const hasProblem = cart.some((ele) => lineOf(cartItemKey(ele))?.available === false);

	return {
		cart,
		couponCode,
		couponMessage,
		setCouponMessage,
		summary: cart.length ? summary : undefined,
		// also true while a changed quantity still waits for its request
		loading: loading || items !== cart,
		error,
		refetch,
		lineOf,
		hasProblem,
	};
};

export default useCartSummary;
