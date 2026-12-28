import React from 'react';
import { Box, Button } from '@mui/material';
import { useTranslation } from 'next-i18next/pages';
import { OrderAddress } from '../../types/order/order';

interface AddressBoxProps {
	title: string;
	address?: OrderAddress | null;
	onEdit: () => void;
}

const AddressBox = ({ title, address, onEdit }: AddressBoxProps) => {
	const { t } = useTranslation('common');
	return (
		<Box className={'address-box'}>
			<h3>{title}</h3>
			{address ? (
				<>
					<p className={'name'}>
						{address.firstName} {address.lastName}
					</p>
					<p>
						{[address.address, address.city, address.region, address.zipCode, address.country]
							.filter(Boolean)
							.join(', ')}
					</p>
					<p>{address.phone}</p>
					<p>{address.email}</p>
				</>
			) : (
				<p>{t('Nothing saved yet. Save it once and skip the typing at the checkout.')}</p>
			)}
			<Button variant="outlined" onClick={onEdit}>
				{address ? t('Edit Address') : t('Add Address')}
			</Button>
		</Box>
	);
};

export default AddressBox;
