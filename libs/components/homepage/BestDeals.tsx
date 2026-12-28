import React, { useMemo } from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next/pages';
import { Box, Button, Stack } from '@mui/material';
import { GET_PRODUCTS } from '../../../apollo/user/query';
import { Product } from '../../types/product/product';
import { Direction } from '../../enums/common.enum';
import { addToCart, getDiscountPercent } from '../../shop';
import AppImage from '../common/AppImage';
import CountdownTimer from '../common/CountdownTimer';
import PriceTag, { useMoney } from '../common/PriceTag';
import AnimatedTitle from '../common/AnimatedTitle';

/** flash deals with an end date set by their seller. Without a running deal the section is not shown **/
const BestDeals = () => {
	const { t } = useTranslation('common');
	const money = useMoney();

	/** APOLLO REQUESTS **/
	const { data } = useQuery(GET_PRODUCTS, {
		fetchPolicy: 'cache-and-network',
		variables: {
			input: {
				page: 1,
				limit: 40,
				sort: 'productRank',
				direction: Direction.DESC,
				search: { onSale: true, inStock: true },
			},
		},
	});
	const deals: Product[] = useMemo(
		() =>
			(data?.getProducts?.list ?? [])
				.filter((ele: Product) => ele.productDealEndsAt && new Date(ele.productDealEndsAt).getTime() > Date.now())
				.sort((a: Product, b: Product) => getDiscountPercent(b) - getDiscountPercent(a))
				.slice(0, 5),
		[data],
	);
	if (!deals.length) return null;
	const [first, ...rest] = deals;

	return (
		<Stack className={'best-deals'} component={'section'}>
			<Box className={'container'}>
				<Box className={'section-head'}>
					<AnimatedTitle text={t('Deals on the clock')} />
					<Link href={'/shop?onSale=true'}>{t('All deals')}</Link>
				</Box>
				<Box className={'deals-grid'}>
					<Box className={'deal-main'}>
						<Link href={`/shop/detail?id=${first._id}`} className={'photo'}>
							<AppImage
								src={first.productImages[0]}
								alt={first.productTitle}
								sizes={'(max-width: 1199px) 90vw, 520px'}
							/>
						</Link>
						<Box className={'text'}>
							<Box className={'ends'}>
								<span>{t('Ends in')}</span>
								<CountdownTimer endsAt={first.productDealEndsAt} />
							</Box>
							<Link href={`/shop/detail?id=${first._id}`} className={'name'}>
								{first.productTitle}
							</Link>
							<PriceTag price={first.productPrice} salePrice={first.productSalePrice} size="large" />
							<p className={'save'}>
								{t('You save {{amount}}', { amount: money(first.productPrice - (first.productSalePrice ?? 0)) })}
							</p>
							<Button
								variant="contained"
								onClick={(e) => addToCart(first, 1, undefined, e.currentTarget.closest('.deal-main'))}
							>
								{t('Add to cart')}
							</Button>
						</Box>
					</Box>
					<Box className={'deal-list'}>
						{rest.map((product) => (
							<Link key={product._id} href={`/shop/detail?id=${product._id}`} className={'deal-row'}>
								<span className={'photo'}>
									<AppImage src={product.productImages[0]} alt={''} sizes={'120px'} />
								</span>
								<span className={'text'}>
									<b>{product.productTitle}</b>
									<PriceTag price={product.productPrice} salePrice={product.productSalePrice} />
								</span>
								<span className={'discount'}>-{getDiscountPercent(product)}%</span>
							</Link>
						))}
					</Box>
				</Box>
			</Box>
		</Stack>
	);
};

export default BestDeals;
