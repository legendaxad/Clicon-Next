import React, { useState } from 'react';
import type { NextPage } from 'next';
import { useMutation, useQuery } from '@apollo/client';
import { Box, Button, Stack, Tab, Tabs, Typography } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import withAdminLayout from '../../../libs/components/layout/LayoutAdmin';
import { CategoryList } from '../../../libs/components/admin/categories/CategoryList';
import CategoryDialog, { CategoryForm } from '../../../libs/components/admin/categories/CategoryDialog';
import { GET_ALL_CATEGORIES_BY_ADMIN } from '../../../apollo/admin/query';
import { CREATE_CATEGORY_BY_ADMIN, UPDATE_CATEGORY_BY_ADMIN } from '../../../apollo/admin/mutation';
import { Category } from '../../../libs/types/category/category';
import { CategoryStatus } from '../../../libs/enums/category.enum';
import { Direction } from '../../../libs/enums/common.enum';
import { T } from '../../../libs/types/common';
import { sweetConfirmAlert, sweetErrorHandlingForAdmin, sweetTopSmallSuccessAlert } from '../../../libs/sweetAlert';
import { useTranslation } from 'next-i18next/pages';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const statusTabs = ['ALL', CategoryStatus.ACTIVE, CategoryStatus.HIDDEN];

const AdminCategories: NextPage = () => {
	const { t } = useTranslation('common');
	const [categories, setCategories] = useState<Category[]>([]);
	const [statusTab, setStatusTab] = useState<string>('ALL');
	const [dialogOpen, setDialogOpen] = useState<boolean>(false);
	const [editing, setEditing] = useState<Category | null>(null);

	/** APOLLO REQUESTS **/
	const [createCategoryByAdmin] = useMutation(CREATE_CATEGORY_BY_ADMIN);
	const [updateCategoryByAdmin] = useMutation(UPDATE_CATEGORY_BY_ADMIN);

	const input: T = { sort: 'categoryOrder', direction: Direction.ASC };
	if (statusTab !== 'ALL') input.categoryStatus = statusTab;

	const { loading, refetch: getAllCategoriesRefetch } = useQuery(GET_ALL_CATEGORIES_BY_ADMIN, {
		fetchPolicy: 'network-only',
		variables: { input },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => setCategories(data?.getAllCategoriesByAdmin ?? []),
	});

	/** HANDLERS **/
	const openDialogHandler = (category: Category | null) => {
		setEditing(category);
		setDialogOpen(true);
	};

	const saveCategoryHandler = async (form: CategoryForm): Promise<boolean> => {
		try {
			const data: T = {
				categoryName: form.categoryName,
				categoryImage: form.categoryImage,
				categoryOrder: form.categoryOrder,
			};
			if (form.categoryDesc.length >= 2) data.categoryDesc = form.categoryDesc;

			if (editing) await updateCategoryByAdmin({ variables: { input: { _id: editing._id, ...data } } });
			else await createCategoryByAdmin({ variables: { input: data } });

			await getAllCategoriesRefetch({ input });
			await sweetTopSmallSuccessAlert(editing ? 'Category saved' : 'Category added');
			return true;
		} catch (err: any) {
			await sweetErrorHandlingForAdmin(err);
			return false;
		}
	};

	const updateStatusHandler = async (category: Category, categoryStatus: CategoryStatus) => {
		try {
			if (categoryStatus === CategoryStatus.DELETE) {
				const confirmed = await sweetConfirmAlert(
					t('Delete the "{{name}}" category?', { name: category.categoryName }),
				);
				if (!confirmed) return;
			}
			await updateCategoryByAdmin({ variables: { input: { _id: category._id, categoryStatus } } });
			await getAllCategoriesRefetch({ input });
			await sweetTopSmallSuccessAlert(
				categoryStatus === CategoryStatus.HIDDEN
					? 'Hidden from the store'
					: categoryStatus === CategoryStatus.ACTIVE
						? 'Shown in the store'
						: 'Category deleted',
			);
		} catch (err: any) {
			await sweetErrorHandlingForAdmin(err);
		}
	};

	const nextOrder = categories.reduce((max, ele) => Math.max(max, ele.categoryOrder), 0) + 1;

	return (
		<Stack className={'panel-page'}>
			<Box className={'panel-page-head'}>
				<div>
					<Typography variant="h4">{t('Categories')}</Typography>
					<span>
						{t(
							'The store menu and the home page slider use these. Hidden ones keep their products but drop out of menus.',
						)}
					</span>
				</div>
				<Box className={'head-actions'}>
					<Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => openDialogHandler(null)}>
						{t('New category')}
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
					<CategoryList
						categories={categories}
						editCategoryHandler={openDialogHandler}
						updateStatusHandler={updateStatusHandler}
					/>
				</Box>
			</Stack>

			<CategoryDialog
				open={dialogOpen}
				category={editing}
				nextOrder={nextOrder}
				onClose={() => setDialogOpen(false)}
				onSave={saveCategoryHandler}
			/>
		</Stack>
	);
};

export default withAdminLayout(AdminCategories, 'Categories');
