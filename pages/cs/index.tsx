import React, { useState } from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Box, Button, Stack } from '@mui/material';
import AssignmentReturnOutlinedIcon from '@mui/icons-material/AssignmentReturnOutlined';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import LockResetOutlinedIcon from '@mui/icons-material/LockResetOutlined';
import CreditCardOutlinedIcon from '@mui/icons-material/CreditCardOutlined';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { assistantVar } from '../../apollo/store';
import { faqs, supportTopics } from '../../libs/content';
import { supportEmail, supportPhone } from '../../libs/config';
import { useTranslation } from 'next-i18next/pages';
import AnimatedTitle from '../../libs/components/common/AnimatedTitle';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const topicIcons: { [key: string]: React.ReactNode } = {
	track: <LocationOnOutlinedIcon />,
	returns: <AssignmentReturnOutlinedIcon />,
	shipping: <LocalShippingOutlinedIcon />,
	payment: <CreditCardOutlinedIcon />,
	account: <PersonOutlineRoundedIcon />,
	password: <LockResetOutlinedIcon />,
	wishlist: <FavoriteBorderRoundedIcon />,
	seller: <StorefrontOutlinedIcon />,
};

/** screen 24 Customer Support (help center) **/
const CustomerSupport: NextPage = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const [text, setText] = useState<string>('');

	/** HANDLERS **/
	const searchHandler = async (e: React.FormEvent) => {
		e.preventDefault();
		const value = text.trim();
		await router.push(value ? `/cs/faq?search=${encodeURIComponent(value)}` : '/cs/faq');
	};

	return (
		<Stack className={'cs-page'}>
			<Stack className={'cs-header'} component={'section'}>
				<Box className={'container'}>
					<AnimatedTitle tag={'h1'} text={t('How can we help?')} />
					<form className={'cs-search'} role={'search'} onSubmit={searchHandler}>
						<SearchRoundedIcon />
						<input
							type="search"
							value={text}
							aria-label={t('Enter your question or keyword') as string}
							placeholder={t('Enter your question or keyword') as string}
							onChange={(e) => setText(e.target.value)}
						/>
						<Button type="submit" variant="contained">
							{t('Search')}
						</Button>
					</form>
					<nav className={'topic-grid'} aria-label={t('Help topics') as string}>
						{supportTopics.map((topic) => (
							<Link key={topic.key} href={topic.href} className={'topic-button'}>
								{topicIcons[topic.key]}
								<span>{t(topic.label)}</span>
							</Link>
						))}
					</nav>
				</Box>
			</Stack>

			<Stack className={'cs-popular'} component={'section'}>
				<Box className={'container'}>
					<Box className={'section-head'}>
						<AnimatedTitle text={t('Asked most often')} />
						<Link href={'/cs/faq'}>{t('All questions')}</Link>
					</Box>
					<ul className={'popular-list'}>
						{faqs.slice(0, 9).map((faq) => (
							<li key={faq.question}>
								<Link href={`/cs/faq?search=${encodeURIComponent(faq.question)}`}>
									{t(faq.question)}
									<ArrowForwardRoundedIcon />
								</Link>
							</li>
						))}
					</ul>
				</Box>
			</Stack>

			<Stack className={'cs-contact'} component={'section'}>
				<Box className={'container'}>
					<AnimatedTitle text={t('Talk to a person')} />
					<Box className={'contact-ways'}>
						<div>
							<h3>{t('Write to us')}</h3>
							<p>{t('Our support team answers by email.')}</p>
							<a href={`mailto:${supportEmail}`}>{supportEmail}</a>
							<Link href={'/cs/faq#ask'}>
								<Button variant="contained">{t('Send a message')}</Button>
							</Link>
						</div>
						<div>
							<h3>{t('Call us')}</h3>
							<p>{t('Have your order number ready, it saves time.')}</p>
							<a href={`tel:${supportPhone.replace(/[^+\d]/g, '')}`}>{supportPhone}</a>
						</div>
						<div>
							<h3>{t('Ask Clicon')}</h3>
							<p>{t('Our shopping assistant helps you choose and compare products.')}</p>
							<Button variant="outlined" onClick={() => assistantVar({ open: true })}>
								{t('Open the assistant')}
							</Button>
						</div>
					</Box>
				</Box>
			</Stack>
		</Stack>
	);
};

export default withLayoutBasic(CustomerSupport);
