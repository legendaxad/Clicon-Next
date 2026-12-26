import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { Box, Stack } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { GET_CATEGORIES, GET_PRODUCTS } from '../../../apollo/user/query';
import { Product } from '../../types/product/product';
import { ProductsInquiry } from '../../types/product/product.input';
import { Category } from '../../types/category/category';
import { Direction } from '../../enums/common.enum';
import { T } from '../../types/common';
import useLikeProduct from '../../hooks/useLikeProduct';
import ProductCard from '../common/ProductCard';
import { SkeletonList } from '../common/ProductCardSkeleton';
import { useTranslation } from 'next-i18next/pages';
import AnimatedTitle from '../common/AnimatedTitle';

export interface ProductTab {
	label: string;
	categorySlug?: string;
	tag?: string;
}

interface TabbedProductsProps {
	title: string;
	tabs: ProductTab[];
	baseSearch?: ProductsInquiry['search'];
	side: React.ReactNode;
	sidePosition: 'left' | 'right';
	quickViewHandler: (product: Product) => void;
}

/** "Featured Products" and "Computer Accessories" blocks: a banner column and 8 products with tabs **/
const TabbedProducts = ({
	title,
	tabs,
	baseSearch = {},
	side,
	sidePosition,
	quickViewHandler,
}: TabbedProductsProps) => {
	const { t } = useTranslation('common');
	const [activeTab, setActiveTab] = useState<number>(0);
	const [products, setProducts] = useState<Product[]>([]);

	/** APOLLO REQUESTS **/
	const { data: getCategoriesData } = useQuery(GET_CATEGORIES, { fetchPolicy: 'cache-first' });
	const categories: Category[] = getCategoriesData?.getCategories ?? [];

	const input: ProductsInquiry = useMemo(() => {
		const tab = tabs[activeTab];
		const search: ProductsInquiry['search'] = { ...baseSearch };
		const category = categories.find((ele) => ele.categorySlug === tab.categorySlug);
		if (category) search.categoryId = category._id;
		if (tab.tag) search.tagList = tab.tag.split(',');
		return { page: 1, limit: 8, sort: 'productRank', direction: Direction.DESC, search };
	}, [activeTab, categories]);

	const { loading: getProductsLoading, refetch: getProductsRefetch } = useQuery(GET_PRODUCTS, {
		fetchPolicy: 'cache-and-network',
		variables: { input: input },
		skip: !categories.length,
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => setProducts(data?.getProducts?.list ?? []),
	});
	const likeProductHandler = useLikeProduct(() => getProductsRefetch({ input: input }));

	const browseLink = input.search.categoryId ? `/shop?category=${input.search.categoryId}` : '/shop';

	return (
		<Stack className={'tabbed-products'}>
			<Stack className={`container ${sidePosition}`}>
				{sidePosition === 'left' && <Box className={'side'}>{side}</Box>}
				<Box className={'products-box'}>
					<Box className={'section-head'}>
						<AnimatedTitle text={title} />
						<Box className={'right'}>
							<Box className={'tabs'}>
								{tabs.map((tab, index) => (
									<span
										key={tab.label}
										className={`tab ${index === activeTab ? 'active' : ''}`}
										onClick={() => setActiveTab(index)}
									>
										{t(tab.label)}
									</span>
								))}
							</Box>
							<Link href={browseLink} className={'browse-link'}>
								{t('Browse All Product')} <ArrowForwardRoundedIcon />
							</Link>
						</Box>
					</Box>
					<Box className={'products-grid'} key={activeTab}>
						{(getProductsLoading || !categories.length) && !products.length && <SkeletonList count={8} />}
						{products.map((product) => (
							<ProductCard
								key={product._id}
								product={product}
								likeProductHandler={likeProductHandler}
								quickViewHandler={quickViewHandler}
							/>
						))}
						{!getProductsLoading && !!categories.length && !products.length && (
							<Box className={'no-data'}>
								<p>{t('No products in this tab yet.')}</p>
							</Box>
						)}
					</Box>
				</Box>
				{sidePosition === 'right' && <Box className={'side'}>{side}</Box>}
			</Stack>
		</Stack>
	);
};

export default TabbedProducts;
