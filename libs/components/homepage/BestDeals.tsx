import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { Box, Stack } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { GET_PRODUCTS } from '../../../apollo/user/query';
import { Product } from '../../types/product/product';
import { ProductsInquiry } from '../../types/product/product.input';
import { Direction } from '../../enums/common.enum';
import { T } from '../../types/common';
import useLikeProduct from '../../hooks/useLikeProduct';
import ProductCard from '../common/ProductCard';
import CountdownTimer from '../common/CountdownTimer';
import ProductCardSkeleton, { SkeletonList } from '../common/ProductCardSkeleton';
import { useTranslation } from 'next-i18next/pages';
import AnimatedTitle from '../common/AnimatedTitle';

const BestDeals = ({ quickViewHandler }: { quickViewHandler: (product: Product) => void }) => {
	const { t } = useTranslation('common');
	const [input] = useState<ProductsInquiry>({
		page: 1,
		limit: 9,
		sort: 'productRank',
		direction: Direction.DESC,
		search: { onSale: true },
	});
	const [products, setProducts] = useState<Product[]>([]);

	/** APOLLO REQUESTS **/
	const { loading: getProductsLoading, refetch: getProductsRefetch } = useQuery(GET_PRODUCTS, {
		fetchPolicy: 'cache-and-network',
		variables: { input: input },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => setProducts(data?.getProducts?.list ?? []),
	});
	const likeProductHandler = useLikeProduct(() => getProductsRefetch({ input: input }));

	const endsAt = products.find((ele) => ele.productDealEndsAt)?.productDealEndsAt;
	if (!products.length && !getProductsLoading) return null;

	return (
		<Stack className={'best-deals'}>
			<Stack className={'container'}>
				<Box className={'section-head'}>
					<Box className={'left'}>
						<AnimatedTitle text={t('Best Deals')} />
						{endsAt && (
							<>
								<span className={'ends'}>{t('Deals ends in')}</span>
								<CountdownTimer endsAt={endsAt} />
							</>
						)}
					</Box>
					<Link href={'/shop?sale=true'} className={'browse-link'}>
						{t('Browse All Product')} <ArrowForwardRoundedIcon />
					</Link>
				</Box>
				{!products.length ? (
					<Box className={'deals-grid'}>
						<ProductCardSkeleton big />
						<Box className={'small-grid'}>
							<SkeletonList count={8} />
						</Box>
					</Box>
				) : (
					<Box className={'deals-grid'}>
						<ProductCard
							product={products[0]}
							big
							likeProductHandler={likeProductHandler}
							quickViewHandler={quickViewHandler}
						/>
						<Box className={'small-grid'}>
							{products.slice(1, 9).map((product) => (
								<ProductCard
									key={product._id}
									product={product}
									likeProductHandler={likeProductHandler}
									quickViewHandler={quickViewHandler}
								/>
							))}
						</Box>
					</Box>
				)}
			</Stack>
		</Stack>
	);
};

export default BestDeals;
