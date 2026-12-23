import React, { useEffect, useState } from 'react';
import type { NextPage } from 'next';
import { useMutation, useQuery } from '@apollo/client';
import { Avatar, Box, Button, Stack, TextField, Typography } from '@mui/material';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import withSellerLayout from '../../../libs/components/layout/LayoutSeller';
import { GET_MY_PROFILE } from '../../../apollo/user/query';
import { IMAGE_UPLOADER, UPDATE_MEMBER } from '../../../apollo/user/mutation';
import { MemberUpdate } from '../../../libs/types/member/member.update';
import { updateStorage, updateUserInfo } from '../../../libs/auth';
import { getImageUrl } from '../../../libs/utils';
import { sweetErrorHandling, sweetTopSmallSuccessAlert } from '../../../libs/sweetAlert';
import { Messages } from '../../../libs/config';
import { useTranslation } from 'next-i18next/pages';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const SellerStore: NextPage = () => {
	const { t } = useTranslation('common');
	const [form, setForm] = useState<MemberUpdate>({});

	/** APOLLO REQUESTS **/
	const { data } = useQuery(GET_MY_PROFILE, { fetchPolicy: 'network-only' });
	const [updateMember, { loading: saving }] = useMutation(UPDATE_MEMBER);
	const [imageUploader, { loading: uploading }] = useMutation(IMAGE_UPLOADER);

	/** LIFECYCLES **/
	useEffect(() => {
		const profile = data?.getMyProfile;
		if (!profile) return;
		setForm({
			memberFullName: profile.memberFullName,
			memberPhone: profile.memberPhone ?? '',
			memberStoreName: profile.memberStoreName ?? '',
			memberStoreDesc: profile.memberStoreDesc ?? '',
			memberStoreLogo: profile.memberStoreLogo ?? '',
		});
	}, [data]);

	/** HANDLERS **/
	const changeHandler = (name: keyof MemberUpdate, value: string) => {
		setForm((prev) => ({ ...prev, [name]: value }));
	};

	const uploadLogoHandler = async (event: React.ChangeEvent<HTMLInputElement>) => {
		try {
			const file = event.target.files?.[0];
			if (!file) return;
			if (!['image/png', 'image/jpg', 'image/jpeg', 'image/webp'].includes(file.type)) throw new Error(Messages.error5);

			const result = await imageUploader({ variables: { file, target: 'store' } });
			changeHandler('memberStoreLogo', result.data.imageUploader);
		} catch (err: any) {
			await sweetErrorHandling(err);
		}
	};

	const saveHandler = async () => {
		try {
			const input: MemberUpdate = {};
			Object.entries(form).forEach(([key, value]) => {
				if (value !== '') input[key as keyof MemberUpdate] = value;
			});
			const result = await updateMember({ variables: { input } });
			const jwtToken = result.data?.updateMember?.accessToken;
			if (jwtToken) {
				updateStorage({ jwtToken });
				updateUserInfo(jwtToken);
			}
			await sweetTopSmallSuccessAlert('Store saved');
		} catch (err: any) {
			await sweetErrorHandling(err);
		}
	};

	return (
		<Stack className={'panel-page'}>
			<Box className={'panel-page-head'}>
				<div>
					<Typography variant="h4">{t('Store settings')}</Typography>
					<span>{t('Buyers see this name and logo on every product you sell.')}</span>
				</div>
			</Box>

			<Stack className={'panel-card form-card'}>
				<Box className={'logo-row'}>
					<Avatar src={getImageUrl(form.memberStoreLogo, '/img/logo/favicon.svg')} variant="rounded" />
					<Button component="label" variant="outlined" startIcon={<CloudUploadOutlinedIcon />} disabled={uploading}>
						{uploading ? t('Uploading...') : t('Upload logo')}
						<input hidden type="file" accept="image/png,image/jpeg,image/webp" onChange={uploadLogoHandler} />
					</Button>
				</Box>

				<Box className={'form-grid'}>
					<TextField
						label={t('Store name')}
						value={form.memberStoreName ?? ''}
						onChange={(e) => changeHandler('memberStoreName', e.target.value)}
					/>
					<TextField
						label={t('Owner name')}
						value={form.memberFullName ?? ''}
						onChange={(e) => changeHandler('memberFullName', e.target.value)}
					/>
					<TextField
						label={t('Phone')}
						value={form.memberPhone ?? ''}
						onChange={(e) => changeHandler('memberPhone', e.target.value)}
					/>
				</Box>
				<TextField
					label={t('About the store')}
					multiline
					minRows={4}
					value={form.memberStoreDesc ?? ''}
					onChange={(e) => changeHandler('memberStoreDesc', e.target.value)}
				/>

				<Box className={'form-actions'}>
					<Button variant="contained" onClick={saveHandler} disabled={saving}>
						{saving ? t('Saving...') : t('Save changes')}
					</Button>
				</Box>
			</Stack>
		</Stack>
	);
};

export default withSellerLayout(SellerStore, 'Store settings');
