import React, { CSSProperties, useMemo } from 'react';
import Link from 'next/link';
import { cutouts } from '../../../cutouts';
import { Product } from '../../../types/product/product';
import { DesignProducts } from '../common/useDesignProducts';
import Cutout from '../common/Cutout';
import useDesignText from '../common/useDesignText';
import styles from '../../../../scss/designs/hybrid.module.scss';

const awnings = ['#ff6b47', '#0f6d5c', '#d61f69', '#1f5bff', '#f2a900', '#6a3fd1'];
const ON_COUNTER = 3;

interface Stall {
	id: string;
	name: string;
	goods: Product[];
}

/** the independent sellers behind the store, each with an own stall and the goods they really sell **/
const Market = ({ products }: DesignProducts) => {
	const { t } = useDesignText();

	const stalls = useMemo(() => {
		const list: Stall[] = [];
		Object.values(products).forEach((ele) => {
			const store = ele?.memberData;
			if (!ele || !store?.memberStoreName || !cutouts[ele.productSku]) return;
			let stall = list.find((item) => item.id === store._id);
			if (!stall) list.push((stall = { id: store._id, name: store.memberStoreName, goods: [] }));
			if (stall.goods.length < ON_COUNTER) stall.goods.push(ele);
		});
		return list;
	}, [products]);

	return (
		<section className={styles.market}>
			<h2>{t('Small shops, one checkout')}</h2>
			<ul>
				{stalls.map((stall, index) => (
					<li key={stall.id} style={{ '--awning': awnings[index % awnings.length] } as CSSProperties}>
						<Link href={`/store?id=${stall.id}`}>
							<i className={styles.awning} aria-hidden />
							<span className={styles.goods} aria-hidden>
								{stall.goods.map((ele) => (
									<Cutout key={ele._id} sku={ele.productSku} sizes={'(max-width: 899px) 18vw, 9vw'} />
								))}
							</span>
							<b>{stall.name}</b>
						</Link>
					</li>
				))}
			</ul>
			<Link href={'/shop'} className={styles.solid}>
				{t('Shop all products')}
			</Link>
		</section>
	);
};

export default Market;
