import React from 'react';
import { useReactiveVar } from '@apollo/client';
import { currencyVar } from '../../../apollo/store';

/** converts USD prices with the rate picked in the top bar **/
export const formatMoney = (
	value: number,
	currency: { currencySymbol: string; currencyRate: number; currencyCode: string },
) => {
	const amount = (value ?? 0) * currency.currencyRate;
	const digits = ['KRW', 'UZS'].includes(currency.currencyCode) ? 0 : 2;
	const text = amount.toLocaleString('en-US', {
		minimumFractionDigits: amount % 1 === 0 ? 0 : digits,
		maximumFractionDigits: digits,
	});
	return currency.currencyCode === 'UZS' ? `${text} ${currency.currencySymbol}` : `${currency.currencySymbol}${text}`;
};

export const useMoney = () => {
	const currency = useReactiveVar(currencyVar);
	return (value: number) => formatMoney(value, currency);
};

interface PriceTagProps {
	price: number;
	salePrice?: number | null;
	size?: 'small' | 'medium' | 'large';
}

const PriceTag = ({ price, salePrice, size = 'small' }: PriceTagProps) => {
	const money = useMoney();

	return (
		<div className={`price-tag ${size}`}>
			{salePrice ? (
				<>
					<del>{money(price)}</del>
					<span className={'final'}>{money(salePrice)}</span>
				</>
			) : (
				<span className={'final'}>{money(price)}</span>
			)}
		</div>
	);
};

export default PriceTag;
