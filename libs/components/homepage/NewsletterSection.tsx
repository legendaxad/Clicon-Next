import React from 'react';
import { Box, Stack } from '@mui/material';
import NewsletterForm from '../common/NewsletterForm';
import { useTranslation } from 'next-i18next/pages';
import AnimatedTitle from '../common/AnimatedTitle';

const brands = ['Google', 'amazon', 'PHILIPS', 'TOSHIBA', 'SAMSUNG'];

/** "Subscribe to our newsletter" band at the bottom of the home page (01) **/
const NewsletterSection = () => {
	const { t } = useTranslation('common');
	return (
		<Stack className={'newsletter-section'}>
			<Stack className={'container'}>
				<AnimatedTitle tag={'h3'} text={t('Subscribe to our newsletter')} />
				<p>
					{t('Get the best deals, new arrivals and tech news first. Subscribe now and get 5% off your first order.')}
				</p>
				<NewsletterForm />
				<Box className={'brands'}>
					{brands.map((brand) => (
						<span key={brand} className={`brand ${brand.toLowerCase()}`}>
							{brand}
						</span>
					))}
				</Box>
			</Stack>
		</Stack>
	);
};

export default NewsletterSection;
