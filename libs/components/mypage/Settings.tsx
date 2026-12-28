import React, { useEffect, useState } from 'react';
import { useMutation } from '@apollo/client';
import { Avatar, Box, Button, TextField } from '@mui/material';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import { CHANGE_PASSWORD, IMAGE_UPLOADER, UPDATE_MEMBER } from '../../../apollo/user/mutation';
import { Member } from '../../types/member/member';
import { T } from '../../types/common';
import { Messages } from '../../config';
import { getImageUrl } from '../../utils';
import { acceptJwtToken, getErrorMessage } from '../../auth';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../sweetAlert';
import PasswordField from '../account/PasswordField';
import { useTranslation } from 'next-i18next/pages';

/** name, photo, phone and password. The addresses have their own page **/
const Settings = ({ profile, refetchProfile }: { profile: Member; refetchProfile: () => void }) => {
	const { t } = useTranslation('common');
	const [account, setAccount] = useState({ memberFullName: '', memberPhone: '', memberImage: '', memberDesc: '' });
	const [password, setPassword] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
	const [saving, setSaving] = useState<string>('');

	/** APOLLO REQUESTS **/
	const [updateMember] = useMutation(UPDATE_MEMBER);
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
			<Box className={'account-head'}>
				<h1>{t('Settings')}</h1>
			</Box>
			<Box className={'account-part'}>
				<Box className={'account-form'}>
					<Box className={'avatar-col'}>
						<Avatar src={getImageUrl(account.memberImage)} alt={''} sx={{ width: 112, height: 112 }} />
						<Button component="label" variant="outlined" startIcon={<CloudUploadOutlinedIcon />} disabled={uploading}>
							{uploading ? t('Uploading...') : t('Change photo')}
							<input hidden type="file" accept="image/png,image/jpeg,image/webp" onChange={uploadHandler} />
						</Button>
					</Box>
					<Box className={'grid'}>
						<Box className={'field-row two'}>
							<Box className={'field'}>
								<label htmlFor={'memberFullName'}>{t('Full Name')}</label>
								<TextField
									size="small"
									id={'memberFullName'}
									value={account.memberFullName}
									onChange={(e) => setAccount({ ...account, memberFullName: e.target.value })}
								/>
							</Box>
							<Box className={'field'}>
								<label htmlFor={'memberEmail'}>{t('Email')}</label>
								<TextField id={'memberEmail'} size="small" value={profile.memberEmail} disabled />
							</Box>
						</Box>
						<Box className={'field-row two'}>
							<Box className={'field'}>
								<label htmlFor={'memberPhone'}>{t('Phone Number')}</label>
								<TextField
									size="small"
									id={'memberPhone'}
									value={account.memberPhone}
									onChange={(e) => setAccount({ ...account, memberPhone: e.target.value })}
								/>
							</Box>
							<Box className={'field'}>
								<label htmlFor={'memberDesc'}>
									{t('About me')} <span className={'optional'}>{t('(Optional)')}</span>
								</label>
								<TextField
									size="small"
									id={'memberDesc'}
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

			<Box className={'account-part'}>
				<h2>{t('Change Password')}</h2>
				<Box className={'password-form'}>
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
