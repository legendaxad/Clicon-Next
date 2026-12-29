import React from 'react';
import Cutout from '../common/Cutout';
import { cutouts } from '../../../cutouts';
import { splitTitle } from '../../../designs';
import { Product } from '../../../types/product/product';
import { DesignProducts } from '../common/useDesignProducts';
import useDesignText from '../common/useDesignText';
import Spread from './Spread';
import ShopLine from './ShopLine';
import useStory from './useStory';
import styles from '../../../../scss/designs/editorial.module.scss';

export const watchSkus = ['SYM-CLASSIC-BR', 'AE-FIELD-BLK', 'AE-DRESS-ROSE'];

const WatchText = ({ sku, product }: { sku: string; product?: Product }) => {
	const story = useStory(product);
	const title = product ? splitTitle(product.productTitle, product.productBrand) : null;
	return (
		<div className={styles.watch}>
			{/* the lines follow the outline of the watch, so the shape comes from the picture itself */}
			<Cutout sku={sku} sizes={'(max-width: 899px) 46vw, 24vw'} />
			<style jsx>{`
				div > :global(img) {
					shape-outside: url('/img/designs/cut/${cutouts[sku].file}.webp');
				}
			`}</style>
			<p>
				<b>{title?.name}.</b> {story.text}
			</p>
		</div>
	);
};

/** three watches with the text running around them **/
const WatchStory = ({ products, refetch }: DesignProducts) => {
	const { t } = useDesignText();
	return (
		<Spread id={'watches'} className={styles.watches}>
			<h2>{t('Time, without a charger')}</h2>
			<div className={styles.watchList}>
				{watchSkus.map((sku) => (
					<article key={sku}>
						<WatchText sku={sku} product={products[sku]} />
						<ShopLine product={products[sku]} refetch={refetch} />
					</article>
				))}
			</div>
		</Spread>
	);
};

export default WatchStory;
