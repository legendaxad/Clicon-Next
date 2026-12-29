import React, { CSSProperties } from 'react';
import Link from 'next/link';
import { splitTitle } from '../../../designs';
import { DesignProducts } from '../common/useDesignProducts';
import { AddButton, Price, productLink } from '../common/ShopParts';
import AppImage from '../../common/AppImage';
import useDesignText from '../common/useDesignText';
import styles from '../../../../scss/designs/minimal.module.scss';

/** photo is the place in the product's own gallery, x and y say where the product stands in percent,
    zoom cuts off the white edge some photos have **/
export const homePhotos: { sku: string; photo: number; x: number; y: number; zoom: number; title: string }[] = [
	{ sku: 'AB-KETTLE-GLASS', photo: 2, x: 52, y: 63, zoom: 1, title: 'Kitchen' },
	{ sku: 'AB-RISER-WOOD', photo: 1, x: 67, y: 77, zoom: 1.4, title: 'Desk' },
];

/** two photos of real rooms, the dot on each one sells the product you see **/
const AtHome = ({ products }: DesignProducts) => {
	const { t } = useDesignText();
	return (
		<section className={styles.atHome}>
			{homePhotos.map((ele) => {
				const product = products[ele.sku];
				return (
					<figure key={ele.sku} style={{ '--x': `${ele.x}%`, '--y': `${ele.y}%`, '--zoom': ele.zoom } as CSSProperties}>
						<div className={styles.room}>
							{product && (
								<AppImage
									src={product.productImages[ele.photo] ?? product.productImages[0]}
									alt={`${t(ele.title)}: ${product.productTitle}`}
									width={1200}
									height={1200}
									sizes={'(max-width: 899px) 100vw, 50vw'}
								/>
							)}
							<span className={styles.dot} aria-hidden />
						</div>
						<figcaption>
							<Link href={productLink(product)}>
								{product ? splitTitle(product.productTitle, product.productBrand).name : '\u00a0'}
							</Link>
							<Price product={product} className={styles.price} />
							<AddButton product={product} className={styles.quiet} from={'figure'} />
						</figcaption>
					</figure>
				);
			})}
		</section>
	);
};

export default AtHome;
