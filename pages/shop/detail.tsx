import React, { useState } from 'react';
import { NextPage } from 'next';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useQuery, useSubscription } from '@apollo/client';
import { Box, CircularProgress, Stack } from '@mui/material';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import withLayoutFull from '../../libs/components/layout/LayoutFull';
import Breadcrumb from '../../libs/components/common/Breadcrumb';
import ProductGallery from '../../libs/components/product/ProductGallery';
import ProductInfo from '../../libs/components/product/ProductInfo';
import ProductTabs from '../../libs/components/product/ProductTabs';
import ProductRow from '../../libs/components/common/ProductRow';
import { PRODUCT_STOCK_CHANGED } from '../../apollo/user/subscription';
import { GET_PRODUCT, GET_PRODUCTS } from '../../apollo/user/query';
import { Product } from '../../libs/types/product/product';
import { Direction } from '../../libs/enums/common.enum';
import { T } from '../../libs/types/common';
import useLikeProduct from '../../libs/hooks/useLikeProduct';
import { productModels } from '../../libs/content';
import { getOpenedProduct } from '../../libs/motion';
import useDeviceDetect from '../../libs/hooks/useDeviceDetect';
import { useTranslation } from 'next-i18next/pages';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const RelatedColumn = ({ title, search, exclude }: { title: string; search: T; exclude: string }) => {
	const { t } = useTranslation('common');
	/** APOLLO REQUESTS **/
	const { data } = useQuery(GET_PRODUCTS, {
		fetchPolicy: 'cache-and-network',
		variables: { input: { page: 1, limit: 4, sort: 'productRank', direction: Direction.DESC, search } },
	});
	const list: Product[] = (data?.getProducts?.list ?? []).filter((ele: Product) => ele._id !== exclude).slice(0, 3);

	return (
		<Box className={'product-column'}>
			<h3>{title}</h3>
			{list.map((product) => (
				<ProductRow key={product._id} product={product} />
			))}
			{!list.length && <p className={'empty'}>{t('Nothing here yet.')}</p>}
		</Box>
	);
};

/** screen 08 Product details **/
const ProductDetail: NextPage = () => {
	const { t } = useTranslation('common');
	const device = useDeviceDetect();
	const router = useRouter();
	const productId = router.query.id as string;
	const [loaded, setProduct] = useState<Product | null>(null);

	/** APOLLO REQUESTS **/
	const {
		loading,
		error,
		refetch: getProductRefetch,
	} = useQuery(GET_PRODUCT, {
		fetchPolicy: 'network-only',
		variables: { input: productId },
		skip: !productId,
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => setProduct(data?.getProduct ?? null),
	});
	// coming from a card, its photo, title and price are here already while the full product loads
	const opened = getOpenedProduct(productId);
	const product = loaded ?? (loading && opened ? opened.product : null);
	const likeProductHandler = useLikeProduct(() => getProductRefetch({ input: productId }));

	/** live stock: another buyer's order or the seller's restock shows up without a reload **/
	const [stockFlash, setStockFlash] = useState<boolean>(false);
	useSubscription(PRODUCT_STOCK_CHANGED, {
		variables: { input: productId },
		skip: !productId,
		onData: ({ data: event }: T) => {
			const stock = event?.data?.productStockChanged;
			if (!stock) return;
			setProduct((prev) =>
				prev
					? {
							...prev,
							productStock: stock.productStock,
							productSold: stock.productSold,
							productOptions: stock.productOptions,
						}
					: prev,
			);
			setStockFlash(true);
			setTimeout(() => setStockFlash(false), 1600);
		},
	});

	if (loading && !product) {
		return (
			<Stack className={'detail-loading'}>
				<CircularProgress />
			</Stack>
		);
	}
	if (error || !product) {
		return (
			<Stack className={'detail-page'}>
				<div className={'no-data'}>
					<p>{t('This product is not available anymore.')}</p>
				</div>
			</Stack>
		);
	}

	return (
		<>
			<Head>
				<title>{`${product.productTitle} | Clicon`}</title>
			</Head>
			<Breadcrumb
				items={[
					{ label: 'Shop', href: '/shop' },
					{
						label: product.categoryData?.categoryName ?? 'Category',
						href: `/shop?category=${product.productCategoryId}`,
					},
					{
						label: product.productTitle.length > 40 ? `${product.productTitle.slice(0, 40)}...` : product.productTitle,
					},
				]}
			/>
			<Stack className={'detail-page'}>
				<Stack className={'container'}>
					<Stack className={'detail-top'}>
						<ProductGallery
							images={product.productImages}
							title={product.productTitle}
							poster={opened?.product._id === product._id ? opened?.photo : undefined}
							model={productModels[product.productSku]}
						/>
						<ProductInfo
							product={product}
							likeProductHandler={likeProductHandler}
							className={stockFlash ? 'stock-flash' : ''}
							stickyBar={device === 'mobile'}
						/>
					</Stack>
					{loaded && <ProductTabs product={loaded} />}
					<Stack className={'related'}>
						<RelatedColumn
							title={t('RELATED PRODUCT')}
							search={{ categoryId: product.productCategoryId }}
							exclude={product._id}
						/>
						<RelatedColumn
							title={t('PRODUCT ACCESSORIES')}
							search={{ tagList: ['Keyboard', 'Webcam', 'Controller', 'Headphone'] }}
							exclude={product._id}
						/>
						<RelatedColumn
							title={`${product.productBrand.toUpperCase()} ${t('PRODUCT')}`}
							search={{ brandList: [product.productBrand] }}
							exclude={product._id}
						/>
						<RelatedColumn
							title={t('FEATURED PRODUCTS')}
							search={{ memberId: product.memberId }}
							exclude={product._id}
						/>
					</Stack>
				</Stack>
			</Stack>
		</>
	);
};

export default withLayoutFull(ProductDetail);
