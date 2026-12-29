import React from 'react';
import Cutout from '../common/Cutout';
import { DesignProducts } from '../common/useDesignProducts';
import useDesignText from '../common/useDesignText';
import Spread from './Spread';
import ShopLine from './ShopLine';
import useStory from './useStory';
import styles from '../../../../scss/designs/editorial.module.scss';

/** three words as large as the page, with the machine and the kettle standing between them **/
const CoffeeStory = ({ products, refetch }: DesignProducts) => {
	const { t } = useDesignText();
	const machine = products['AC-ESPRESSO-58'];
	const kettle = products['AC-KETTLE-GOOSE'];
	const machineStory = useStory(machine);
	const kettleStory = useStory(kettle);
	const [first, second, third] = (t('Grind.|Press.|Pour.') as string).split('|');

	return (
		<Spread id={'coffee'} className={styles.coffee}>
			<h2>
				<span>{first} </span>
				<span>{second} </span>
				<span>{third}</span>
			</h2>
			<div className={styles.machine} data-photo>
				<Cutout sku={'AC-ESPRESSO-58'} sizes={'(max-width: 899px) 70vw, 38vw'} />
			</div>
			<div className={styles.kettle}>
				<Cutout sku={'AC-KETTLE-GOOSE'} sizes={'(max-width: 899px) 60vw, 34vw'} />
			</div>
			<div className={styles.machineText}>
				<p>{machineStory.text}</p>
				<ShopLine product={machine} refetch={refetch} />
			</div>
			<div className={styles.kettleText}>
				<p>{kettleStory.text}</p>
				<ShopLine product={kettle} refetch={refetch} />
			</div>
		</Spread>
	);
};

export default CoffeeStory;
