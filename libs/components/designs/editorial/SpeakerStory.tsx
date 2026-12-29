import React from 'react';
import AppImage from '../../common/AppImage';
import { DesignProducts } from '../common/useDesignProducts';
import useDesignText from '../common/useDesignText';
import Spread from './Spread';
import ShopLine from './ShopLine';
import useStory from './useStory';
import styles from '../../../../scss/designs/editorial.module.scss';

/** a photo page, a headline that walks into the photo, one long column and a reader's quote **/
const SpeakerStory = ({ products, refetch }: DesignProducts) => {
	const { t } = useDesignText();
	const product = products['AB-SPK-RETRO'];
	const story = useStory(product);

	return (
		<Spread id={'speaker'} className={styles.speaker}>
			<div className={styles.speakerPhoto} data-photo>
				{product && (
					<AppImage
						src={product.productImages[2]}
						alt={product.productTitle}
						width={1200}
						height={1200}
						sizes={'(max-width: 899px) 100vw, 58vw'}
					/>
				)}
			</div>
			<h2>{t('Warm wood, loud heart')}</h2>
			<div className={styles.speakerText}>
				<p className={styles.lead}>{story.text}</p>
				<dl>
					{story.specs.map((ele) => (
						<div key={ele.specName}>
							<dt>{ele.specName}</dt>
							<dd>{ele.specValue}</dd>
						</div>
					))}
				</dl>
				<ShopLine product={product} refetch={refetch} />
			</div>
			{story.review && (
				<blockquote>
					<p>{story.review.reviewContent}</p>
					<footer>{story.review.memberData?.memberFullName}</footer>
				</blockquote>
			)}
		</Spread>
	);
};

export default SpeakerStory;
