import React, { useEffect, useState } from 'react';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useMutation, useQuery } from '@apollo/client';
import {
	Box,
	Button,
	FormControlLabel,
	InputAdornment,
	OutlinedInput,
	Stack,
	Switch,
	Tab,
	Tabs,
	TablePagination,
	Typography,
} from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import withSellerLayout from '../../../libs/components/layout/LayoutSeller';
import { SellerProductList } from '../../../libs/components/seller/products/SellerProductList';
import { GET_SELLER_PRODUCTS } from '../../../apollo/user/query';
import { UPDATE_PRODUCT } from '../../../apollo/user/mutation';
import { Product } from '../../../libs/types/product/product';
import { SellerProductsInquiry } from '../../../libs/types/product/product.input';
import { ProductStatus } from '../../../libs/enums/product.enum';
import { Direction } from '../../../libs/enums/common.enum';
import { T } from '../../../libs/types/common';
import { sweetConfirmAlert, sweetErrorHandling, sweetTopSmallSuccessAlert } from '../../../libs/sweetAlert';
import { useTranslation } from 'next-i18next/pages';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const statusTabs = ['ALL', ProductStatus.ACTIVE, ProductStatus.PAUSE, ProductStatus.BLOCK];

const initialInquiry: SellerProductsInquiry = {
	page: 1,
	limit: 10,
	sort: 'createdAt',
	direction: Direction.DESC,
	search: {},
};

const SellerProducts: NextPage = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const [productsInquiry, setProductsInquiry] = useState<SellerProductsInquiry>(initialInquiry);
	const [products, setProducts] = useState<Product[]>([]);
	const [productsTotal, setProductsTotal] = useState<number>(0);
	const [statusTab, setStatusTab] = useState<string>('ALL');
	const [searchText, setSearchText] = useState<string>('');
	const [ready, setReady] = useState<boolean>(false);

	/** APOLLO REQUESTS **/
	const [updateProduct] = useMutation(UPDATE_PRODUCT);

	const { loading, refetch: getSellerProductsRefetch } = useQuery(GET_SELLER_PRODUCTS, {
		fetchPolicy: 'network-only',
		variables: { input: productsInquiry },
		skip: !ready,
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setProducts(data?.getSellerProducts?.list ?? []);
			setProductsTotal(data?.getSellerProducts?.metaCounter[0]?.total ?? 0);
		},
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

	const lowStockHandler = (checked: boolean) => {
		const search: T = { ...productsInquiry.search };
		if (checked) search.lowStock = true;
		else delete search.lowStock;
		setProductsInquiry({ ...productsInquiry, page: 1, search });
	};

	const changePageHandler = (event: unknown, newPage: number) => {
		setProductsInquiry({ ...productsInquiry, page: newPage + 1 });
	};

	const changeRowsPerPageHandler = (event: React.ChangeEvent<HTMLInputElement>) => {
		setProductsInquiry({ ...productsInquiry, page: 1, limit: parseInt(event.target.value, 10) });
	};

	const updateProductHandler = async (productId: string, productStatus: ProductStatus) => {
		try {
			if (productStatus === ProductStatus.DELETE) {
				const confirmed = await sweetConfirmAlert('Delete this product? Buyers will not see it anymore.');
				if (!confirmed) return;
			}
			await updateProduct({ variables: { input: { _id: productId, productStatus } } });
			await getSellerProductsRefetch({ input: productsInquiry });
			const text: { [key: string]: string } = {
				[ProductStatus.ACTIVE]: 'Product is on sale again',
				[ProductStatus.PAUSE]: 'Product paused',
				[ProductStatus.DELETE]: 'Product deleted',
			};
			await sweetTopSmallSuccessAlert(text[productStatus] ?? 'Product updated');
		} catch (err: any) {
			await sweetErrorHandling(err);
		}
	};

	return (
		<Stack className={'panel-page'}>
			<Box className={'panel-page-head'}>
				<div>
					<Typography variant="h4">{t('My Products')}</Typography>
					<span>{t('Everything you sell on Clicon. Paused products stay here but are hidden from the store.')}</span>
				</div>
				<Button
					variant="contained"
					startIcon={<AddRoundedIcon />}
					onClick={() => router.push('/_seller/products/create')}
				>
					{t('Add Product')}
				</Button>
			</Box>

			<Stack className={'panel-card'}>
				<Box className={'panel-card-toolbar'}>
					<Tabs value={statusTab} onChange={tabChangeHandler} textColor="primary" indicatorColor="primary">
						{statusTabs.map((tab) => (
							<Tab key={tab} value={tab} label={t(tab)} />
						))}
					</Tabs>
					<Box className={'toolbar-right'}>
						<FormControlLabel
							control={<Switch size="small" onChange={(e) => lowStockHandler(e.target.checked)} />}
							label={t('Low stock only')}
						/>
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
					<SellerProductList products={products} updateProductHandler={updateProductHandler} />
				</Box>

				<TablePagination
					rowsPerPageOptions={[10, 20, 40, 60]}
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

export default withSellerLayout(SellerProducts);
