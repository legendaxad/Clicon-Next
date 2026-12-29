import React, { useCallback, useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { productModels } from '../../../content';
import { can3d, whenIdle } from '../../../motion';
import { splitTitle } from '../../../designs';
import { DesignProducts } from '../common/useDesignProducts';
import { AddButton, LikeButton, Price, productLink } from '../common/ShopParts';
import Cutout from '../common/Cutout';
import useDesignText from '../common/useDesignText';
import styles from '../../../../scss/designs/futuristic.module.scss';

// three.js is big, it loads after the page
const RingCanvas = dynamic(() => import('./RingCanvas'), { ssr: false });

export const rings: { label: string; skus: string[] }[] = [
	{
		label: 'Phones',
		skus: [
			'SAM-S21',
			'IPH-15P-128',
			'SAM-A71',
			'GGL-PX6P',
			'OP-9PRO',
			'IPH-11-64',
			'SAM-ZF5-256',
			'VIVO-Y51',
			'NTH-P2-256',
			'GGL-PX8-128',
			'SAM-S24U-256',
			'MI-14-256',
		],
	},
	{ label: 'Play and work', skus: ['PS5-DISC', 'DRN-4K-W', 'MBA-M2-256', 'XBX-ELITE2', 'BEATS-SOLO3'] },
];

/** first screen: a ring of real 3D products. Drag it, or use the arrows. Without 3D the pictures change instead **/
const Ring = ({ products, refetch }: DesignProducts) => {
	const { t } = useDesignText();
	const [ring, setRing] = useState<number>(0);
	const [front, setFront] = useState<number>(0);
	const [turns, setTurns] = useState<number>(0);
	const [sceneOn, setSceneOn] = useState<boolean>(false);
	const [ready, setReady] = useState<boolean>(false);
	const skus = rings[ring].skus;
	const models = useMemo(() => rings[ring].skus.map((sku) => productModels[sku]), [ring]);
	const sku = skus[front] ?? skus[0];
	const product = products[sku];

	/** LIFECYCLES **/
	useEffect(() => {
		if (!can3d()) return;
		return whenIdle(() => setSceneOn(true));
	}, []);

	/** HANDLERS **/
	const readyHandler = useCallback((value: boolean) => setReady(value), []);
	const frontHandler = useCallback((index: number) => setFront(index), []);

	const turnHandler = (way: number) => {
		if (ready) setTurns(turns + way);
		else setFront((front + way + skus.length) % skus.length);
	};

	const ringHandler = (index: number) => {
		setFront(0);
		setRing(index);
	};

	return (
		<section className={styles.ring} data-ready={ready || undefined}>
			<div className={styles.aurora} aria-hidden>
				<i />
				<i />
				<i />
				<i />
			</div>
			<h1>
				{(t('Spin it.|Own it.') as string).split('|').map((line) => (
					<span key={line}>{line}</span>
				))}
			</h1>
			<div className={styles.ringStage} data-photo>
				<Cutout sku={sku} sizes={'(max-width: 899px) 60vw, 30vw'} priority={!sceneOn} />
				{sceneOn && (
					<RingCanvas
						models={models}
						turns={turns}
						onFront={frontHandler}
						onReady={readyHandler}
						className={styles.canvas}
					/>
				)}
			</div>

			<div className={styles.ringTabs} role={'group'} aria-label={t('Products on the ring') as string}>
				{rings.map((ele, index) => (
					<button key={ele.label} type="button" aria-pressed={index === ring} onClick={() => ringHandler(index)}>
						{t(ele.label)}
					</button>
				))}
			</div>

			<div className={styles.dock}>
				<button
					type="button"
					className={styles.round}
					aria-label={t('Previous product') as string}
					onClick={() => turnHandler(-1)}
				>
					<ArrowBackRoundedIcon />
				</button>
				<div className={styles.dockText} aria-live={'polite'}>
					<Link href={productLink(product)}>
						{product ? splitTitle(product.productTitle, product.productBrand).name : '\u00a0'}
					</Link>
					<Price product={product} className={styles.price} />
				</div>
				<AddButton product={product} className={styles.button} from={'section'} />
				<LikeButton product={product} className={styles.round} refetch={refetch} />
				<button
					type="button"
					className={styles.round}
					aria-label={t('Next product') as string}
					onClick={() => turnHandler(1)}
				>
					<ArrowForwardRoundedIcon />
				</button>
			</div>
		</section>
	);
};

export default Ring;
