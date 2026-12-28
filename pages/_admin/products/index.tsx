import React, { useEffect, useState } from 'react';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useMutation, useQuery } from '@apollo/client';
import {
	Box,
	InputAdornment,
	MenuItem,
	OutlinedInput,
	Select,
	Stack,
	Tab,
	Tabs,
	TablePagination,
	Typography,
} from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import withAdminLayout from '../../../libs/components/layout/LayoutAdmin';
import { AdminProductList } from '../../../libs/components/admin/products/AdminProductList';
import { GET_ALL_PRODUCTS_BY_ADMIN } from '../../../apollo/admin/query';
import { REMOVE_PRODUCT_BY_ADMIN, UPDATE_PRODUCT_BY_ADMIN } from '../../../apollo/admin/mutation';
import { GET_CATEGORIES } from '../../../apollo/user/query';
import { Product } from '../../../libs/types/product/product';
import { AllProductsInquiry } from '../../../libs/types/product/product.input';
import { Category } from '../../../libs/types/category/category';
import { ProductLabel, ProductStatus } from '../../../libs/enums/product.enum';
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

const statusTabs = ['ALL', ProductStatus.ACTIVE, ProductStatus.PAUSE, ProductStatus.BLOCK, ProductStatus.DELETE];
const sortOptions = [
	{ value: 'createdAt', label: 'Newest' },
	{ value: 'productSold', label: 'Best selling' },
	{ value: 'productRank', label: 'Top ranked' },
	{ value: 'productStock', label: 'Lowest stock' },
];

const initialInquiry: AllProductsInquiry = {
	page: 1,
	limit: 10,
	sort: 'createdAt',
	direction: Direction.DESC,
	search: {},
};

const AdminProducts: NextPage = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const [productsInquiry, setProductsInquiry] = useState<AllProductsInquiry>(initialInquiry);
	const [products, setProducts] = useState<Product[]>([]);
	const [productsTotal, setProductsTotal] = useState<number>(0);
	const [categories, setCategories] = useState<Category[]>([]);
	const [statusTab, setStatusTab] = useState<string>('ALL');
	const [searchText, setSearchText] = useState<string>('');
	const [ready, setReady] = useState<boolean>(false);

	/** APOLLO REQUESTS **/
	const [updateProductByAdmin] = useMutation(UPDATE_PRODUCT_BY_ADMIN);
	const [removeProductByAdmin] = useMutation(REMOVE_PRODUCT_BY_ADMIN);

	const { loading, refetch: getAllProductsRefetch } = useQuery(GET_ALL_PRODUCTS_BY_ADMIN, {
		fetchPolicy: 'network-only',
		variables: { input: productsInquiry },
		skip: !ready,
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setProducts(data?.getAllProductsByAdmin?.list ?? []);
			setProductsTotal(data?.getAllProductsByAdmin?.metaCounter[0]?.total ?? 0);
		},
	});

	useQuery(GET_CATEGORIES, {
		fetchPolicy: 'cache-and-network',
		onCompleted: (data: T) => setCategories(data?.getCategories ?? []),
	});

	/** LIFECYCLES **/
	useEffect(() => {
		// the search box in the top bar brings its text along
		if (!router.isReady) return;
		const text = `${router.query.text ?? ''}`.trim();
		if (text) {
			setSearchText(text);
			setProductsInquiry((prev) => ({ ...prev, page: 1, search: { ...prev.search, text } }));
		}
		setReady(true);
	}, [router.isReady, router.query.text]);

	useEffect(() => {
		const timer = setTimeout(() => {
			setProductsInquiry((prev) => {
				const search: T = { ...prev.search };
				if (searchText.trim()) search.text = searchText.trim();
				else delete search.text;
				return { ...prev, page: 1, search };
			});
		}, 400);
		return () => clearTimeout(timer);
	}, [searchText]);

	/** HANDLERS **/
	const tabChangeHandler = (event: React.SyntheticEvent, value: string) => {
		setStatusTab(value);
		const search: T = { ...productsInquiry.search };
		if (value === 'ALL') delete search.productStatus;
		else search.productStatus = value;
		setProductsInquiry({ ...productsInquiry, page: 1, search });
	};

	const categoryChangeHandler = (value: string) => {
		const search: T = { ...productsInquiry.search };
		if (value === 'ALL') delete search.categoryId;
		else search.categoryId = value;
		setProductsInquiry({ ...productsInquiry, page: 1, search });
	};

	const sortChangeHandler = (value: string) => {
		const direction = value === 'productStock' ? Direction.ASC : Direction.DESC;
		setProductsInquiry({ ...productsInquiry, page: 1, sort: value, direction });
	};

	const changePageHandler = (event: unknown, newPage: number) => {
		setProductsInquiry({ ...productsInquiry, page: newPage + 1 });
	};

	const changeRowsPerPageHandler = (event: React.ChangeEvent<HTMLInputElement>) => {
		setProductsInquiry({ ...productsInquiry, page: 1, limit: parseInt(event.target.value, 10) });
	};

	const updateProductHandler = async (
		product: Product,
		input: { productStatus?: ProductStatus; productLabel?: ProductLabel },
	) => {
		try {
			if (input.productStatus === ProductStatus.BLOCK) {
				const confirmed = await sweetConfirmAlert(
					t('Block "{{title}}"? Buyers will not see it any more.', { title: product.productTitle }),
				);
				if (!confirmed) return;
			}
			if (input.productStatus === ProductStatus.DELETE) {
				const confirmed = await sweetConfirmAlert(t('Move "{{title}}" to trash?', { title: product.productTitle }));
				if (!confirmed) return;
			}
			await updateProductByAdmin({ variables: { input: { _id: product._id, ...input } } });
			await getAllProductsRefetch({ input: productsInquiry });
			await sweetTopSmallSuccessAlert('Product updated');
		} catch (err: any) {
			await sweetErrorHandlingForAdmin(err);
		}
	};

	const removeProductHandler = async (product: Product) => {
		try {
			const confirmed = await sweetConfirmAlert(
				t('Delete "{{title}}" forever? This cannot be undone.', { title: product.productTitle }),
			);
			if (!confirmed) return;
			await removeProductByAdmin({ variables: { input: product._id } });
			await getAllProductsRefetch({ input: productsInquiry });
			await sweetTopSmallSuccessAlert('Product deleted');
		} catch (err: any) {
			await sweetErrorHandlingForAdmin(err);
		}
	};

	return (
		<Stack className={'panel-page'}>
			<Box className={'panel-page-head'}>
				<div>
					<Typography variant="h4">{t('Products')}</Typography>
					<span>
						{t('Every listing from every seller. Block anything that breaks the rules, or give it a store label.')}
					</span>
				</div>
			</Box>

			<Stack className={'panel-card'}>
				<Box className={'panel-card-toolbar'}>
					<Tabs
						value={statusTab}
						onChange={tabChangeHandler}
						textColor="primary"
						indicatorColor="primary"
						variant="scrollable"
					>
						{statusTabs.map((tab) => (
							<Tab key={tab} value={tab} label={tab === ProductStatus.DELETE ? t('TRASH') : t(tab)} />
						))}
					</Tabs>
					<Box className={'toolbar-right'}>
						<Select
							size="small"
							value={productsInquiry.search.categoryId ?? 'ALL'}
							onChange={(e) => categoryChangeHandler(e.target.value)}
							className={'panel-select'}
						>
							<MenuItem value={'ALL'}>{t('All categories')}</MenuItem>
							{categories.map((category) => (
								<MenuItem key={category._id} value={category._id}>
									{category.categoryName}
								</MenuItem>
							))}
						</Select>
						<Select
							size="small"
							value={productsInquiry.sort ?? 'createdAt'}
							onChange={(e) => sortChangeHandler(e.target.value)}
							className={'panel-select'}
						>
							{sortOptions.map((option) => (
								<MenuItem key={option.value} value={option.value}>
									{t(option.label)}
								</MenuItem>
							))}
						</Select>
						<OutlinedInput
							size="small"
							value={searchText}
							placeholder={t('Search title, SKU or brand')}
							onChange={(e) => setSearchText(e.target.value)}
							startAdornment={
								<InputAdornment position="start">
									<SearchRoundedIcon />
								</InputAdornment>
							}
							className={'panel-search-input'}
						/>
					</Box>
				</Box>

				<Box className={loading || !ready ? 'loading' : ''}>
					<AdminProductList
						products={products}
						updateProductHandler={updateProductHandler}
						removeProductHandler={removeProductHandler}
					/>
				</Box>

				<TablePagination
					rowsPerPageOptions={[10, 20, 40]}
					component="div"
					count={productsTotal}
					rowsPerPage={productsInquiry.limit}
					page={productsInquiry.page - 1}
					onPageChange={changePageHandler}
					onRowsPerPageChange={changeRowsPerPageHandler}
				/>
			</Stack>
		</Stack>
	);
};

export default withAdminLayout(AdminProducts, 'Products');
