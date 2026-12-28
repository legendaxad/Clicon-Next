import React, { useState } from 'react';
import type { NextPage } from 'next';
import { useMutation, useQuery } from '@apollo/client';
import { Box, Button, Stack, Tab, Tabs, Typography } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import withAdminLayout from '../../../libs/components/layout/LayoutAdmin';
import { BrandList } from '../../../libs/components/admin/brands/BrandList';
import BrandDialog, { BrandForm } from '../../../libs/components/admin/brands/BrandDialog';
import { GET_ALL_BRANDS_BY_ADMIN } from '../../../apollo/admin/query';
import { CREATE_BRAND_BY_ADMIN, REMOVE_BRAND_BY_ADMIN, UPDATE_BRAND_BY_ADMIN } from '../../../apollo/admin/mutation';
import { Brand } from '../../../libs/types/brand/brand';
import { BrandStatus } from '../../../libs/enums/brand.enum';
import { sweetConfirmAlert, sweetErrorHandlingForAdmin, sweetTopSmallSuccessAlert } from '../../../libs/sweetAlert';
import { useTranslation } from 'next-i18next/pages';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const statusTabs = ['ALL', BrandStatus.ACTIVE, BrandStatus.HIDDEN];

const AdminBrands: NextPage = () => {
	const { t } = useTranslation('common');
	const [statusTab, setStatusTab] = useState<string>('ALL');
	const [dialogOpen, setDialogOpen] = useState<boolean>(false);
	const [editing, setEditing] = useState<Brand | null>(null);

	/** APOLLO REQUESTS **/
	const [createBrandByAdmin] = useMutation(CREATE_BRAND_BY_ADMIN);
	const [updateBrandByAdmin] = useMutation(UPDATE_BRAND_BY_ADMIN);
	const [removeBrandByAdmin] = useMutation(REMOVE_BRAND_BY_ADMIN);

	// brands without their own record have no _id, so the cache could mix them up
	const {
		data,
		loading,
		refetch: getAllBrandsRefetch,
	} = useQuery(GET_ALL_BRANDS_BY_ADMIN, {
		fetchPolicy: 'no-cache',
		notifyOnNetworkStatusChange: true,
	});
	const brands: Brand[] = data?.getAllBrandsByAdmin ?? [];
	const shown = statusTab === 'ALL' ? brands : brands.filter((ele) => ele.brandStatus === statusTab);

	/** HANDLERS **/
	const openDialogHandler = (brand: Brand | null) => {
		setEditing(brand);
		setDialogOpen(true);
	};

	const saveBrandHandler = async (form: BrandForm): Promise<boolean> => {
		try {
			if (editing?._id) await updateBrandByAdmin({ variables: { input: { _id: editing._id, ...form } } });
			else await createBrandByAdmin({ variables: { input: form } });
			await getAllBrandsRefetch();
			await sweetTopSmallSuccessAlert(t('Brand saved'));
			return true;
		} catch (err: any) {
			await sweetErrorHandlingForAdmin(err);
			return false;
		}
	};

	const updateStatusHandler = async (brand: Brand, brandStatus: BrandStatus) => {
		try {
			await updateBrandByAdmin({ variables: { input: { _id: brand._id, brandStatus } } });
			await getAllBrandsRefetch();
			await sweetTopSmallSuccessAlert(
				brandStatus === BrandStatus.HIDDEN ? t('Hidden from the store') : t('Shown in the store'),
			);
		} catch (err: any) {
			await sweetErrorHandlingForAdmin(err);
		}
	};

	const removeBrandHandler = async (brand: Brand) => {
		try {
			const confirmed = await sweetConfirmAlert(
				t('Delete the logo and text of "{{name}}"? Its products stay in the store.', { name: brand.brandName }),
			);
			if (!confirmed) return;
			await removeBrandByAdmin({ variables: { input: brand._id } });
			await getAllBrandsRefetch();
			await sweetTopSmallSuccessAlert(t('Brand deleted'));
		} catch (err: any) {
			await sweetErrorHandlingForAdmin(err);
		}
	};

	const nextOrder = brands.reduce((max, ele) => Math.max(max, ele._id ? ele.brandOrder : 0), 0) + 1;

	return (
		<Stack className={'panel-page'}>
			<Box className={'panel-page-head'}>
				<div>
					<Typography variant="h4">{t('Brands')}</Typography>
					<span>{t('Give brands a logo and a short text, and choose which ones come first in the store.')}</span>
				</div>
				<Box className={'head-actions'}>
					<Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => openDialogHandler(null)}>
						{t('New brand')}
					</Button>
				</Box>
			</Box>

			<Stack className={'panel-card'}>
				<Box className={'panel-card-toolbar'}>
					<Tabs
						value={statusTab}
						onChange={(e, value) => setStatusTab(value)}
						textColor="primary"
						indicatorColor="primary"
					>
						{statusTabs.map((tab) => (
							<Tab key={tab} value={tab} label={t(tab)} />
						))}
					</Tabs>
				</Box>

				<Box className={loading ? 'loading' : ''}>
					<BrandList
						brands={shown}
						editBrandHandler={openDialogHandler}
						updateStatusHandler={updateStatusHandler}
						removeBrandHandler={removeBrandHandler}
					/>
				</Box>
			</Stack>

			<BrandDialog
				open={dialogOpen}
				brand={editing}
				nextOrder={nextOrder}
				onClose={() => setDialogOpen(false)}
				onSave={saveBrandHandler}
			/>
		</Stack>
	);
};

export default withAdminLayout(AdminBrands, 'Brands');
