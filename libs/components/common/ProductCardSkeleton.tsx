import React from 'react';
import { Skeleton, Stack } from '@mui/material';

/** placeholder card while products load, same size as ProductCard **/
const ProductCardSkeleton = ({ big = false }: { big?: boolean }) => {
	return (
		<Stack className={`product-card skeleton ${big ? 'big' : ''}`}>
			<Skeleton variant="rectangular" className={'image-box'} animation="wave" />
			<Skeleton variant="text" width={90} animation="wave" />
			<Skeleton variant="text" animation="wave" />
			<Skeleton variant="text" width="60%" animation="wave" />
			<Skeleton variant="text" width={70} animation="wave" />
		</Stack>
	);
};

export const SkeletonList = ({ count }: { count: number }) => (
	<>
		{Array.from({ length: count }).map((_, index) => (
			<ProductCardSkeleton key={index} />
		))}
	</>
);

export default ProductCardSkeleton;
