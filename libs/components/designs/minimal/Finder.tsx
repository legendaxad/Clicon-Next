import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { GET_CATEGORIES } from '../../../../apollo/user/query';
import { Category } from '../../../types/category/category';
import { splitTitle } from '../../../designs';
import { productCount } from '../../../utils';
import { DesignProducts } from '../common/useDesignProducts';
import { AddButton, Price, productLink } from '../common/ShopParts';
import Cutout from '../common/Cutout';
import useDesignText from '../common/useDesignText';
import styles from '../../../../scss/designs/minimal.module.scss';

/** the product that stands for a category, by categorySlug **/
export const categoryFaces: { [categorySlug: string]: string } = {
	smartphone: 'GGL-PX8-128',
	'computer-laptop': 'MBA-M2-256',
	'computer-accessories': 'AB-MOUSE-ERGO',
	headphone: 'BEATS-SOLO3',
	'gaming-console': 'PS5-DISC',
	'electronics-devices': 'AB-SPK-BLUE',
	'camera-photo': 'AB-BAG-NAVY',
	'mobile-accessories': 'AB-QI-STAND',
	'tv-home-appliances': 'AC-KETTLE-GOOSE',
	'watches-accessories': 'SYM-CLASSIC-BR',
	'gps-navigation': 'DRN-4K-W',
	'wearable-technology': 'EONO-WATCH-STAND',
};
const FIRST = 'headphone';
const ROWS = 12; // the list keeps its height while the categories load

/** first screen: the whole store as one list. The picture answers the category under the pointer **/
const Finder = ({ products }: DesignProducts) => {
	const { t } = useDesignText();
	const [active, setActive] = useState<string>(FIRST);

	/** APOLLO REQUESTS **/
	const { data } = useQuery(GET_CATEGORIES, { fetchPolicy: 'cache-first' });
	const categories: Category[] = (data?.getCategories ?? []).filter((ele: Category) => ele.categoryProducts > 0);
	const category = categories.find((ele) => ele.categorySlug === active);
	const sku = categoryFaces[active] ?? categoryFaces[FIRST];
	const product = products[sku];

	/** HANDLERS **/
	// a mouse has chosen the line already when it clicks, a finger chooses first and opens with the second tap
	const clickHandler = (e: React.MouseEvent, slug: string) => {
		if (slug === active) return;
		e.preventDefault();
		setActive(slug);
	};

	return (
		<section className={styles.finder}>
			<div className={styles.list}>
				<h1>{t('What do you need?')}</h1>
				<ul style={{ '--rows': categories.length || ROWS } as React.CSSProperties}>
					{categories.map((ele) => (
						<li key={ele._id}>
							<Link
								href={`/shop?category=${ele._id}`}
								data-active={ele.categorySlug === active || undefined}
								onMouseEnter={() => setActive(ele.categorySlug)}
								onFocus={() => setActive(ele.categorySlug)}
								onClick={(e) => clickHandler(e, ele.categorySlug)}
							>
								{t(ele.categoryName)}
								{'\u00a0'}
								<sup>{ele.categoryProducts}</sup>
							</Link>
						</li>
					))}
				</ul>
			</div>
			<div className={styles.face}>
				<Link href={productLink(product)} key={sku} data-photo aria-label={product?.productTitle}>
					<Cutout sku={sku} sizes={'(max-width: 899px) 80vw, 48vw'} priority={active === FIRST} />
				</Link>
				<div className={styles.line}>
					<Link href={productLink(product)}>
						{product ? splitTitle(product.productTitle, product.productBrand).name : '\u00a0'}
					</Link>
					<Price product={product} className={styles.price} />
					<AddButton product={product} className={styles.button} from={'section'} />
				</div>
				<Link href={category ? `/shop?category=${category._id}` : '/shop'} className={styles.more}>
					{category ? `${t(category.categoryName)}: ${productCount(t, category.categoryProducts)}` : t('All products')}
				</Link>
			</div>
		</section>
	);
};

export default Finder;
