import React from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { Box, Button, Stack } from '@mui/material';
import DoneAllRoundedIcon from '@mui/icons-material/DoneAllRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { aboutFeatures, teamMembers } from '../../libs/content';
import Reveal from '../../libs/components/common/Reveal';
import ProductLists from '../../libs/components/homepage/ProductLists';
import NewsletterSection from '../../libs/components/homepage/NewsletterSection';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const initials = (name: string) =>
	name
		.split(' ')
		.map((word) => word[0])
		.join('')
		.slice(0, 2);

/** screen 23 About Us **/
const AboutUs: NextPage = () => {
	return (
		<Stack className={'home-page about-page'}>
			<Stack className={'about-intro'}>
				<Stack className={'container'}>
					<Box className={'intro-text'}>
						<span className={'badge'}>WHO WE ARE</span>
						<h1>Clicon - largest electronics retail shop in the world.</h1>
						<p>
							Clicon brings trusted sellers and smart shoppers together. Every store on Clicon is checked by our team
							before it can sell, prices are clear, and you can follow each order live from the moment you pay until it
							reaches your door.
						</p>
						<ul>
							{aboutFeatures.map((feature) => (
								<li key={feature}>
									<DoneAllRoundedIcon />
									{feature}
								</li>
							))}
						</ul>
					</Box>
					<img className={'intro-image'} src={'/img/about/store.jpg'} alt={'Clicon products'} />
				</Stack>
			</Stack>

			<Reveal>
				<Stack className={'about-team'}>
					<Stack className={'container column'}>
						<h2>Our core team member</h2>
						<Box className={'team-grid'}>
							{teamMembers.map((member) => (
								<Box key={member.name} className={'team-card'}>
									<span className={'avatar'} style={{ background: member.color }}>
										{initials(member.name)}
									</span>
									<div>
										<strong>{member.name}</strong>
										<span>{member.role}</span>
									</div>
								</Box>
							))}
						</Box>
					</Stack>
				</Stack>
			</Reveal>

			<Reveal>
				<Stack className={'about-banner'}>
					<Stack className={'container column'}>
						<h2>
							Your trusted and <br /> reliable retail shop
						</h2>
						<p>Thousands of products from approved sellers, safe payment and fast delivery to your door.</p>
						<Link href={'/shop'}>
							<Button variant="contained" endIcon={<ArrowForwardRoundedIcon />}>
								SHOP NOW
							</Button>
						</Link>
					</Stack>
				</Stack>
			</Reveal>

			<Reveal>
				<ProductLists />
			</Reveal>
			<Reveal>
				<NewsletterSection />
			</Reveal>
		</Stack>
	);
};

export default withLayoutBasic(AboutUs);
