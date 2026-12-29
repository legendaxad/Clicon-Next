import React from 'react';
import Link from 'next/link';
import { DesignProducts } from '../common/useDesignProducts';
import { AddButton, Price, productLink } from '../common/ShopParts';
import AppImage from '../../common/AppImage';
import useDesignText from '../common/useDesignText';
import styles from '../../../../scss/designs/premium.module.scss';

/** photo is the place of the close-up in the product's own gallery **/
export const closeUps: { sku: string; photo: number; title: string; text: string; look: string }[] = [
	{
		sku: 'AB-SPK-RETRO',
		photo: 3,
		title: 'Brass you can turn',
		text: 'Volume, treble and bass each get their own knob. The body around them is wood.',
		look: 'wide',
	},
	{
		sku: 'AC-ESPRESSO-58',
		photo: 3,
		title: 'Steel, one dial',
		text: 'It grinds into the filter and holds the temperature to the degree.',
		look: 'champagne',
	},
	{
		sku: 'AB-KB-GAME',
		photo: 3,
		title: 'Keys that find you in the dark',
		text: 'Mechanical switches, lit from below.',
		look: 'night',
	},
];

/** close-up photographs, large enough to see the material. The photo moves a little slower than the page **/
const CloseUps = ({ products }: DesignProducts) => {
	const { t } = useDesignText();
	return (
		<section className={styles.closeUps} aria-label={t('Close up') as string}>
			{closeUps.map((ele) => {
				const product = products[ele.sku];
				return (
					<figure key={ele.sku} className={`${styles.closeUp} ${styles[ele.look]}`}>
						<Link href={productLink(product)} className={styles.frame} aria-label={product?.productTitle} data-photo>
							{product && (
								<AppImage
									src={product.productImages[ele.photo] ?? product.productImages[0]}
									width={1200}
									height={1200}
									sizes={ele.look === 'wide' ? '100vw' : '(max-width: 899px) 100vw, 58vw'}
								/>
							)}
						</Link>
						<figcaption>
							<h2>{t(ele.title)}</h2>
							<p>{t(ele.text)}</p>
							<div className={styles.captionBuy}>
								<Price product={product} className={styles.price} />
								<AddButton product={product} className={styles.textButton} from={'figure'} />
							</div>
						</figcaption>
					</figure>
				);
			})}
		</section>
	);
};

export default CloseUps;
