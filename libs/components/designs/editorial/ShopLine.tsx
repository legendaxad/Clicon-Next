import React from 'react';
import Link from 'next/link';
import { Product } from '../../../types/product/product';
import { splitTitle } from '../../../designs';
import { AddButton, LikeButton, Price, productLink } from '../common/ShopParts';
import styles from '../../../../scss/designs/editorial.module.scss';

interface ShopLineProps {
	product?: Product;
	refetch: () => Promise<unknown>;
}

/** where a story turns into a purchase: name, price, cart, wishlist **/
const ShopLine = ({ product, refetch }: ShopLineProps) => (
	<div className={styles.shopLine}>
		<Link href={productLink(product)}>
			{product ? splitTitle(product.productTitle, product.productBrand).name : '\u00a0'}
		</Link>
		<Price product={product} className={styles.price} />
		<AddButton product={product} className={styles.button} from={'section'} />
		<LikeButton product={product} className={styles.like} refetch={refetch} />
	</div>
);

export default ShopLine;
