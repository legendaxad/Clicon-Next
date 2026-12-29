import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { GET_PRODUCTS } from '../../../../apollo/user/query';
import { Product } from '../../../types/product/product';
import { Direction } from '../../../enums/common.enum';
import { getDiscountPercent } from '../../../shop';
import { splitTitle } from '../../../designs';
import { cutouts } from '../../../cutouts';
import { AddButton, Price, productLink } from '../common/ShopParts';
import Cutout from '../common/Cutout';
import useDesignText from '../common/useDesignText';
import styles from '../../../../scss/designs/premium.module.scss';

const COUNT = 7;

/** what costs less right now, as a quiet list. The product of the chosen line stands next to it **/
const Reduced = () => {
	const { t } = useDesignText();
	const [active, setActive] = useState<number>(0);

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
	const list: Product[] = useMemo(
		() =>
			(data?.getProducts?.list ?? [])
				.filter((ele: Product) => cutouts[ele.productSku])
				.sort((a: Product, b: Product) => getDiscountPercent(b) - getDiscountPercent(a))
				.slice(0, COUNT),
		[data],
	);
	if (data && !list.length) return null;

	return (
		<section className={styles.reduced}>
			<header>
				<h2>{t('Reduced for now')}</h2>
				<Link href={'/shop?onSale=true'}>{t('All deals')}</Link>
			</header>
			<div className={styles.reducedBody}>
				<ol>
					{list.map((product, index) => {
						const title = splitTitle(product.productTitle, product.productBrand);
						return (
							<li
								key={product._id}
								data-active={index === active || undefined}
								onMouseEnter={() => setActive(index)}
								onFocus={() => setActive(index)}
							>
								<span className={styles.thumb} data-photo>
									<Cutout sku={product.productSku} sizes={'96px'} />
								</span>
								<Link href={productLink(product)}>
									{title.name}
									<small>{title.finish || product.productBrand}</small>
								</Link>
								<Price product={product} className={styles.price} />
								<AddButton product={product} className={styles.textButton} from={'li'} />
							</li>
						);
					})}
				</ol>
				<div className={styles.reducedStage} aria-hidden>
					{list.map((product, index) => (
						<Cutout
							key={product._id}
							sku={product.productSku}
							sizes={'34vw'}
							className={index === active ? styles.shown : undefined}
						/>
					))}
				</div>
			</div>
		</section>
	);
};

export default Reduced;
