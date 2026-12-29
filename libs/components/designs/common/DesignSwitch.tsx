import React from 'react';
import Link from 'next/link';
import { designPath, designs } from '../../../designs';
import useDesignText from './useDesignText';
import styles from '../../../../scss/designs/switch.module.scss';

/** a line above the page to jump between the five designs while comparing them. It is not part of any design **/
const DesignSwitch = ({ current }: { current: number }) => {
	const { t } = useDesignText();
	return (
		<nav className={styles.switch} aria-label={t('Home page designs') as string}>
			<span>{t(designs[current - 1].name)}</span>
			{designs.map((ele) => (
				<Link
					key={ele.number}
					href={designPath(ele.number)}
					prefetch={false}
					aria-current={ele.number === current ? 'page' : undefined}
					aria-label={`${ele.number}, ${t(ele.name)}`}
				>
					{ele.number}
				</Link>
			))}
			<Link href={'/design-showcase'} prefetch={false} className={styles.all}>
				{t('All designs')}
			</Link>
		</nav>
	);
};

export default DesignSwitch;
