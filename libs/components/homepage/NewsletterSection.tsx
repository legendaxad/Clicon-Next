import React from 'react';
import { Box, Stack } from '@mui/material';
import { useTranslation } from 'next-i18next/pages';
import NewsletterForm from '../common/NewsletterForm';
import AnimatedTitle from '../common/AnimatedTitle';

/** newsletter above the footer; the coupon in the answer comes from the server **/
const NewsletterSection = () => {
	const { t } = useTranslation('common');
	return (
		<Stack className={'newsletter-section'} component={'section'}>
			<Box className={'container'}>
				<Box>
					<AnimatedTitle text={t('First to know')} />
					<p>{t('New arrivals and price drops by email. Your first order gets 5% off.')}</p>
				</Box>
				<NewsletterForm />
			</Box>
		</Stack>
	);
};

export default NewsletterSection;
