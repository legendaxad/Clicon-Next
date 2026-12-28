import React from 'react';
import { Box, Radio } from '@mui/material';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import CreditCardOutlinedIcon from '@mui/icons-material/CreditCardOutlined';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import PhoneIphoneOutlinedIcon from '@mui/icons-material/PhoneIphoneOutlined';
import { useTranslation } from 'next-i18next/pages';
import { PaymentMethod } from '../../enums/order.enum';
import { PaymentOption } from '../../types/order/order';

const paymentMethods = [
	{
		value: PaymentMethod.CARD,
		label: 'Debit/Credit Card',
		text: 'You enter your card on the secure page of our payment provider.',
		icon: <CreditCardOutlinedIcon />,
	},
	{
		value: PaymentMethod.CASH,
		label: 'Cash on Delivery',
		text: 'You pay the courier when the package arrives.',
		icon: <PaymentsOutlinedIcon />,
	},
	{ value: PaymentMethod.PAYPAL, label: 'Paypal', text: '', icon: <AccountBalanceWalletOutlinedIcon /> },
	{ value: PaymentMethod.VENMO, label: 'Venmo', text: '', icon: <PhoneIphoneOutlinedIcon /> },
	{ value: PaymentMethod.AMAZON_PAY, label: 'Amazon Pay', text: '', icon: <ShoppingBagOutlinedIcon /> },
];

export const paymentLabel = (method: PaymentMethod) =>
	paymentMethods.find((ele) => ele.value === method)?.label ?? method;

interface PaymentOptionsProps {
	options: PaymentOption[];
	value: PaymentMethod | null;
	onChange: (value: PaymentMethod) => void;
}

/** ways to pay. The server knows which ones are connected, the others are listed as not available yet **/
const PaymentOptions = ({ options, value, onChange }: PaymentOptionsProps) => {
	const { t } = useTranslation('common');
	const isReady = (method: PaymentMethod) => !!options.find((ele) => ele.paymentMethod === method)?.paymentAvailable;
	const ready = paymentMethods.filter((ele) => isReady(ele.value));
	const later = paymentMethods.filter((ele) => !isReady(ele.value));

	return (
		<Box className={'choice-list'} role={'radiogroup'} aria-label={t('Payment') as string}>
			{ready.map((ele) => (
				<label key={ele.value} className={`choice ${value === ele.value ? 'active' : ''}`}>
					<Radio checked={value === ele.value} onChange={() => onChange(ele.value)} />
					<span className={'text'}>
						<b>{t(ele.label)}</b>
						{ele.text && <em>{t(ele.text)}</em>}
					</span>
					{ele.icon}
				</label>
			))}
			{later.length > 0 && (
				<p className={'choice-note'}>
					{t('Not available yet: {{list}}', { list: later.map((ele) => t(ele.label)).join(', ') })}
				</p>
			)}
		</Box>
	);
};

export default PaymentOptions;
