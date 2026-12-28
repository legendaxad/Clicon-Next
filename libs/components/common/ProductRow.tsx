import React from 'react';
import Link from 'next/link';
import { Product } from '../../types/product/product';
import PriceTag from './PriceTag';
import AppImage from './AppImage';

/** small horizontal item: recently viewed, related products **/
const ProductRow = ({ product }: { product: Product }) => {
	return (
		<Link href={`/shop/detail?id=${product._id}`} className={'product-row'}>
			<span className={'photo'}>
				<AppImage src={product.productImages[0]} alt={''} sizes={'84px'} />
			</span>
			<div className={'info'}>
				<p className={'title'}>{product.productTitle}</p>
				<PriceTag price={product.productPrice} salePrice={product.productSalePrice} />
			</div>
		</Link>
	);
};

export default ProductRow;
