import React, { useState } from 'react';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import { Box, Button, Stack, TextField } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { userVar } from '../../apollo/store';
import { sweetMixinErrorAlert } from '../../libs/sweetAlert';
import { useTranslation } from 'next-i18next/pages';
import AnimatedTitle from '../../libs/components/common/AnimatedTitle';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

/** screen 17 Track Order **/
const TrackOrder: NextPage = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const [orderCode, setOrderCode] = useState<string>('');
	const [email, setEmail] = useState<string>('');

	const trackHandler = async () => {
		const code = orderCode.replace('#', '').trim();
		const mail = (email || user?.memberEmail || '').trim();
		if (!code || !mail) {
			await sweetMixinErrorAlert('Please enter your order ID and billing email');
			return;
		}
		await router.push(`/track-order/detail?code=${encodeURIComponent(code)}&email=${encodeURIComponent(mail)}`);
	};

	return (
		<Stack className={'track-page'}>
			<Stack className={'container'}>
				<Box className={'track-form'}>
					<AnimatedTitle text={t('Track Order')} />
					<p>
						{t(
							'To track your order please enter your order ID in the input field below and press the "Track Order" button. This was given to you on your receipt and in the confirmation email you should have received.',
						)}
					</p>
					<Box className={'fields'}>
						<Box className={'field'}>
							<label>{t('Order ID')}</label>
							<TextField
								fullWidth
								placeholder={t('ID...')}
								value={orderCode}
								onChange={(e) => setOrderCode(e.target.value)}
							/>
						</Box>
						<Box className={'field'}>
							<label>{t('Billing Email')}</label>
							<TextField
								fullWidth
								placeholder={user?.memberEmail || t('Email address')}
								value={email}
								onChange={(e) => setEmail(e.target.value)}
								onKeyDown={(e) => e.key === 'Enter' && trackHandler()}
							/>
						</Box>
					</Box>
					<p className={'hint'}>
						<InfoOutlinedIcon /> {t('Order ID that we sended to your in your email address.')}
					</p>
					<Button variant="contained" endIcon={<ArrowForwardRoundedIcon />} onClick={trackHandler}>
						{t('TRACK ORDER')}
					</Button>
				</Box>
			</Stack>
		</Stack>
	);
};

export default withLayoutBasic(TrackOrder);
