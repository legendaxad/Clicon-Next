import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { Box, Button, Stack } from '@mui/material';
import { useTranslation } from 'next-i18next/pages';
import { GET_CATEGORIES, GET_PRODUCTS } from '../../../apollo/user/query';
import { Product } from '../../types/product/product';
import { ProductsInquiry } from '../../types/product/product.input';
import { Category } from '../../types/category/category';
import { Direction } from '../../enums/common.enum';
import useLikeProduct from '../../hooks/useLikeProduct';
import ProductCard from '../common/ProductCard';
import { SkeletonList } from '../common/ProductCardSkeleton';
import AnimatedTitle from '../common/AnimatedTitle';

export interface ProductTab {
	label: string;
	link: string;
	sort?: string;
	categorySlug?: string;
	search?: ProductsInquiry['search'];
}

interface TabbedProductsProps {
	id?: string;
	title: string;
	tabs: ProductTab[];
	count?: number;
	quickViewHandler: (product: Product) => void;
}

/** a title, tabs and one page of real products per tab **/
const TabbedProducts = ({ id, title, tabs, count = 8, quickViewHandler }: TabbedProductsProps) => {
	const { t } = useTranslation('common');
	const [activeTab, setActiveTab] = useState<number>(0);
	const tab = tabs[activeTab];

	/** APOLLO REQUESTS **/
	const { data: getCategoriesData } = useQuery(GET_CATEGORIES, { fetchPolicy: 'cache-first' });
	const categories: Category[] | undefined = getCategoriesData?.getCategories;
	const category = categories?.find((ele) => ele.categorySlug === tab.categorySlug);

	const input: ProductsInquiry = useMemo(
		() => ({
			page: 1,
			limit: count,
			sort: tab.sort ?? 'productRank',
			direction: Direction.DESC,
			search: { ...tab.search, ...(category ? { categoryId: category._id } : {}) },
		}),
		[tab, category, count],
	);
	const { data, loading, error, refetch } = useQuery(GET_PRODUCTS, {
		fetchPolicy: 'cache-and-network',
		variables: { input },
		skip: !!tab.categorySlug && !categories,
	});
	const products: Product[] = data?.getProducts?.list ?? [];
	const likeProductHandler = useLikeProduct(() => refetch());

	return (
		<Stack className={'tabbed-products'} component={'section'} id={id}>
			<Box className={'container'}>
				<Box className={'section-head'}>
					<AnimatedTitle text={title} />
					<Box className={'tabs'} role={'tablist'}>
						{tabs.map((ele, index) => (
							<button
								key={ele.label}
								type="button"
								role={'tab'}
								aria-selected={index === activeTab}
								className={index === activeTab ? 'active' : ''}
								onClick={() => setActiveTab(index)}
							>
								{t(ele.label)}
							</button>
						))}
					</Box>
					<Link href={category ? `/shop?category=${category._id}` : tab.link}>{t('See all')}</Link>
				</Box>
				<Box className={'products-grid'} key={activeTab} role={'tabpanel'}>
					{!products.length && !error && (loading || !data) && <SkeletonList count={count} />}
					{products.map((product) => (
						<ProductCard
							key={product._id}
							product={product}
							likeProductHandler={likeProductHandler}
							quickViewHandler={quickViewHandler}
						/>
					))}
				</Box>
				{error && !products.length && (
					<Box className={'section-note'}>
						<p>{t('The products did not load.')}</p>
						<Button variant="outlined" onClick={() => refetch()}>
							{t('Try again')}
						</Button>
					</Box>
				)}
				{!loading && !!data && !products.length && (
					<Box className={'section-note'}>
						<p>{t('No products here yet.')}</p>
					</Box>
				)}
			</Box>
		</Stack>
	);
};

export default TabbedProducts;
