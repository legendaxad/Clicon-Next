import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { GET_CATEGORIES } from '../../../../apollo/user/query';
import { Category } from '../../../types/category/category';
import { productCount } from '../../../utils';
import Cutout from '../common/Cutout';
import useDesignText from '../common/useDesignText';
import styles from '../../../../scss/designs/futuristic.module.scss';

/** categories in this section and the product inside each capsule **/
const capsules: { slug: string; sku: string }[] = [
	{ slug: 'headphone', sku: 'AB-HP-WHITE' },
	{ slug: 'gaming-console', sku: 'AB-MIC-GAME' },
	{ slug: 'computer-laptop', sku: 'MBA-M2-256' },
	{ slug: 'camera-photo', sku: 'AB-TRI-CARBON' },
	{ slug: 'electronics-devices', sku: 'AB-SPK-PARTY' },
	{ slug: 'watches-accessories', sku: 'AE-DIGI-BLUE' },
	{ slug: 'tv-home-appliances', sku: 'AB-BLENDER-12' },
	{ slug: 'mobile-accessories', sku: 'AB-GAN-98' },
];

/** tall capsules that open under the pointer. On phones they lie down and open the category with one tap **/
const Capsules = () => {
	const { t } = useDesignText();
	const [active, setActive] = useState<number>(0);

	/** APOLLO REQUESTS **/
	const { data } = useQuery(GET_CATEGORIES, { fetchPolicy: 'cache-first' });
	const categories: Category[] = data?.getCategories ?? [];

	return (
		<section className={styles.capsules}>
			<h2>{t('Pick your field.')}</h2>
			<div className={styles.capsuleRow}>
				{capsules.map((ele, index) => {
					const category = categories.find((item) => item.categorySlug === ele.slug);
					if (data && !category) return null;
					return (
						<Link
							key={ele.slug}
							href={category ? `/shop?category=${category._id}` : '/shop'}
							className={styles.capsule}
							data-open={index === active || undefined}
							onMouseEnter={() => setActive(index)}
							onFocus={() => setActive(index)}
						>
							<span className={styles.capsuleText}>
								<b>{category ? t(category.categoryName) : '\u00a0'}</b>
								<small>{category ? productCount(t, category.categoryProducts) : '\u00a0'}</small>
							</span>
							<Cutout sku={ele.sku} sizes={'(max-width: 899px) 30vw, 24vw'} />
						</Link>
					);
				})}
			</div>
		</section>
	);
};

export default Capsules;
