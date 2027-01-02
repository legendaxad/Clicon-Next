import React, { useEffect, useState } from 'react';
import { NextPage } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useQuery, useSubscription } from '@apollo/client';
import { Button, CircularProgress, Stack } from '@mui/material';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import withLayoutFull from '../../libs/components/layout/LayoutFull';
import Breadcrumb from '../../libs/components/common/Breadcrumb';
import ProductGallery from '../../libs/components/product/ProductGallery';
import ProductInfo from '../../libs/components/product/ProductInfo';
import ProductTabs from '../../libs/components/product/ProductTabs';
import BoughtTogether from '../../libs/components/product/BoughtTogether';
import RelatedProducts from '../../libs/components/product/RelatedProducts';
import RecentlyViewed from '../../libs/components/product/RecentlyViewed';
import QuickView from '../../libs/components/product/QuickView';
import { PRODUCT_STOCK_CHANGED } from '../../apollo/user/subscription';
import { GET_PRODUCT } from '../../apollo/user/query';
import { Product } from '../../libs/types/product/product';
import { T } from '../../libs/types/common';
import useLikeProduct from '../../libs/hooks/useLikeProduct';
import { productModels } from '../../libs/content';
import { getOpenedProduct } from '../../libs/motion';
import { rememberViewed } from '../../libs/shop';
import useDeviceDetect from '../../libs/hooks/useDeviceDetect';
import { useTranslation } from 'next-i18next/pages';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

/** product page: photos on the left, the buying panel follows on the right **/
const ProductDetail: NextPage = () => {
	const { t } = useTranslation('common');
	const device = useDeviceDetect();
	const router = useRouter();
	const productId = router.query.id as string;
	const [loaded, setProduct] = useState<Product | null>(null);
	const [addressRead, setAddressRead] = useState<boolean>(false);

	/** APOLLO REQUESTS **/
	const {
		data: productData,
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

	const [quickView, setQuickView] = useState<Product | null>(null);

	/** LIFECYCLES **/
	// the page is built without an address, and a direct link must not say "not available" before the answer is here
	useEffect(() => {
		if (router.isReady) setAddressRead(true);
	}, [router.isReady]);

	useEffect(() => {
		if (loaded?._id) rememberViewed(loaded._id);
	}, [loaded?._id]);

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

	const waiting = !addressRead || loading || !!productData?.getProduct;
	if (waiting && !product) {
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
					<Link href={'/shop'}>
						<Button variant="contained" component={'span'}>
							{t('See other products')}
						</Button>
					</Link>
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
					{loaded && (
						<>
							<BoughtTogether product={loaded} />
							<ProductTabs key={loaded._id} product={loaded} />
							<RelatedProducts
								title={t('More like this')}
								href={`/shop?category=${loaded.productCategoryId}`}
								search={{ categoryId: loaded.productCategoryId }}
								exceptId={loaded._id}
								quickViewHandler={setQuickView}
							/>
							<RelatedProducts
								title={t('More from {{name}}', { name: loaded.productBrand })}
								href={`/shop?brand=${encodeURIComponent(loaded.productBrand)}`}
								search={{ brandList: [loaded.productBrand] }}
								exceptId={loaded._id}
								quickViewHandler={setQuickView}
							/>
						</>
					)}
				</Stack>
				{loaded && <RecentlyViewed exceptId={loaded._id} />}
			</Stack>
			<QuickView product={quickView} onClose={() => setQuickView(null)} likeProductHandler={likeProductHandler} />
		</>
	);
};

export default withLayoutFull(ProductDetail);
