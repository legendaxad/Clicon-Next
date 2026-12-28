import React, { useEffect, useState } from 'react';
import { Box, Button, Dialog, IconButton } from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { useMutation } from '@apollo/client';
import { UPDATE_MEMBER_ADDRESS } from '../../../apollo/user/mutation';
import AddressFields, { cleanAddress, emptyAddress, isAddressComplete } from '../order/AddressFields';
import { OrderAddress } from '../../types/order/order';
import { AddressType } from '../../enums/member.enum';
import { T } from '../../types/common';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../sweetAlert';
import { getErrorMessage } from '../../auth';
import { useTranslation } from 'next-i18next/pages';

interface AddressModalProps {
	addressType: AddressType | null;
	address?: OrderAddress | null;
	fallback?: Partial<OrderAddress>;
	onClose: () => void;
	onSaved: () => void;
}

/** edit the billing or the shipping address **/
const AddressModal = ({ addressType, address, fallback, onClose, onSaved }: AddressModalProps) => {
	const { t } = useTranslation('common');
	const [form, setForm] = useState<OrderAddress>(emptyAddress);
	const [saving, setSaving] = useState<boolean>(false);
	const [checked, setChecked] = useState<boolean>(false);

	/** APOLLO REQUESTS **/
	const [updateMemberAddress] = useMutation(UPDATE_MEMBER_ADDRESS);

	/** LIFECYCLES **/
	useEffect(() => {
		if (!addressType) return;
		setChecked(false);
		const { __typename, ...rest } = (address ?? {}) as T;
		setForm({ ...emptyAddress, ...(address ? rest : fallback) });
		// only when the dialog opens, so typing is never reset
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [addressType]);

	/** HANDLERS **/
	const saveHandler = async () => {
		if (!addressType || saving) return;
		setChecked(true);
		if (!isAddressComplete(form)) return;
		try {
			setSaving(true);
			await updateMemberAddress({ variables: { input: { addressType: addressType, address: cleanAddress(form) } } });
			await sweetTopSmallSuccessAlert('Address saved', 1200);
			onSaved();
			onClose();
		} catch (err: any) {
			await sweetMixinErrorAlert(getErrorMessage(err));
		} finally {
			setSaving(false);
		}
	};

	return (
		<Dialog
			open={Boolean(addressType)}
			onClose={onClose}
			maxWidth={false}
			PaperProps={{ className: 'mypage-dialog address-dialog' }}
		>
			<Box className={'dialog-head'}>
				<h3>{addressType === AddressType.SHIPPING ? t('Shipping Address') : t('Billing Address')}</h3>
				<IconButton onClick={onClose} aria-label={t('Close')}>
					<CloseRoundedIcon />
				</IconButton>
			</Box>
			<Box className={'dialog-body'}>
				<AddressFields address={form} onChange={setForm} checked={checked} />
				<Button variant="contained" className={'submit'} disabled={saving} onClick={saveHandler}>
					{saving ? t('Saving...') : t('Save Changes')}
				</Button>
			</Box>
		</Dialog>
	);
};

export default AddressModal;
