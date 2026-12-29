import React, { CSSProperties, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { addToCart, getFinalPrice } from '../../../shop';
import { splitTitle } from '../../../designs';
import { Product } from '../../../types/product/product';
import { DesignProducts } from '../common/useDesignProducts';
import { LoadFailed, Price, productLink } from '../common/ShopParts';
import { useMoney } from '../../common/PriceTag';
import Cutout from '../common/Cutout';
import useDesignText from '../common/useDesignText';
import { KitItem, kits, kitWidths } from './kits';
import styles from '../../../../scss/designs/hybrid.module.scss';

const PHONE_SCALE = 1.5; // products take more of a narrow table

/** first screen: everything for one situation laid out on a table. A tap leaves a product out, another table moves them all **/
const KitTable = ({ products, failed, refetch }: DesignProducts) => {
	const { t } = useDesignText();
	const money = useMoney();
	const tableRef = useRef<HTMLDivElement>(null);
	const [active, setActive] = useState<number>(0);
	const [leftOut, setLeftOut] = useState<string[]>([]);
	const [complete, setComplete] = useState<boolean>(false);
	const [added, setAdded] = useState<boolean>(false);
	const kit = kits[active];

	// a product that lies on several tables is one element, so it can slide from its old place to the new one
	const skus = Object.keys(kitWidths).filter((sku) => complete || kits[0].items.some((ele) => ele.sku === sku));
	const placeOf = (sku: string): KitItem | undefined => kit.items.find((ele) => ele.sku === sku);
	const anyPlaceOf = (sku: string) => kits.flatMap((ele) => ele.items).find((ele) => ele.sku === sku) as KitItem;

	const chosen = kit.items
		.filter((ele) => !leftOut.includes(ele.sku))
		.map((ele) => products[ele.sku])
		.filter((ele): ele is Product => !!ele && ele.productStock > 0);
	const total = chosen.reduce((sum, ele) => sum + getFinalPrice(ele), 0);

	/** LIFECYCLES **/
	// the products of the other tables wait outside until the first one is on the screen
	useEffect(() => {
		const timer = setTimeout(() => setComplete(true), 1200);
		return () => clearTimeout(timer);
	}, []);

	useEffect(() => {
		if (!added) return;
		const timer = setTimeout(() => setAdded(false), 2000);
		return () => clearTimeout(timer);
	}, [added]);

	/** HANDLERS **/
	const kitHandler = (index: number) => {
		setComplete(true);
		setActive(index);
	};

	const leaveOutHandler = (sku: string) =>
		setLeftOut((prev) => (prev.includes(sku) ? prev.filter((ele) => ele !== sku) : [...prev, sku]));

	const addKitHandler = async () => {
		setAdded(true);
		await Promise.all(
			chosen.map((ele) =>
				addToCart(ele, 1, undefined, tableRef.current?.querySelector(`[data-sku="${ele.productSku}"]`)),
			),
		);
	};

	return (
		<section className={styles.kit} style={{ '--kit': kit.color, '--kit-ink': kit.ink } as CSSProperties}>
			<div className={styles.kitText}>
				<h1>{t('Pack your kit.')}</h1>
				<div className={styles.kitTabs} role={'group'} aria-label={t('Choose a table') as string}>
					{kits.map((ele, index) => (
						<button
							key={ele.name}
							type="button"
							aria-pressed={index === active}
							style={{ '--tab': ele.color, '--tab-ink': ele.ink } as CSSProperties}
							onClick={() => kitHandler(index)}
						>
							{t(ele.name)}
						</button>
					))}
				</div>
				<div className={styles.kitTotal}>
					<p aria-live="polite">
						<b key={total}>{total > 0 ? money(total) : '\u00a0'}</b>
						<span>{t('{{count}} things on the table', { count: chosen.length })}</span>
					</p>
					<button type="button" className={styles.solid} disabled={!chosen.length} onClick={addKitHandler}>
						{added ? t('Added') : t('Put the kit in the cart')}
					</button>
				</div>
			</div>

			<div className={styles.table} ref={tableRef}>
				{failed && <LoadFailed refetch={refetch} className={styles.failed} />}
				{skus.map((sku) => {
					const place = placeOf(sku);
					const { desk, phone } = place ?? anyPlaceOf(sku);
					const product = products[sku];
					const out = leftOut.includes(sku) || (!!product && product.productStock < 1);
					// what is not needed slides out over the nearest side
					const outside = (x: number) => (x < 50 ? -60 : 150);
					return (
						<div
							key={sku}
							className={styles.thing}
							data-sku={sku}
							data-away={!place || undefined}
							data-out={out || undefined}
							style={
								{
									'--x': place ? desk[0] : outside(desk[0]),
									'--y': desk[1],
									'--px': place ? phone[0] : outside(phone[0]),
									'--py': phone[1],
									'--w': kitWidths[sku],
									'--pw': kitWidths[sku] * PHONE_SCALE,
									'--turn': place ? kit.items.indexOf(place) : 0,
								} as CSSProperties
							}
						>
							<button
								type="button"
								aria-pressed={!out}
								aria-label={`${product?.productTitle ?? ''}: ${out ? t('Put it back') : t('Leave it out')}`}
								disabled={!product || product.productStock < 1}
								onClick={() => leaveOutHandler(sku)}
							>
								<Cutout
									sku={sku}
									sizes={'(max-width: 899px) 36vw, 22vw'}
									priority={kits[0].items.some((e) => e.sku === sku)}
								/>
							</button>
							<Link href={productLink(product)}>
								{product ? splitTitle(product.productTitle, product.productBrand).name : '\u00a0'}
							</Link>
							<Price product={product} className={styles.price} />
						</div>
					);
				})}
			</div>
		</section>
	);
};

export default KitTable;
