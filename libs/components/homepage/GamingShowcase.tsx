import React from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next/pages';
import { Box, Button, Stack } from '@mui/material';
import { GET_PRODUCTS } from '../../../apollo/user/query';
import { Product } from '../../types/product/product';
import { Direction } from '../../enums/common.enum';
import AppImage from '../common/AppImage';
import PriceTag from '../common/PriceTag';
import AnimatedTitle from '../common/AnimatedTitle';

/** the dark middle of the page: a controller in pieces, and everything in the catalog that is made for playing **/
const GamingShowcase = () => {
	const { t } = useTranslation('common');

	/** APOLLO REQUESTS **/
	const { data } = useQuery(GET_PRODUCTS, {
		fetchPolicy: 'cache-and-network',
		variables: {
			input: {
				page: 1,
				limit: 5,
				sort: 'productRank',
				direction: Direction.DESC,
				search: { tagList: ['Game', 'Smart TV'] },
			},
		},
	});
	const products: Product[] = data?.getProducts?.list ?? [];

	return (
		<Stack className={'gaming-showcase'} component={'section'}>
			<Box className={'container'}>
				<Box className={'copy'}>
					<AnimatedTitle text={t('Every part of the game')} />
					<p>{t('Consoles, controllers, curved monitors and big screens, picked for people who play.')}</p>
					<Link href={'/shop?tag=Game'}>
						<Button variant="contained" component={'span'}>
							{t('Shop gaming')}
						</Button>
					</Link>
				</Box>
				<AppImage
					src={'/img/hero/controller-open.webp'}
					alt={t('A game controller taken apart') as string}
					width={1400}
					height={1400}
					sizes={'(max-width: 1199px) 100vw, 680px'}
					className={'art'}
				/>
				<Box className={'game-list'}>
					{products.map((product) => (
						<Link key={product._id} href={`/shop/detail?id=${product._id}`} className={'game-row'}>
							<span className={'photo'}>
								<AppImage src={product.productImages[0]} alt={''} sizes={'96px'} />
							</span>
							<b>{product.productTitle}</b>
							<PriceTag price={product.productPrice} salePrice={product.productSalePrice} />
						</Link>
					))}
				</Box>
			</Box>
		</Stack>
	);
};

export default GamingShowcase;
