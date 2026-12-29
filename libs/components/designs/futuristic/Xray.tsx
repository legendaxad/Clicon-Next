import React, { CSSProperties, useCallback, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { heroProducts } from '../../../content';
import { can3d } from '../../../motion';
import { splitTitle } from '../../../designs';
import { DesignProducts } from '../common/useDesignProducts';
import { AddButton, Price, productLink } from '../common/ShopParts';
import AppImage from '../../common/AppImage';
import useSeen from '../common/useSeen';
import useDesignText from '../common/useDesignText';
import styles from '../../../../scss/designs/futuristic.module.scss';

const XrayCanvas = dynamic(() => import('./XrayCanvas'), { ssr: false });

/** pull the slider and the product comes apart. Uses the same models as the current home page **/
const Xray = ({ products }: DesignProducts) => {
	const { t } = useDesignText();
	const { ref, seen } = useSeen<HTMLElement>('500px 0px');
	const [active, setActive] = useState<number>(1);
	const [open, setOpen] = useState<number>(0);
	const [ready, setReady] = useState<boolean>(false);
	const current = heroProducts[active];
	const product = products[current.sku];

	/** HANDLERS **/
	const readyHandler = useCallback((value: boolean) => setReady(value), []);

	return (
		<section className={styles.xray} ref={ref}>
			<h2>{t('Look inside.')}</h2>
			<div className={styles.xrayStage} data-ready={ready || undefined} data-photo>
				<AppImage src={current.image} width={1200} height={1200} sizes={'(max-width: 899px) 100vw, 60vw'} />
				{seen && can3d() && (
					<XrayCanvas model={current.model} open={open / 100} onReady={readyHandler} className={styles.canvas} />
				)}
			</div>
			<div className={styles.xrayPick} role={'group'} aria-label={t('Products in this picture') as string}>
				{heroProducts.map((ele, index) => (
					<button key={ele.sku} type="button" aria-pressed={index === active} onClick={() => setActive(index)}>
						{t(ele.label)}
					</button>
				))}
			</div>
			<label className={styles.slider} style={{ '--open': `${open}%` } as CSSProperties}>
				<span>{t('Pull to take it apart')}</span>
				<input
					type="range"
					min={0}
					max={100}
					value={open}
					disabled={seen && !ready}
					onChange={(e) => setOpen(Number(e.target.value))}
				/>
			</label>
			<div className={styles.xrayBuy}>
				<Link href={productLink(product)}>
					{product ? splitTitle(product.productTitle, product.productBrand).name : '\u00a0'}
				</Link>
				<Price product={product} className={styles.price} />
				<AddButton product={product} className={styles.button} from={'section'} />
			</div>
		</section>
	);
};

export default Xray;
