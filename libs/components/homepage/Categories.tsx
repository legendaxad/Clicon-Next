import React from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next/pages';
import { Box, Stack } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { GET_CATEGORIES } from '../../../apollo/user/query';
import { Category } from '../../types/category/category';
import AppImage from '../common/AppImage';
import AnimatedTitle from '../common/AnimatedTitle';

/** every category with its photo and how many products it has now. Phones swipe through them **/
const Categories = () => {
	const { t } = useTranslation('common');

	/** APOLLO REQUESTS **/
	const { data } = useQuery(GET_CATEGORIES, { fetchPolicy: 'cache-first' });
	const categories: Category[] = (data?.getCategories ?? [])
		.filter((ele: Category) => ele.categoryProducts > 0)
		.slice(0, 11);

	return (
		<Stack className={'home-categories'} component={'section'}>
			<Box className={'container'}>
				<Box className={'section-head'}>
					<AnimatedTitle text={t('Find your thing')} />
				</Box>
				<Box className={'category-grid'}>
					{categories.map((category) => (
						<Link key={category._id} href={`/shop?category=${category._id}`} className={'category-item'}>
							<span className={'photo'}>
								<AppImage
									src={category.categoryImage}
									alt={''}
									sizes={'(max-width: 1199px) 40vw, 210px'}
								/>
							</span>
							<b>{t(category.categoryName)}</b>
							<span>{t('{{n}} products', { n: category.categoryProducts })}</span>
						</Link>
					))}
					<Link href={'/shop'} className={'category-item all'}>
						<span className={'photo'}>
							<ArrowForwardRoundedIcon />
						</span>
						<b>{t('Everything')}</b>
						<span>{t('Browse the whole store')}</span>
					</Link>
				</Box>
			</Box>
		</Stack>
	);
};

export default Categories;
