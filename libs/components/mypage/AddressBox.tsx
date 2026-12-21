import React from 'react';
import { Box, Button } from '@mui/material';
import { OrderAddress } from '../../types/order/order';

interface AddressBoxProps {
	title: string;
	address?: OrderAddress | null;
	onEdit: () => void;
}

/** billing / shipping address card of screens 27 and 31 **/
const AddressBox = ({ title, address, onEdit }: AddressBoxProps) => {
	return (
		<Box className={'mypage-box address-box'}>
			<h4 className={'box-title'}>{title}</h4>
			<Box className={'box-body'}>
				{address ? (
					<>
						<strong>
							{address.firstName} {address.lastName}
						</strong>
						<p className={'line'}>
							{address.address}, {address.city}
							{address.region ? `, ${address.region}` : ''}
							{address.zipCode ? ` ${address.zipCode}` : ''}, {address.country}
						</p>
						<p>
							<span>Phone Number:</span> {address.phone}
						</p>
						<p>
							<span>Email:</span> {address.email}
						</p>
					</>
				) : (
					<p className={'empty'}>No {title.toLowerCase()} saved yet.</p>
				)}
				<Button variant="outlined" className={'outline-btn'} onClick={onEdit}>
					{address ? 'Edit Address' : 'Add Address'}
				</Button>
			</Box>
		</Box>
	);
};

export default AddressBox;
