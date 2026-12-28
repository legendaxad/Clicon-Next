import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next/pages';
import { Box, Button, Checkbox, Stack } from '@mui/material';
import { GET_BOUGHT_TOGETHER } from '../../../apollo/user/query';
import { Product } from '../../types/product/product';
import { addToCart, getDefaultOptions, getVariantState } from '../../shop';
import AppImage from '../common/AppImage';
import AnimatedTitle from '../common/AnimatedTitle';
import PriceTag, { useMoney } from '../common/PriceTag';

const COUNT = 2;

/** other products from the same delivered carts. No such orders yet: no section **/
const BoughtTogether = ({ product }: { product: Product }) => {
	const { t } = useTranslation('common');
	const money = useMoney();
	const [left, setLeft] = useState<string[]>([]);

	/** APOLLO REQUESTS **/
	const { data } = useQuery(GET_BOUGHT_TOGETHER, { variables: { input: product._id } });
	const others: Product[] = (data?.getBoughtTogether ?? [])
		.filter((ele: Product) => ele.productStock > 0)
		.slice(0, COUNT);

	/** LIFECYCLES **/
	useEffect(() => {
		setLeft([]);
	}, [product._id]);

	if (!others.length || product.productStock < 1) return null;
	const list = [product, ...others];
	const chosen = list.filter((ele) => !left.includes(ele._id));
	const total = chosen.reduce((sum, ele) => {
		const variant = getVariantState(ele, getDefaultOptions(ele));
		return sum + (variant.salePrice ?? variant.price);
	}, 0);

	/** HANDLERS **/
	const pickHandler = (id: string) => {
		setLeft(left.includes(id) ? left.filter((ele) => ele !== id) : [...left, id]);
	};

	const addHandler = async () => {
		for (const ele of chosen) await addToCart(ele);
	};

	return (
		<Stack className={'bought-together'} component={'section'}>
			<Box className={'section-head'}>
				<AnimatedTitle text={t('Often bought together')} />
			</Box>
			<Box className={'bundle'}>
				{list.map((ele) => (
					<Box key={ele._id} className={`bundle-item ${left.includes(ele._id) ? 'left-out' : ''}`}>
						<Checkbox
							checked={!left.includes(ele._id)}
							onChange={() => pickHandler(ele._id)}
							inputProps={{ 'aria-label': ele.productTitle }}
						/>
						<Link href={`/shop/detail?id=${ele._id}`} className={'photo'} aria-label={ele.productTitle}>
							<AppImage src={ele.productImages[0]} alt={''} sizes={'240px'} />
						</Link>
						<Link href={`/shop/detail?id=${ele._id}`} className={'name'}>
							{ele._id === product._id ? t('This product') : ele.productTitle}
						</Link>
						<PriceTag price={ele.productPrice} salePrice={ele.productSalePrice} />
					</Box>
				))}
				<Box className={'bundle-total'}>
					<span>{t('Total for {{n}}', { n: chosen.length })}</span>
					<strong>{money(total)}</strong>
					<Button variant="contained" disabled={!chosen.length} onClick={addHandler}>
						{t('Add all to cart')}
					</Button>
				</Box>
			</Box>
		</Stack>
	);
};

export default BoughtTogether;
