import React from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next/pages';
import { Box, Stack } from '@mui/material';
import { GET_BRANDS } from '../../../apollo/user/query';
import { Brand } from '../../types/brand/brand';
import AnimatedTitle from '../common/AnimatedTitle';
import AppImage from '../common/AppImage';
import { productCount } from '../../utils';

/** the brands an admin marked as featured, or the biggest ones. Names in our own type: we don't own their logos **/
const BrandWall = () => {
	const { t } = useTranslation('common');

	/** APOLLO REQUESTS **/
	const { data } = useQuery(GET_BRANDS, { fetchPolicy: 'cache-first' });
	const brands: Brand[] = data?.getBrands ?? [];
	const featured = brands.filter((ele) => ele.brandFeatured && ele.brandProducts > 0);
	const list = (featured.length ? featured : brands).slice(0, 6);
	if (!list.length) return null;

	return (
		<Stack className={'brand-wall'} component={'section'}>
			<Box className={'container'}>
				<Box className={'section-head'}>
					<AnimatedTitle text={t('Brands we carry')} />
				</Box>
				<Box className={'brand-grid'}>
					{list.map((brand) => (
						<Link key={brand.brandName} href={`/shop?brand=${encodeURIComponent(brand.brandName)}`}>
							{brand.brandLogo ? (
								<AppImage src={brand.brandLogo} alt={brand.brandName} width={160} height={48} sizes={'160px'} />
							) : (
								<b>{brand.brandName}</b>
							)}
							<span>{productCount(t, brand.brandProducts)}</span>
						</Link>
					))}
				</Box>
			</Box>
		</Stack>
	);
};

export default BrandWall;
