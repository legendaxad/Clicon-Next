import React, { useEffect, useState } from 'react';
import { useMutation } from '@apollo/client';
import { Avatar, Box, Button, TextField } from '@mui/material';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import { CHANGE_PASSWORD, IMAGE_UPLOADER, UPDATE_MEMBER, UPDATE_MEMBER_ADDRESS } from '../../../apollo/user/mutation';
import { Member } from '../../types/member/member';
import { OrderAddress } from '../../types/order/order';
import { AddressType } from '../../enums/member.enum';
import { T } from '../../types/common';
import { Messages } from '../../config';
import { getImageUrl } from '../../utils';
import { acceptJwtToken, getErrorMessage } from '../../auth';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../sweetAlert';
import AddressFields, { cleanAddress, emptyAddress, isAddressComplete } from '../order/AddressFields';
import PasswordField from '../account/PasswordField';
import { useTranslation } from 'next-i18next/pages';

const toForm = (address?: OrderAddress | null, fallback: Partial<OrderAddress> = {}): OrderAddress => {
	if (!address) return { ...emptyAddress, ...fallback };
	const { __typename, ...rest } = address as T;
	return { ...emptyAddress, ...rest };
};

/** screen 34: account, billing / shipping address and password **/
const Settings = ({ profile, refetchProfile }: { profile: Member; refetchProfile: () => void }) => {
	const { t } = useTranslation('common');
	const [account, setAccount] = useState({ memberFullName: '', memberPhone: '', memberImage: '', memberDesc: '' });
	const [billing, setBilling] = useState<OrderAddress>(emptyAddress);
	const [shipping, setShipping] = useState<OrderAddress>(emptyAddress);
	const [password, setPassword] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
	const [saving, setSaving] = useState<string>('');

	/** APOLLO REQUESTS **/
	const [updateMember] = useMutation(UPDATE_MEMBER);
	const [updateMemberAddress] = useMutation(UPDATE_MEMBER_ADDRESS);
	const [changePassword] = useMutation(CHANGE_PASSWORD);
	const [imageUploader, { loading: uploading }] = useMutation(IMAGE_UPLOADER);

	/** LIFECYCLES **/
	useEffect(() => {
		setAccount({
			memberFullName: profile.memberFullName,
			memberPhone: profile.memberPhone ?? '',
			memberImage: profile.memberImage ?? '',
			memberDesc: profile.memberDesc ?? '',
		});
		const [firstName, ...rest] = profile.memberFullName.split(' ');
		const fallback = {
			firstName,
			lastName: rest.join(' '),
			email: profile.memberEmail,
			phone: profile.memberPhone ?? '',
		};
		setBilling(toForm(profile.memberBillingAddress, fallback));
		setShipping(toForm(profile.memberShippingAddress, fallback));
		// only when another profile arrives, so typing is never reset
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [profile._id]);

	/** HANDLERS **/
	const run = async (key: string, job: () => Promise<void>) => {
		if (saving) return;
		try {
			setSaving(key);
			await job();
		} catch (err: any) {
			await sweetMixinErrorAlert(getErrorMessage(err));
		} finally {
			setSaving('');
		}
	};

	const uploadHandler = async (event: React.ChangeEvent<HTMLInputElement>) => {
		try {
			const file = event.target.files?.[0];
			if (!file) return;
			if (!['image/png', 'image/jpg', 'image/jpeg', 'image/webp'].includes(file.type)) throw new Error(Messages.error5);
			const result = await imageUploader({ variables: { file, target: 'member' } });
			setAccount((prev) => ({ ...prev, memberImage: result.data.imageUploader }));
		} catch (err: any) {
			await sweetMixinErrorAlert(getErrorMessage(err));
		}
	};

	const saveAccountHandler = () =>
		run('account', async () => {
			const input: T = { memberFullName: account.memberFullName.trim() };
			if (account.memberPhone.trim()) input.memberPhone = account.memberPhone.trim();
			if (account.memberImage) input.memberImage = account.memberImage;
			input.memberDesc = account.memberDesc.trim();
			const result = await updateMember({ variables: { input } });
			acceptJwtToken(result.data?.updateMember?.accessToken);
			refetchProfile();
			await sweetTopSmallSuccessAlert('Account saved', 1200);
		});

	const saveAddressHandler = (addressType: AddressType, address: OrderAddress) =>
		run(addressType, async () => {
			if (!isAddressComplete(address)) throw new Error('Please fill in all fields that are not optional.');
			await updateMemberAddress({ variables: { input: { addressType, address: cleanAddress(address) } } });
			refetchProfile();
			await sweetTopSmallSuccessAlert('Address saved', 1200);
		});

	const changePasswordHandler = () =>
		run('password', async () => {
			if (password.newPassword.length < 8 || password.newPassword.length > 30) throw new Error(Messages.error9);
			if (password.newPassword !== password.confirmPassword) throw new Error(Messages.error6);
			const result = await changePassword({ variables: { input: password } });
			acceptJwtToken(result.data?.changePassword?.accessToken);
			setPassword({ currentPassword: '', newPassword: '', confirmPassword: '' });
			await sweetTopSmallSuccessAlert('Password changed', 1200);
		});

	return (
		<Box className={'mypage-settings'}>
			<Box className={'mypage-box'}>
				<h4 className={'box-title'}>{t('Account Setting')}</h4>
				<Box className={'box-body account-form'}>
					<Box className={'avatar-col'}>
						<Avatar src={getImageUrl(account.memberImage)} sx={{ width: 176, height: 176 }} />
						<Button component="label" variant="outlined" startIcon={<CloudUploadOutlinedIcon />} disabled={uploading}>
							{uploading ? t('Uploading...') : t('Change photo')}
							<input hidden type="file" accept="image/png,image/jpeg,image/webp" onChange={uploadHandler} />
						</Button>
					</Box>
					<Box className={'grid'}>
						<Box className={'field-row two'}>
							<Box className={'field'}>
								<label>{t('Full Name')}</label>
								<TextField
									size="small"
									value={account.memberFullName}
									onChange={(e) => setAccount({ ...account, memberFullName: e.target.value })}
								/>
							</Box>
							<Box className={'field'}>
								<label>{t('Email')}</label>
								<TextField size="small" value={profile.memberEmail} disabled />
							</Box>
						</Box>
						<Box className={'field-row two'}>
							<Box className={'field'}>
								<label>{t('Phone Number')}</label>
								<TextField
									size="small"
									value={account.memberPhone}
									onChange={(e) => setAccount({ ...account, memberPhone: e.target.value })}
								/>
							</Box>
							<Box className={'field'}>
								<label>
									{t('About me')} <span className={'optional'}>{t('(Optional)')}</span>
								</label>
								<TextField
									size="small"
									value={account.memberDesc}
									onChange={(e) => setAccount({ ...account, memberDesc: e.target.value.slice(0, 500) })}
								/>
							</Box>
						</Box>
						<Box>
							<Button
								variant="contained"
								className={'save-btn'}
								disabled={saving === 'account' || account.memberFullName.trim().length < 2}
								onClick={saveAccountHandler}
							>
								{saving === 'account' ? t('Saving...') : t('Save Changes')}
							</Button>
						</Box>
					</Box>
				</Box>
			</Box>

			<Box className={'address-row'}>
				{[
					{ type: AddressType.BILLING, title: 'Billing Address', value: billing, set: setBilling },
					{ type: AddressType.SHIPPING, title: 'Shipping Address', value: shipping, set: setShipping },
				].map((ele) => (
					<Box key={ele.type} className={'mypage-box'}>
						<h4 className={'box-title'}>{t(ele.title)}</h4>
						<Box className={'box-body'}>
							<AddressFields address={ele.value} onChange={ele.set} />
							<Box>
								<Button
									variant="contained"
									className={'save-btn'}
									disabled={saving === ele.type}
									onClick={() => saveAddressHandler(ele.type, ele.value)}
								>
									{saving === ele.type ? t('Saving...') : t('Save Changes')}
								</Button>
							</Box>
						</Box>
					</Box>
				))}
			</Box>

			<Box className={'mypage-box'}>
				<h4 className={'box-title'}>{t('Change Password')}</h4>
				<Box className={'box-body password-form'}>
					<PasswordField
						label={t('Current Password')}
						autoComplete={'current-password'}
						value={password.currentPassword}
						onChange={(value) => setPassword({ ...password, currentPassword: value })}
					/>
					<PasswordField
						label={t('New Password')}
						placeholder={t('8+ characters')}
						autoComplete={'new-password'}
						value={password.newPassword}
						onChange={(value) => setPassword({ ...password, newPassword: value })}
					/>
					<PasswordField
						label={t('Confirm Password')}
						autoComplete={'new-password'}
						value={password.confirmPassword}
						onChange={(value) => setPassword({ ...password, confirmPassword: value })}
						onEnter={changePasswordHandler}
					/>
					<Box>
						<Button
							variant="contained"
							className={'save-btn'}
							disabled={
								saving === 'password' || !password.currentPassword || !password.newPassword || !password.confirmPassword
							}
							onClick={changePasswordHandler}
						>
							{saving === 'password' ? t('Saving...') : t('Change Password')}
						</Button>
					</Box>
				</Box>
			</Box>
		</Box>
	);
};

export default Settings;
