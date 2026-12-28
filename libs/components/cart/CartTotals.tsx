import React from 'react';
import { useReactiveVar } from '@apollo/client';
import { useTranslation } from 'next-i18next/pages';
import { Box } from '@mui/material';
import { currencyVar } from '../../../apollo/store';
import { CartSummary } from '../../types/order/order';
import { formatMoney, useMoney } from '../common/PriceTag';

const dollar = { currencyCode: 'USD', currencySymbol: '$', currencyRate: 1 };

interface CartTotalsProps {
	summary?: CartSummary;
	loading?: boolean;
	children?: React.ReactNode;
}

/** the sums of the cart and the checkout, all of them calculated by the server **/
const CartTotals = ({ summary, loading = false, children }: CartTotalsProps) => {
	const { t } = useTranslation('common');
	const money = useMoney();
	const currency = useReactiveVar(currencyVar);

	return (
		<Box className={`cart-totals ${loading ? 'updating' : ''}`} aria-busy={loading}>
			<Box className={'line'}>
				<span>{t('Products')}</span>
				<strong>{summary ? money(summary.subtotal) : ''}</strong>
			</Box>
			{!!summary?.discount && (
				<Box className={'line'}>
					<span>
						{t('Coupon')} {summary.couponCode}
					</span>
					<strong className={'minus'}>-{money(summary.discount)}</strong>
				</Box>
			)}
			{!!summary?.pointsDiscount && (
				<Box className={'line'}>
					<span>{t('{{n}} points', { n: summary.pointsUsed })}</span>
					<strong className={'minus'}>-{money(summary.pointsDiscount)}</strong>
				</Box>
			)}
			<Box className={'line'}>
				<span>{t('Shipping')}</span>
				<strong>{summary ? (summary.shipping ? money(summary.shipping) : t('Free')) : ''}</strong>
			</Box>
			<Box className={'line total'} aria-live={'polite'}>
				<span>{t('Total')}</span>
				<strong>{summary ? money(summary.total) : ''}</strong>
			</Box>
			{summary && currency.currencyCode !== 'USD' && (
				<p className={'charge-note'}>
					{t('You are charged {{amount}} in US dollars.', { amount: formatMoney(summary.total, dollar) })}
				</p>
			)}
			{children}
		</Box>
	);
};

export default CartTotals;
