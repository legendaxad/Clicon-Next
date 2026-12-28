import React, { useState } from 'react';
import { useTranslation } from 'next-i18next/pages';
import { Box, Button, TextField } from '@mui/material';
import { saveCoupon } from '../../shop';
import { useMoney } from '../common/PriceTag';

interface CouponBoxProps {
	couponCode: string;
	discount?: number;
	message: string;
	setMessage: (value: string) => void;
}

/** the coupon only goes on the cart, the server says if it counts and what it is worth **/
const CouponBox = ({ couponCode, discount, message, setMessage }: CouponBoxProps) => {
	const { t } = useTranslation('common');
	const money = useMoney();
	const [text, setText] = useState<string>('');

	/** HANDLERS **/
	const applyHandler = (e: React.FormEvent) => {
		e.preventDefault();
		const code = text.trim().toUpperCase();
		if (!code) return;
		setMessage('');
		saveCoupon(code);
	};

	if (couponCode) {
		return (
			<Box className={'coupon-box applied'}>
				<span>
					<b>{couponCode}</b> {discount ? t('saves you {{amount}}', { amount: money(discount) }) : ''}
				</span>
				<button type="button" onClick={() => saveCoupon('')}>
					{t('Remove')}
				</button>
			</Box>
		);
	}
	return (
		<form className={'coupon-box'} onSubmit={applyHandler}>
			<TextField
				size="small"
				fullWidth
				value={text}
				onChange={(e) => setText(e.target.value)}
				inputProps={{
					'aria-label': t('Coupon code') as string,
					placeholder: t('Coupon code'),
					autoCapitalize: 'characters',
				}}
				error={!!message}
				helperText={message ? t(message) : undefined}
			/>
			<Button type="submit" variant="outlined" disabled={!text.trim()}>
				{t('Apply')}
			</Button>
		</form>
	);
};

export default CouponBox;
