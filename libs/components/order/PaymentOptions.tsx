import React from 'react';
import { Box, Radio } from '@mui/material';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import CreditCardOutlinedIcon from '@mui/icons-material/CreditCardOutlined';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import PhoneIphoneOutlinedIcon from '@mui/icons-material/PhoneIphoneOutlined';
import { PaymentMethod } from '../../enums/order.enum';
import { useTranslation } from 'next-i18next/pages';

export const paymentOptions = [
	{ value: PaymentMethod.CASH, label: 'Cash on Delivery', icon: <PaymentsOutlinedIcon /> },
	{ value: PaymentMethod.VENMO, label: 'Venmo', icon: <PhoneIphoneOutlinedIcon /> },
	{ value: PaymentMethod.PAYPAL, label: 'Paypal', icon: <AccountBalanceWalletOutlinedIcon /> },
	{ value: PaymentMethod.AMAZON_PAY, label: 'Amazon Pay', icon: <ShoppingBagOutlinedIcon /> },
	{ value: PaymentMethod.CARD, label: 'Debit/Credit Card', icon: <CreditCardOutlinedIcon /> },
];

export const paymentLabel = (method: PaymentMethod) =>
	paymentOptions.find((ele) => ele.value === method)?.label ?? method;

/** the payment row of screen 14 Checkout **/
const PaymentOptions = ({ value, onChange }: { value: PaymentMethod; onChange: (value: PaymentMethod) => void }) => {
	const { t } = useTranslation('common');
	return (
		<Box className={'payment-options'} role="radiogroup">
			{paymentOptions.map((option) => (
				<Box
					key={option.value}
					className={`payment-option ${value === option.value ? 'active' : ''}`}
					onClick={() => onChange(option.value)}
				>
					<span className={'icon'}>{option.icon}</span>
					<span className={'label'}>{t(option.label)}</span>
					<Radio checked={value === option.value} size="small" inputProps={{ 'aria-label': option.label }} />
				</Box>
			))}
		</Box>
	);
};

export default PaymentOptions;
