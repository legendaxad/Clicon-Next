import React from 'react';

/** placeholder card while products load, same size as ProductCard **/
const ProductCardSkeleton = ({ layout = 'grid' }: { layout?: 'grid' | 'list' }) => (
	<div className={`product-card skeleton ${layout === 'list' ? 'list' : ''}`} aria-hidden>
		<div className={'photo-box'}>
			<span className={'image-box pending'} />
		</div>
		<div className={'card-text'}>
			<span className={'bone short'} />
			<span className={'bone'} />
			<span className={'bone half'} />
		</div>
	</div>
);

export const SkeletonList = ({ count, layout }: { count: number; layout?: 'grid' | 'list' }) => (
	<>
		{Array.from({ length: count }).map((_, index) => (
			<ProductCardSkeleton key={index} layout={layout} />
		))}
	</>
);

export default ProductCardSkeleton;
