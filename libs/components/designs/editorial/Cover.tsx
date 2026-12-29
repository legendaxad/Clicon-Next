import React from 'react';
import Cutout from '../common/Cutout';
import useDesignText from '../common/useDesignText';
import Spread from './Spread';
import styles from '../../../../scss/designs/editorial.module.scss';

const coverLines: { title: string; text: string; to: string; side: string }[] = [
	{
		title: 'Forty watts in a wooden coat',
		text: 'The speaker everyone who visits asks about',
		to: 'speaker',
		side: 'left',
	},
	{ title: 'Better than the cafe downstairs', text: 'Grind, press, pour', to: 'coffee', side: 'right' },
];

/** the cover: the name of the store as a masthead with a product standing in front of it **/
const Cover = () => {
	const { t } = useDesignText();
	const drawLines = (side: string) => (
		<ul className={styles[side]}>
			{coverLines
				.filter((ele) => ele.side === side)
				.map((ele) => (
					<li key={ele.to}>
						<a href={`#${ele.to}`}>
							<b>{t(ele.title)}</b>
							<span>{t(ele.text)}</span>
						</a>
					</li>
				))}
		</ul>
	);

	return (
		<Spread className={styles.cover}>
			<h1>
				<span aria-hidden>Clicon</span>
				<span className={styles.hidden}>{t('Clicon, the store you can read')}</span>
			</h1>
			<Cutout sku={'AB-SPK-RETRO'} sizes={'(max-width: 899px) 92vw, 54vw'} priority className={styles.coverStar} />
			{drawLines('left')}
			{drawLines('right')}
		</Spread>
	);
};

export default Cover;
