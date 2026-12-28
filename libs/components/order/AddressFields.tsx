import React from 'react';
import { Box, MenuItem, TextField } from '@mui/material';
import { useTranslation } from 'next-i18next/pages';
import { OrderAddress } from '../../types/order/order';
import { T } from '../../types/common';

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

/** what the browser may fill in by itself **/
const autoComplete: { [key in keyof OrderAddress]?: string } = {
	firstName: 'given-name',
	lastName: 'family-name',
	companyName: 'organization',
	address: 'street-address',
	region: 'address-level1',
	city: 'address-level2',
	zipCode: 'postal-code',
	email: 'email',
	phone: 'tel',
};

/** trims the values and drops the empty optional ones, ready for OrderAddressInput **/
export const cleanAddress = (address: OrderAddress): T => {
	const result: T = {};
	Object.keys(emptyAddress).forEach((key) => {
		const value = String((address as T)[key] ?? '').trim();
		if (value) result[key] = value;
	});
	return result;
};

/** '' when the field is fine, otherwise what is wrong with it **/
export const addressProblem = (address: OrderAddress, key: keyof OrderAddress): string => {
	const value = String(address[key] ?? '').trim();
	if (requiredAddressKeys.includes(key) && !value) return 'Please fill this in';
	if (key === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'This email looks incomplete';
	if (key === 'phone' && value.replace(/\D/g, '').length < 7) return 'This phone number looks too short';
	return '';
};

export const isAddressComplete = (address: OrderAddress) =>
	requiredAddressKeys.every((key) => !addressProblem(address, key));

interface AddressFieldsProps {
	address: OrderAddress;
	onChange: (address: OrderAddress) => void;
	/** true after the first try to go on: shows what is missing right at its field **/
	checked?: boolean;
}

/** the address form of the checkout, also used by settings and the address dialog **/
const AddressFields = ({ address, onChange, checked = false }: AddressFieldsProps) => {
	const { t } = useTranslation('common');
	const changeHandler = (key: keyof OrderAddress, value: string) => onChange({ ...address, [key]: value });

	const field = (key: keyof OrderAddress, label: string, type: string = 'text') => {
		const required = requiredAddressKeys.includes(key);
		const problem = checked ? addressProblem(address, key) : '';
		return (
			<Box className={'field'}>
				<label htmlFor={`address-${key}`}>
					{t(label)} {!required && <span className={'optional'}>{t('(Optional)')}</span>}
				</label>
				<TextField
					fullWidth
					size="small"
					id={`address-${key}`}
					type={type}
					value={address[key] ?? ''}
					onChange={(e) => changeHandler(key, e.target.value)}
					error={!!problem}
					helperText={problem ? t(problem) : undefined}
					inputProps={{ autoComplete: autoComplete[key], 'aria-required': required, maxLength: 200 }}
				/>
			</Box>
		);
	};

	return (
		<Box className={'grid address-fields'}>
			<Box className={'field-row name'}>
				{field('firstName', 'First name')}
				{field('lastName', 'Last name')}
				{field('companyName', 'Company Name')}
			</Box>
			{field('address', 'Address')}
			<Box className={'field-row four'}>
				<Box className={'field'}>
					<label id={'address-country-label'}>{t('Country')}</label>
					<TextField
						select
						fullWidth
						size="small"
						value={address.country}
						onChange={(e) => changeHandler('country', e.target.value)}
						SelectProps={{ SelectDisplayProps: { 'aria-labelledby': 'address-country-label' } }}
					>
						{countries.map((country) => (
							<MenuItem key={country} value={country}>
								{country}
							</MenuItem>
						))}
					</TextField>
				</Box>
				{field('region', 'Region/State')}
				{field('city', 'City')}
				{field('zipCode', 'Zip Code')}
			</Box>
			<Box className={'field-row two'}>
				{field('email', 'Email', 'email')}
				{field('phone', 'Phone Number', 'tel')}
			</Box>
		</Box>
	);
};

export default AddressFields;
