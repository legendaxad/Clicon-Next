import React, { useMemo } from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { GET_PRODUCTS } from '../../../../apollo/user/query';
import { Product } from '../../../types/product/product';
import { Direction } from '../../../enums/common.enum';
import { getDiscountPercent } from '../../../shop';
import { splitTitle } from '../../../designs';
import { Price, productLink } from '../common/ShopParts';
import Cutout from '../common/Cutout';
import useDesignText from '../common/useDesignText';
import styles from '../../../../scss/designs/futuristic.module.scss';

/** reduced products pass by in two rows. The rows stop under the pointer and for people who want less motion **/
const Stream = () => {
	const { t } = useDesignText();

	/** APOLLO REQUESTS **/
	const { data } = useQuery(GET_PRODUCTS, {
		fetchPolicy: 'cache-and-network',
		variables: {
			input: {
				page: 1,
				limit: 40,
				sort: 'productRank',
				direction: Direction.DESC,
				search: { onSale: true, inStock: true },
			},
		},
	});
	const rows = useMemo(() => {
		const list: Product[] = (data?.getProducts?.list ?? []).slice(0, 14);
		const half = Math.ceil(list.length / 2);
		return [list.slice(0, half), list.slice(half)].filter((ele) => ele.length);
	}, [data]);
	if (data && !rows.length) return null;

	const drawPill = (product: Product, copy: boolean) => (
		<Link
			key={`${product._id}${copy}`}
			href={productLink(product)}
			className={styles.pill}
			aria-hidden={copy || undefined}
			tabIndex={copy ? -1 : undefined}
		>
			<Cutout sku={product.productSku} photo={product.productImages[0]} sizes={'160px'} />
			<span>
				<b>{splitTitle(product.productTitle, product.productBrand).name}</b>
				<Price product={product} className={styles.price} />
			</span>
			<em>-{getDiscountPercent(product)}%</em>
		</Link>
	);

	return (
		<section className={styles.stream}>
			<header>
				<h2>{t('Prices in free fall.')}</h2>
				<Link href={'/shop?onSale=true'} className={styles.ghost}>
					{t('All deals')}
				</Link>
			</header>
			<div className={styles.streamRows}>
				{rows.map((row, index) => (
					<div key={index} className={styles.streamRow}>
						<div>
							{row.map((product) => drawPill(product, false))}
							{/* the second half is a copy, so the row has no end */}
							{row.map((product) => drawPill(product, true))}
						</div>
					</div>
				))}
			</div>
		</section>
	);
};

export default Stream;
