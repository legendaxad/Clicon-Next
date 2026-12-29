import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import { GET_PRODUCTS } from '../../../../apollo/user/query';
import { Product } from '../../../types/product/product';
import { PISearch } from '../../../types/product/product.input';
import { Direction } from '../../../enums/common.enum';
import { splitTitle } from '../../../designs';
import { AddButton, LikeButton, LoadFailed, Price, productLink } from '../common/ShopParts';
import Cutout from '../common/Cutout';
import useDesignText from '../common/useDesignText';
import styles from '../../../../scss/designs/minimal.module.scss';

const COUNT = 6;
const views: { label: string; sort: string; href: string; search: PISearch }[] = [
	{ label: 'Best sellers', sort: 'productSold', href: '/shop?sort=bestselling', search: {} },
	{ label: 'New', sort: 'createdAt', href: '/shop?sort=newest', search: {} },
	{ label: 'Under $50', sort: 'productRank', href: '/shop?max=50', search: { pricesRange: { start: 0, end: 50 } } },
	{ label: 'On sale', sort: 'productRank', href: '/shop?onSale=true', search: { onSale: true } },
];

/** six products at a time, large and without boxes. The words above change what is on the shelf **/
const Shelf = () => {
	const { t } = useDesignText();
	const [active, setActive] = useState<number>(0);
	const view = views[active];

	/** APOLLO REQUESTS **/
	const { data, previousData, loading, error, refetch } = useQuery(GET_PRODUCTS, {
		fetchPolicy: 'cache-and-network',
		variables: {
			input: {
				page: 1,
				limit: COUNT,
				sort: view.sort,
				direction: Direction.DESC,
				search: { inStock: true, ...view.search },
			},
		},
	});
	// the last shelf stays until the next one is here, so nothing jumps
	const list: Product[] = (data ?? previousData)?.getProducts?.list ?? [];

	return (
		<section className={styles.shelf}>
			<div className={styles.views} role={'group'} aria-label={t('Show') as string}>
				{views.map((ele, index) => (
					<button key={ele.label} type="button" aria-pressed={index === active} onClick={() => setActive(index)}>
						{t(ele.label)}
					</button>
				))}
			</div>
			{error && !list.length ? (
				<LoadFailed refetch={refetch} className={styles.failed} />
			) : (
				<ul data-loading={loading || undefined}>
					{(list.length ? list : Array.from({ length: COUNT }, () => undefined)).map((product, index) => (
						<li key={product?._id ?? index}>
							<Link href={productLink(product)} className={styles.photo} data-photo aria-label={product?.productTitle}>
								{product && (
									<Cutout
										sku={product.productSku}
										photo={product.productImages[0]}
										sizes={'(max-width: 599px) 46vw, (max-width: 1199px) 30vw, 380px'}
									/>
								)}
							</Link>
							<div className={styles.facts}>
								<Link href={productLink(product)}>
									{product ? splitTitle(product.productTitle, product.productBrand).name : '\u00a0'}
								</Link>
								<Price product={product} className={styles.price} />
							</div>
							<div className={styles.tools}>
								<LikeButton product={product} refetch={refetch} />
								<AddButton
									product={product}
									className={styles.plus}
									from={'li'}
									icon={
										<>
											<AddRoundedIcon />
											<CheckRoundedIcon />
										</>
									}
								/>
							</div>
						</li>
					))}
				</ul>
			)}
			<Link href={view.href} className={styles.more}>
				{t('See all')}
			</Link>
		</section>
	);
};

export default Shelf;
