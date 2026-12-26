import React from 'react';
import { useRouter } from 'next/router';
import { useQuery } from '@apollo/client';
import { Stack } from '@mui/material';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { GET_CATEGORIES } from '../../../apollo/user/query';
import { Category } from '../../types/category/category';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { useTranslation } from 'next-i18next/pages';
import AppImage from '../common/AppImage';
import AnimatedTitle from '../common/AnimatedTitle';

/** "Shop with Categorys" slider on screen 01 **/
const CategorySlider = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const device = useDeviceDetect();

	/** APOLLO REQUESTS **/
	const { data } = useQuery(GET_CATEGORIES, { fetchPolicy: 'cache-first' });
	const categories: Category[] = data?.getCategories ?? [];

	if (!categories.length) return null;
	return (
		<Stack className={'category-slider'}>
			<Stack className={'container'}>
				<AnimatedTitle className={'center-title'} text={t('Shop with Categorys')} />
				<div className={'slider-box'}>
					<button className={'slider-arrow prev cat-prev'}>
						<ArrowBackRoundedIcon />
					</button>
					<Swiper
						key={device}
						modules={[Navigation]}
						slidesPerView={device === 'mobile' ? 3 : 6}
						spaceBetween={device === 'mobile' ? 10 : 18}
						navigation={{ prevEl: '.cat-prev', nextEl: '.cat-next' }}
						loop={categories.length > 6}
					>
						{categories.map((category) => (
							<SwiperSlide key={category._id}>
								<div className={'category-item'} onClick={() => router.push(`/shop?category=${category._id}`)}>
									<AppImage src={category.categoryImage} alt={category.categoryName} sizes={'160px'} />
									<span>{t(category.categoryName)}</span>
								</div>
							</SwiperSlide>
						))}
					</Swiper>
					<button className={'slider-arrow next cat-next'}>
						<ArrowForwardRoundedIcon />
					</button>
				</div>
			</Stack>
		</Stack>
	);
};

export default CategorySlider;
