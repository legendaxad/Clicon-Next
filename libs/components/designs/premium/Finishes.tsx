import React, { useState } from 'react';
import Link from 'next/link';
import { splitTitle } from '../../../designs';
import { DesignProducts } from '../common/useDesignProducts';
import { AddButton, Price, productLink } from '../common/ShopParts';
import Cutout from '../common/Cutout';
import useDesignText from '../common/useDesignText';
import styles from '../../../../scss/designs/premium.module.scss';

export const finishSkus = [
	'IPH-15P-128',
	'GGL-PX8-128',
	'MI-14-256',
	'OP-9PRO',
	'SAM-ZF5-256',
	'SAM-A71',
	'VIVO-Y51',
	'SAM-S21',
	'IPH-11-64',
	'GGL-PX6P',
	'NTH-P2-256',
	'SAM-S24U-256',
];

/** phones side by side as strips of their back. The chosen one opens and shows its screen, phones swipe instead **/
const Finishes = ({ products, loading }: DesignProducts) => {
	const { t } = useDesignText();
	const [active, setActive] = useState<string>(finishSkus[0]);
	const list = finishSkus.filter((sku) => loading || products[sku]);

	return (
		<section className={styles.finishes}>
			<header>
				<h2>{t('Choose by finish')}</h2>
				<p>{t('Titanium, jade, violet, mint. Pick a phone by the side you will hold.')}</p>
			</header>
			<ul>
				{list.map((sku) => {
					const product = products[sku];
					const title = product ? splitTitle(product.productTitle, product.productBrand) : null;
					return (
						<li key={sku} data-open={sku === active || undefined} onMouseEnter={() => setActive(sku)}>
							<button
								type="button"
								className={styles.strip}
								aria-expanded={sku === active}
								aria-label={product?.productTitle}
								onClick={() => setActive(sku)}
								onFocus={() => setActive(sku)}
								data-photo
							>
								<Cutout sku={sku} sizes={'(max-width: 899px) 70vw, 420px'} />
							</button>
							<div className={styles.stripText}>
								<Link href={productLink(product)}>{title?.name}</Link>
								<span>{title?.finish}</span>
								<div className={styles.captionBuy}>
									<Price product={product} className={styles.price} />
									<AddButton product={product} className={styles.textButton} from={'li'} />
								</div>
							</div>
						</li>
					);
				})}
			</ul>
		</section>
	);
};

export default Finishes;
