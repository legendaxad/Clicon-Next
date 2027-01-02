import React from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next/pages';
import { Box, Stack } from '@mui/material';
import { GET_CATEGORIES } from '../../../apollo/user/query';
import { Category } from '../../types/category/category';
import AppImage from '../common/AppImage';
import AnimatedTitle from '../common/AnimatedTitle';

// the rest is one click away in the menu and the shop
const mainCategories = [
	'smartphone',
	'computer-laptop',
	'headphone',
	'gaming-console',
	'camera-photo',
	'tv-home-appliances',
];

/** six ways into the shop, a photo and a name each **/
const Categories = () => {
	const { t } = useTranslation('common');

	/** APOLLO REQUESTS **/
	const { data } = useQuery(GET_CATEGORIES, { fetchPolicy: 'cache-first' });
	const categories: Category[] = mainCategories
		.map((slug) => (data?.getCategories ?? []).find((ele: Category) => ele.categorySlug === slug))
		.filter((ele: Category | undefined): ele is Category => !!ele?.categoryProducts);

	return (
		<Stack className={'home-categories'} component={'section'}>
			<Box className={'container'}>
				<Box className={'section-head'}>
					<AnimatedTitle text={t('Find your thing')} />
					<Link href={'/shop'}>{t('See all')}</Link>
				</Box>
				<Box className={'category-grid'}>
					{categories.map((category) => (
						<Link key={category._id} href={`/shop?category=${category._id}`} className={'category-item'}>
							<span className={'photo'}>
								<AppImage src={category.categoryImage} alt={''} sizes={'(max-width: 1199px) 40vw, 210px'} />
							</span>
							<b>{t(category.categoryName)}</b>
						</Link>
					))}
				</Box>
			</Box>
		</Stack>
	);
};

export default Categories;
