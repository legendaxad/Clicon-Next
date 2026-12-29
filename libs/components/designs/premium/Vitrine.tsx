import React, { CSSProperties, useRef, useState } from 'react';
import Link from 'next/link';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { splitTitle } from '../../../designs';
import { DesignProducts } from '../common/useDesignProducts';
import { AddButton, LikeButton, Price, productLink } from '../common/ShopParts';
import Cutout from '../common/Cutout';
import useDesignText from '../common/useDesignText';
import styles from '../../../../scss/designs/premium.module.scss';

/** the products on the stage with the color of the light behind them **/
export const vitrineObjects: { sku: string; tone: string; scale: number }[] = [
	{ sku: 'AB-SPK-RETRO', tone: '#b5713a', scale: 1 },
	{ sku: 'IPH-15P-128', tone: '#a99c86', scale: 0.72 },
	{ sku: 'AC-ESPRESSO-58', tone: '#8b949c', scale: 0.84 },
	{ sku: 'SYM-CLASSIC-BR', tone: '#a8794f', scale: 0.62 },
	{ sku: 'AB-HP-WHITE', tone: '#c39a8b', scale: 0.72 },
];

const SWIPE = 40; // pixels

/** first screen: a dark room with one lit product. The neighbors wait in the dark on both sides **/
const Vitrine = ({ products, refetch }: DesignProducts) => {
	const { t } = useDesignText();
	const [active, setActive] = useState<number>(0);
	const touchFrom = useRef<number | null>(null);
	const count = vitrineObjects.length;
	const product = products[vitrineObjects[active].sku];
	const title = product ? splitTitle(product.productTitle, product.productBrand) : null;

	/** HANDLERS **/
	const moveHandler = (step: number) => setActive((active + step + count) % count);

	const keyHandler = (e: React.KeyboardEvent) => {
		if (e.key === 'ArrowLeft') moveHandler(-1);
		if (e.key === 'ArrowRight') moveHandler(1);
	};

	const touchEndHandler = (e: React.TouchEvent) => {
		if (touchFrom.current === null) return;
		const way = e.changedTouches[0].clientX - touchFrom.current;
		touchFrom.current = null;
		if (Math.abs(way) > SWIPE) moveHandler(way < 0 ? 1 : -1);
	};

	return (
		<section className={styles.vitrine} onKeyDown={keyHandler}>
			{vitrineObjects.map((ele, index) => (
				<div
					key={ele.sku}
					className={styles.light}
					data-on={index === active || undefined}
					style={{ '--tone': ele.tone } as CSSProperties}
					aria-hidden
				/>
			))}
			<h1>{t('Electronics worth looking at.')}</h1>

			<div
				className={styles.stage}
				data-photo
				onTouchStart={(e) => (touchFrom.current = e.touches[0].clientX)}
				onTouchEnd={touchEndHandler}
			>
				{vitrineObjects.map((ele, index) => {
					// -2 to 2: how many places from the light, the shorter way around
					let place = (index - active + count) % count;
					if (place > count / 2) place -= count;
					return (
						<div
							key={ele.sku}
							className={styles.object}
							data-place={place}
							style={{ '--scale': ele.scale } as CSSProperties}
							onClick={() => place !== 0 && setActive(index)}
						>
							<Cutout sku={ele.sku} sizes={'(max-width: 1199px) 80vw, 50vw'} priority={index === 0} draggable={false} />
							<Cutout sku={ele.sku} sizes={'(max-width: 1199px) 80vw, 50vw'} className={styles.mirror} />
						</div>
					);
				})}
			</div>

			<div className={styles.plate}>
				<div className={styles.name} aria-live={'polite'}>
					<Link href={productLink(product)}>{title?.name ?? '\u00a0'}</Link>
					<span>{title?.finish || (product ? product.productBrand : '\u00a0')}</span>
				</div>
				<div className={styles.arrows}>
					<button type="button" aria-label={t('Previous product') as string} onClick={() => moveHandler(-1)}>
						<ArrowBackRoundedIcon />
					</button>
					<button type="button" aria-label={t('Next product') as string} onClick={() => moveHandler(1)}>
						<ArrowForwardRoundedIcon />
					</button>
				</div>
				<div className={styles.buy}>
					<Price product={product} className={styles.price} />
					<AddButton product={product} className={styles.button} from={'section'} />
					<LikeButton product={product} className={styles.like} refetch={refetch} />
				</div>
			</div>
		</section>
	);
};

export default Vitrine;
