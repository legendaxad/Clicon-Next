import React from 'react';
import { Box, MenuItem, TextField } from '@mui/material';
import { OrderAddress } from '../../types/order/order';
import { T } from '../../types/common';
import { useTranslation } from 'next-i18next/pages';

export const countries = ['United States', 'South Korea', 'Uzbekistan', 'United Kingdom', 'Germany', 'Japan', 'Canada'];

export const emptyAddress: OrderAddress = {
	firstName: '',
	lastName: '',
	companyName: '',
	address: '',
	country: 'United States',
	region: '',
	city: '',
	zipCode: '',
	email: '',
	phone: '',
};

export const requiredAddressKeys: (keyof OrderAddress)[] = [
	'firstName',
	'lastName',
	'address',
	'country',
	'city',
	'email',
	'phone',
];

/** trims the values and drops the empty optional ones, ready for OrderAddressInput **/
export const cleanAddress = (address: OrderAddress): T => {
	const result: T = {};
	Object.keys(emptyAddress).forEach((key) => {
		const value = String((address as T)[key] ?? '').trim();
		if (value) result[key] = value;
	});
	return result;
};

export const isAddressComplete = (address: OrderAddress) =>
	requiredAddressKeys.every((key) => String(address[key] ?? '').trim() !== '');

interface AddressFieldsProps {
	address: OrderAddress;
	onChange: (address: OrderAddress) => void;
}

/** the billing form of checkout (14), also used by settings (34) and the address dialog (31) **/
const AddressFields = ({ address, onChange }: AddressFieldsProps) => {
	const { t } = useTranslation('common');
	const changeHandler = (key: keyof OrderAddress, value: string) => onChange({ ...address, [key]: value });

	const field = (key: keyof OrderAddress, label: string, required: boolean = true, type: string = 'text') => (
		<Box className={'field'}>
			<label>
				{t(label)} {!required && <span className={'optional'}>{t('(Optional)')}</span>}
			</label>
			<TextField
				fullWidth
				size="small"
				type={type}
				value={address[key] ?? ''}
				onChange={(e) => changeHandler(key, e.target.value)}
				inputProps={{ 'aria-label': label }}
			/>
		</Box>
	);

	return (
		<Box className={'grid address-fields'}>
			<Box className={'field-row name'}>
				{field('firstName', 'First name')}
				{field('lastName', 'Last name')}
				{field('companyName', 'Company Name', false)}
			</Box>
			{field('address', 'Address')}
			<Box className={'field-row four'}>
				<Box className={'field'}>
					<label>{t('Country')}</label>
					<TextField
						select
						fullWidth
						size="small"
						value={address.country}
						onChange={(e) => changeHandler('country', e.target.value)}
					>
						{countries.map((country) => (
							<MenuItem key={country} value={country}>
								{country}
							</MenuItem>
						))}
					</TextField>
				</Box>
				{field('region', 'Region/State', false)}
				{field('city', 'City')}
				{field('zipCode', 'Zip Code', false)}
			</Box>
			<Box className={'field-row two'}>
				{field('email', 'Email', true, 'email')}
				{field('phone', 'Phone Number')}
			</Box>
		</Box>
	);
};

export default AddressFields;
