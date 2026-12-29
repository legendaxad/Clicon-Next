import React, { CSSProperties, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { getFinalPrice } from '../../../shop';
import { splitTitle } from '../../../designs';
import { Product } from '../../../types/product/product';
import { DesignProducts } from '../common/useDesignProducts';
import { AddButton, productLink } from '../common/ShopParts';
import { useMoney } from '../../common/PriceTag';
import Cutout from '../common/Cutout';
import useDesignText from '../common/useDesignText';
import styles from '../../../../scss/designs/hybrid.module.scss';

export const rulerSkus = [
	'AB-TRI-MINI',
	'EONO-WATCH-STAND',
	'AB-MOUSE-ERGO',
	'AB-FIT-RED',
	'AB-SPK-BLUE',
	'AB-TRACKBALL',
	'AB-RISER-WOOD',
	'AB-HP-WHITE',
	'AB-FAN-TOWER',
	'AB-KB-GAME',
	'AB-SPK-SHELF',
	'BEATS-SOLO3',
	'AB-MICRO-23',
	'VIVO-Y51',
	'IPH-11-64',
	'PS5-DISC',
	'AC-ESPRESSO-58',
	'MBA-M2-256',
	'DRN-4K-W',
];

const labels = [20, 50, 100, 200, 500, 1000];
const DRAG = 6; // pixels a mouse moves before a click becomes a drag

/** all prices on one ruler: products hang where they cost, cheap on the left. Every step to the right doubles the price **/
const PriceRuler = ({ products }: DesignProducts) => {
	const { t } = useDesignText();
	const money = useMoney();
	const ref = useRef<HTMLDivElement>(null);
	const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
	const [near, setNear] = useState<number>(labels[0]);

	const list = useMemo(
		() =>
			rulerSkus
				.map((sku) => products[sku])
				.filter((ele): ele is Product => !!ele)
				.sort((a, b) => getFinalPrice(a) - getFinalPrice(b)),
		[products],
	);

	/** LIFECYCLES **/
	// the button of the price range in the middle of the screen is the active one
	useEffect(() => {
		const root = ref.current;
		if (!root) return;
		const observer = new IntersectionObserver(
			(entries) => {
				const hit = entries.find((ele) => ele.isIntersecting);
				if (hit) setNear(Number((hit.target as HTMLElement).dataset.price));
			},
			{ root, rootMargin: '0px -50% 0px -49%' },
		);
		root.querySelectorAll('[data-price]').forEach((ele) => observer.observe(ele));
		return () => observer.disconnect();
	}, []);

	/** HANDLERS **/
	const goHandler = (price: number) => {
		const root = ref.current;
		const mark = root?.querySelector<HTMLElement>(`[data-price="${price}"]`);
		if (root && mark) root.scrollTo({ left: mark.offsetLeft - root.clientWidth * 0.3, behavior: 'smooth' });
	};

	const downHandler = (e: React.PointerEvent<HTMLDivElement>) => {
		if (e.pointerType !== 'mouse' || e.button !== 0) return;
		drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false };
	};

	const moveHandler = (e: React.PointerEvent<HTMLDivElement>) => {
		if (!drag.current) return;
		const way = e.clientX - drag.current.x;
		if (!drag.current.moved && Math.abs(way) > DRAG) {
			drag.current.moved = true;
			e.currentTarget.setPointerCapture(e.pointerId);
		}
		if (drag.current.moved) e.currentTarget.scrollLeft = drag.current.left - way;
	};

	const upHandler = () => {
		// the click that ends a drag comes right after this, it must not open a product
		setTimeout(() => (drag.current = null));
	};

	const clickHandler = (e: React.MouseEvent) => {
		if (drag.current?.moved) e.preventDefault();
	};

	return (
		<section className={styles.ruler}>
			<header>
				<h2>{t('What do you want to spend?')}</h2>
				<div role={'group'} aria-label={t('Go to a price') as string}>
					{labels.map((price) => (
						<button key={price} type="button" aria-pressed={near === price} onClick={() => goHandler(price)}>
							{money(price).replace(/\.00$/, '')}
						</button>
					))}
				</div>
			</header>
			<div
				ref={ref}
				className={styles.strip}
				tabIndex={0}
				role={'group'}
				aria-label={t('Products from cheap to expensive') as string}
				onPointerDown={downHandler}
				onPointerMove={moveHandler}
				onPointerUp={upHandler}
				onPointerCancel={upHandler}
				onClickCapture={clickHandler}
				onDragStart={(e) => e.preventDefault()}
			>
				{/* a column per product keeps them apart, the marks of the ruler sit between them where they belong */}
				<ol>
					{labels.map((price, index) => {
						const next = labels[index + 1] ?? Infinity;
						const from = index === 0 ? 0 : price;
						return (
							<li
								key={price}
								data-price={price}
								style={
									{
										'--things': Math.max(
											list.filter((ele) => getFinalPrice(ele) >= from && getFinalPrice(ele) < next).length,
											2,
										),
									} as CSSProperties
								}
							>
								<b className={styles.mark}>{money(price).replace(/\.00$/, '')}</b>
								<ul>
									{list
										.filter((ele) => getFinalPrice(ele) >= from && getFinalPrice(ele) < next)
										.map((ele) => (
											<li key={ele._id}>
												<Link href={productLink(ele)} draggable={false}>
													<Cutout sku={ele.productSku} sizes={'240px'} draggable={false} />
													<span>{splitTitle(ele.productTitle, ele.productBrand).name}</span>
												</Link>
												<AddButton product={ele} className={styles.tag} from={'li'} label={money(getFinalPrice(ele))} />
											</li>
										))}
								</ul>
							</li>
						);
					})}
				</ol>
			</div>
		</section>
	);
};

export default PriceRuler;
