import React, { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next/pages';
import { Box, Button, Stack } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { GET_PRODUCTS } from '../../../apollo/user/query';
import { Product } from '../../types/product/product';
import { can3d, whenIdle, whenTouched } from '../../motion';
import { heroProducts } from '../../content';
import AppImage from '../common/AppImage';
import PriceTag from '../common/PriceTag';

// three.js is big, so it stays out of the page's own code and only loads when the scene is shown
const HeroCanvas = dynamic(() => import('./HeroCanvas'), { ssr: false });

const skuList = heroProducts.map((ele) => ele.sku);

/** first screen: one line, two ways on, and a product you can take apart. The names and prices are catalog products **/
const Hero = () => {
	const { t } = useTranslation('common');
	const [active, setActive] = useState<number>(0);
	const [open, setOpen] = useState<boolean>(false);
	const [sceneOn, setSceneOn] = useState<boolean>(false);
	const [sceneReady, setSceneReady] = useState<boolean>(false);
	const [canOpen, setCanOpen] = useState<boolean>(false);

	/** APOLLO REQUESTS **/
	const { data } = useQuery(GET_PRODUCTS, {
		variables: { input: { page: 1, limit: skuList.length, search: { skuList } } },
	});
	const list: Product[] = data?.getProducts?.list ?? [];
	const product = list.find((ele) => ele.productSku === heroProducts[active].sku);

	/** LIFECYCLES **/
	useEffect(() => {
		// the picture shows first, the 3D product takes its place once the page has finished its own work
		if (!can3d()) return;
		setCanOpen(true);
		const isTouch = window.matchMedia('(pointer: coarse)').matches;
		return (isTouch ? whenTouched : whenIdle)(() => setSceneOn(true));
	}, []);

	/** HANDLERS **/
	// false: no 3D on this device, so the button that needs it goes too
	const readyHandler = useCallback((ready: boolean) => {
		setSceneReady(ready);
		setCanOpen(ready);
	}, []);

	const openHandler = () => {
		setSceneOn(true);
		setOpen(!open);
	};

	const pickHandler = (index: number) => {
		setOpen(false);
		setActive(index);
	};

	return (
		<Stack className={`hero ${sceneReady ? 'has-scene' : ''}`} component={'section'}>
			<Box className={'hero-light'} aria-hidden />
			<Box className={'hero-stage'}>
				{heroProducts.map((ele, index) => (
					<AppImage
						key={ele.sku}
						src={ele.image}
						alt={''}
						width={1200}
						height={1200}
						sizes={'(max-width: 1199px) 100vw, 60vw'}
						priority={index === 0}
						className={`hero-photo ${index === active ? 'active' : ''}`}
					/>
				))}
				{sceneOn && <HeroCanvas model={heroProducts[active].model} open={open} onReady={readyHandler} />}
			</Box>

			<Box className={'container hero-body'}>
				<Box className={'hero-copy'}>
					<h1>
						{(t('Technology|that moves|you forward.') as string).split('|').map((line) => (
							<span key={line} className={'line'}>
								<span>{line} </span>
							</span>
						))}
					</h1>
					<p>{t('Discover the next generation of electronics, innovation and everyday technology.')}</p>
					<Box className={'hero-actions'}>
						<Link href={'/shop'}>
							<Button variant="contained" component={'span'}>
								{t('Shop all products')}
							</Button>
						</Link>
						<a href={'#discover'} className={'quiet'}>
							{t('See what is new')}
						</a>
					</Box>
				</Box>

				<Box className={'hero-show'}>
					<Box className={'hero-tabs'} role={'group'} aria-label={t('Products in this picture') as string}>
						{heroProducts.map((ele, index) => (
							<button
								key={ele.sku}
								type="button"
								aria-pressed={index === active}
								className={index === active ? 'active' : ''}
								onClick={() => pickHandler(index)}
							>
								{t(ele.label)}
							</button>
						))}
					</Box>
					<Box className={'hero-product'}>
						{product && (
							<>
								<Link href={`/shop/detail?id=${product._id}`} className={'name'}>
									{product.productTitle} <ArrowForwardRoundedIcon />
								</Link>
								<PriceTag price={product.productPrice} salePrice={product.productSalePrice} />
							</>
						)}
						{canOpen && (
							<button type="button" className={'apart-btn'} aria-pressed={open} onClick={openHandler}>
								{open ? t('Put it together') : t('Take it apart')}
							</button>
						)}
					</Box>
				</Box>
			</Box>
		</Stack>
	);
};

export default Hero;
