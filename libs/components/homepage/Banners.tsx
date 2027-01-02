import React from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next/pages';
import { Stack } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { GET_PRODUCTS } from '../../../apollo/user/query';
import { Product } from '../../types/product/product';
import AppImage from '../common/AppImage';
import AnimatedTitle from '../common/AnimatedTitle';

const AUDIO_SKU = 'AB-SPK-RETRO';

/** two doors into the shop: games and sound. The whole tile is the link **/
const Banners = () => {
	const { t } = useTranslation('common');

	/** APOLLO REQUESTS **/
	const { data } = useQuery(GET_PRODUCTS, {
		variables: { input: { page: 1, limit: 1, search: { skuList: [AUDIO_SKU] } } },
	});
	const speaker: Product | undefined = data?.getProducts?.list?.[0];

	return (
		<Stack className={'home-banners'} component={'section'}>
			<div className={'container'}>
				<Link href={'/shop?tag=Game'} className={'banner game'}>
					<AppImage
						src={'/img/hero/controller-open.webp'}
						alt={''}
						width={1400}
						height={1400}
						sizes={'(max-width: 1199px) 100vw, 680px'}
					/>
					<AnimatedTitle text={t('Every part of the game')} />
					<span className={'go'}>
						{t('Shop gaming')} <ArrowForwardRoundedIcon />
					</span>
				</Link>
				<Link href={'/shop?tag=Speaker'} className={'banner sound'}>
					{speaker && <AppImage src={speaker.productImages[0]} alt={''} sizes={'(max-width: 1199px) 90vw, 480px'} />}
					<AnimatedTitle text={t('Turn the room up')} />
					<span className={'go'}>
						{t('Shop speakers')} <ArrowForwardRoundedIcon />
					</span>
				</Link>
			</div>
		</Stack>
	);
};

export default Banners;
