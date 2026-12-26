import React, { useState } from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Box, Button, Stack } from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import LockResetOutlinedIcon from '@mui/icons-material/LockResetOutlined';
import CreditCardOutlinedIcon from '@mui/icons-material/CreditCardOutlined';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import PhoneInTalkOutlinedIcon from '@mui/icons-material/PhoneInTalkOutlined';
import ChatOutlinedIcon from '@mui/icons-material/ChatOutlined';
import HeadsetMicOutlinedIcon from '@mui/icons-material/HeadsetMicOutlined';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { faqs, supportTopics } from '../../libs/content';
import { supportEmail, supportPhone } from '../../libs/config';
import Reveal from '../../libs/components/common/Reveal';
import { useTranslation } from 'next-i18next/pages';
import AnimatedTitle from '../../libs/components/common/AnimatedTitle';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const topicIcons: { [key: string]: React.ReactNode } = {
	track: <LocalShippingOutlinedIcon />,
	password: <LockResetOutlinedIcon />,
	payment: <CreditCardOutlinedIcon />,
	account: <PersonOutlineRoundedIcon />,
	wishlist: <FavoriteBorderRoundedIcon />,
	shipping: <ReceiptLongOutlinedIcon />,
	cart: <ShoppingCartOutlinedIcon />,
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
			<Stack className={'cs-header'}>
				<Stack className={'container'}>
					<Box className={'cs-search'}>
						<span className={'badge'}>{t('HELP CENTER')}</span>
						<AnimatedTitle tag={'h1'} text={t('How we can help you!')} />
						<form onSubmit={searchHandler}>
							<SearchRoundedIcon />
							<input
								value={text}
								placeholder={t('Enter your question or keyword')}
								onChange={(e) => setText(e.target.value)}
							/>
							<Button type="submit" variant="contained">
								{t('SEARCH')}
							</Button>
						</form>
					</Box>
					<Box className={'cs-art'}>
						<span className={'bubble one'}>?</span>
						<span className={'bubble two'}>
							<ChatOutlinedIcon />
						</span>
						<Box className={'art-circle'}>
							<HeadsetMicOutlinedIcon />
						</Box>
					</Box>
				</Stack>
			</Stack>

			<Stack className={'container column'}>
				<Reveal className={'cs-section'}>
					<AnimatedTitle text={t('What can we assist you with today?')} />
					<Box className={'topic-grid'}>
						{supportTopics.map((topic) => (
							<Link key={topic.key} href={topic.href} className={'topic-button'}>
								{topicIcons[topic.key]}
								<span>{t(topic.label)}</span>
							</Link>
						))}
					</Box>
				</Reveal>

				<Reveal className={'cs-section popular'}>
					<AnimatedTitle tag={'h3'} text={t('Popular Topics')} />
					<ul className={'popular-list'}>
						{faqs.slice(0, 9).map((faq) => (
							<li key={faq.question}>
								<Link href={`/cs/faq?search=${encodeURIComponent(faq.question)}`}>{t(faq.question)}</Link>
							</li>
						))}
					</ul>
				</Reveal>
			</Stack>

			<Stack className={'cs-contact'}>
				<Stack className={'container column'}>
					<span className={'badge blue'}>{t('CONTACT US')}</span>
					<AnimatedTitle text={t('Don’t find your answer. Contact with us')} />
					<Box className={'contact-cards'}>
						<Reveal className={'contact-card'}>
							<span className={'icon blue'}>
								<PhoneInTalkOutlinedIcon />
							</span>
							<div>
								<h4>{t('Call us now')}</h4>
								<p>{t('We are available online from 9:00 AM to 5:00 PM (GMT-5). Talk with us now.')}</p>
								<strong>{supportPhone}</strong>
								<Button
									component="a"
									href={`tel:${supportPhone.replace(/[^+\d]/g, '')}`}
									variant="contained"
									className={'blue'}
									endIcon={<ArrowForwardRoundedIcon />}
								>
									{t('CALL NOW')}
								</Button>
							</div>
						</Reveal>
						<Reveal className={'contact-card'} delay={100}>
							<span className={'icon green'}>
								<ChatOutlinedIcon />
							</span>
							<div>
								<h4>{t('Chat with us')}</h4>
								<p>{t('Send us a message and our support team will answer within one business day.')}</p>
								<strong>{supportEmail}</strong>
								<Link href={'/cs/faq#ask'}>
									<Button variant="contained" className={'green'} endIcon={<ArrowForwardRoundedIcon />}>
										{t('CONTACT US')}
									</Button>
								</Link>
							</div>
						</Reveal>
					</Box>
				</Stack>
			</Stack>
		</Stack>
	);
};

export default withLayoutBasic(CustomerSupport);
