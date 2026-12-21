import React from 'react';
import { Box, Stack } from '@mui/material';
import NewsletterForm from '../common/NewsletterForm';

const brands = ['Google', 'amazon', 'PHILIPS', 'TOSHIBA', 'SAMSUNG'];

/** "Subscribe to our newsletter" band at the bottom of the home page (01) **/
const NewsletterSection = () => {
	return (
		<Stack className={'newsletter-section'}>
			<Stack className={'container'}>
				<h3>Subscribe to our newsletter</h3>
				<p>Get the best deals, new arrivals and tech news first. Subscribe now and get 5% off your first order.</p>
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
