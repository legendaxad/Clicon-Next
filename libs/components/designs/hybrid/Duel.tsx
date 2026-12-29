import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { GET_PRODUCTS_BY_IDS } from '../../../../apollo/user/query';
import { Product } from '../../../types/product/product';
import { splitTitle } from '../../../designs';
import { DesignProducts } from '../common/useDesignProducts';
import { AddButton, LikeButton, Price, productLink } from '../common/ShopParts';
import Cutout from '../common/Cutout';
import useDesignText from '../common/useDesignText';
import styles from '../../../../scss/designs/hybrid.module.scss';

export const duelSkus = ['IPH-15P-128', 'GGL-PX8-128', 'SAM-S24U-256', 'NTH-P2-256', 'MI-14-256', 'OP-9PRO'];

const specNames = ['Display', 'Processor', 'Camera', 'Battery'];

/** two phones and their real facts: keep one, and the next one comes to challenge it **/
const Duel = ({ products, refetch }: DesignProducts) => {
	const { t } = useDesignText();
	const [pair, setPair] = useState<[string, string]>([duelSkus[0], duelSkus[1]]);
	const [round, setRound] = useState<number>(1);
	const [winner, setWinner] = useState<string>('');
	const rounds = duelSkus.length - 1;

	/** APOLLO REQUESTS **/
	const ids = duelSkus.map((sku) => products[sku]?._id).filter(Boolean);
	const { data } = useQuery(GET_PRODUCTS_BY_IDS, { variables: { input: ids }, skip: ids.length < 2 });
	const specOf = (sku: string, name: string): string => {
		const full = (data?.getProductsByIds ?? []).find((ele: Product) => ele.productSku === sku);
		return full?.productSpecs?.find((ele: { specName: string }) => ele.specName === name)?.specValue ?? '';
	};
	const nameOf = (sku: string) => {
		const product = products[sku];
		return product ? splitTitle(product.productTitle, product.productBrand).name : '\u00a0';
	};

	/** HANDLERS **/
	const keepHandler = (side: 0 | 1) => {
		if (round === rounds) {
			setWinner(pair[side]);
			return;
		}
		const next = duelSkus[round + 1];
		setPair(side === 0 ? [pair[0], next] : [next, pair[1]]);
		setRound(round + 1);
	};

	const againHandler = () => {
		setPair([duelSkus[0], duelSkus[1]]);
		setRound(1);
		setWinner('');
	};

	if (winner) {
		const product = products[winner];
		return (
			<section className={styles.duel} data-done>
				<div className={styles.champion}>
					<Cutout key={winner} sku={winner} sizes={'(max-width: 899px) 70vw, 34vw'} />
				</div>
				<div className={styles.championText}>
					<h2 aria-live="polite">{t('{{name}} it is.', { name: nameOf(winner) })}</h2>
					<Price product={product} className={styles.price} />
					<div>
						<AddButton product={product} className={styles.solid} from={'section'} />
						<LikeButton product={product} className={styles.like} refetch={refetch} />
					</div>
					<Link href={productLink(product)}>{t('Colors, memory and all details')}</Link>
					<button type="button" onClick={againHandler}>
						{t('Play again')}
					</button>
				</div>
			</section>
		);
	}

	return (
		<section className={styles.duel}>
			<header>
				<h2>{t('Which phone? Keep one.')}</h2>
				<p aria-live="polite">{t('Round {{round}} of {{rounds}}', { round, rounds })}</p>
			</header>
			{pair.map((sku, side) => (
				<div className={styles.corner} data-side={side} key={side}>
					<button
						type="button"
						className={styles.fighter}
						disabled={!products[sku]}
						aria-label={`${t('Keep')} ${nameOf(sku)}`}
						onClick={() => keepHandler(side as 0 | 1)}
					>
						<Cutout key={sku} sku={sku} sizes={'(max-width: 899px) 42vw, 26vw'} />
						<b>{nameOf(sku)}</b>
						<Price product={products[sku]} className={styles.price} />
						<span className={styles.solid}>{t('Keep')}</span>
					</button>
				</div>
			))}
			<table>
				<tbody>
					{specNames.map((name) => (
						<tr key={name}>
							<td>{specOf(pair[0], name) || t('Not listed')}</td>
							<th scope="row">{t(name)}</th>
							<td>{specOf(pair[1], name) || t('Not listed')}</td>
						</tr>
					))}
				</tbody>
			</table>
		</section>
	);
};

export default Duel;
