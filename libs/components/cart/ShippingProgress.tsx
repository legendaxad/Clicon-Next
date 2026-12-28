import React from 'react';
import { useTranslation } from 'next-i18next/pages';
import { Box } from '@mui/material';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import { CartSummary } from '../../types/order/order';
import { ShippingMethod } from '../../enums/order.enum';
import { useMoney } from '../common/PriceTag';

/** how far the cart is from free standard shipping, the limit comes from the server **/
const ShippingProgress = ({ summary }: { summary?: CartSummary }) => {
	const { t } = useTranslation('common');
	const money = useMoney();
	const freeFrom = summary?.shippingOptions.find(
		(ele) => ele.shippingMethod === ShippingMethod.STANDARD,
	)?.shippingFreeFrom;
	if (!summary || !freeFrom) return null;

	// the server looks at the amount after the coupon
	const amount = summary.subtotal - summary.discount;
	const missing = Math.max(freeFrom - amount, 0);
	return (
		<Box className={`shipping-progress ${missing ? '' : 'reached'}`}>
			<p>
				<LocalShippingOutlinedIcon />
				{missing
					? t('{{amount}} more for free standard shipping', { amount: money(missing) })
					: t('Your order ships free')}
			</p>
			<span className={'track'}>
				<span style={{ transform: `scaleX(${Math.min(amount / freeFrom, 1)})` }} />
			</span>
		</Box>
	);
};

export default ShippingProgress;
