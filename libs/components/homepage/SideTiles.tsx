import React from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next/pages';
import { Box } from '@mui/material';
import { GET_PRODUCTS } from '../../../apollo/user/query';
import { Product } from '../../types/product/product';
import { Direction } from '../../enums/common.enum';
import { getDiscountPercent } from '../../shop';
import { heroProducts } from '../../content';
import useDeals from '../../hooks/useDeals';
import AppImage from '../common/AppImage';
import PriceTag from '../common/PriceTag';

const shownInHero = heroProducts.map((ele) => ele.sku);

/** the two small tiles beside the hero: the biggest discount and the newest product of the catalog **/
const SideTiles = () => {
	const { t } = useTranslation('common');

	/** APOLLO REQUESTS **/
	const deal: Product | undefined = useDeals()[0];
	const { data: newData } = useQuery(GET_PRODUCTS, {
		variables: {
			input: { page: 1, limit: 8, sort: 'createdAt', direction: Direction.DESC, search: { inStock: true } },
		},
	});
	// not the same product twice on one screen
	const newest: Product | undefined = (newData?.getProducts?.list ?? []).find(
		(ele: Product) => ele._id !== deal?._id && !shownInHero.includes(ele.productSku),
	);

	const tiles = [
		{
			key: 'deal',
			product: deal,
			label: deal ? t('{{n}}% off', { n: getDiscountPercent(deal) }) : '',
			all: '/shop?onSale=true',
			allLabel: 'All deals',
		},
		{ key: 'new', product: newest, label: t('Just in'), all: '/shop?sort=newest', allLabel: 'New arrivals' },
	];

	return (
		<>
			{tiles.map(({ key, product, label, all, allLabel }) => (
				<Box key={key} className={`side-tile ${key}`}>
					{product && (
						<>
							<Link href={`/shop/detail?id=${product._id}`} className={'about'}>
								<span className={'label'}>{label}</span>
								<b>{product.productTitle}</b>
								<PriceTag price={product.productPrice} salePrice={product.productSalePrice} />
								<span className={'photo'}>
									<AppImage src={product.productImages[0]} alt={''} sizes={'(max-width: 1199px) 45vw, 300px'} />
								</span>
							</Link>
							<Link href={all} className={'all'}>
								{t(allLabel)}
							</Link>
						</>
					)}
				</Box>
			))}
		</>
	);
};

export default SideTiles;
