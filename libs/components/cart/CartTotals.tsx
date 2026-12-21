import React from 'react';
import { Box } from '@mui/material';
import { CartSummary } from '../../types/order/order';
import { useMoney } from '../common/PriceTag';

/** "Card Totals" box of the cart and checkout screens **/
const CartTotals = ({ summary, children }: { summary?: CartSummary; children?: React.ReactNode }) => {
	const money = useMoney();

	return (
		<Box className={'cart-totals'}>
			<Box className={'line'}>
				<span>Sub-total</span>
				<strong>{money(summary?.subtotal ?? 0)}</strong>
			</Box>
			<Box className={'line'}>
				<span>Shipping</span>
				<strong>{summary?.shipping ? money(summary.shipping) : 'Free'}</strong>
			</Box>
			<Box className={'line'}>
				<span>Discount{summary?.discount && summary.couponCode ? ` (${summary.couponCode})` : ''}</span>
				<strong className={summary?.discount ? 'minus' : ''}>
					{summary?.discount ? `-${money(summary.discount)}` : money(0)}
				</strong>
			</Box>
			<Box className={'line'}>
				<span>Tax</span>
				<strong>{money(0)}</strong>
			</Box>
			<Box className={'line total'}>
				<span>Total</span>
				<strong>{money(summary?.total ?? 0)} USD</strong>
			</Box>
			{children}
		</Box>
	);
};

export default CartTotals;
