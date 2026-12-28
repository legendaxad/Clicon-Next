import React, { useEffect, useState } from 'react';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import { Box, Button, Stack, TextField } from '@mui/material';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { userVar } from '../../apollo/store';
import { useTranslation } from 'next-i18next/pages';
import AnimatedTitle from '../../libs/components/common/AnimatedTitle';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

/** find an order with its number and email, no account needed **/
const TrackOrder: NextPage = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const [orderCode, setOrderCode] = useState<string>('');
	const [email, setEmail] = useState<string>('');
	const [problem, setProblem] = useState<string>('');

	/** LIFECYCLES **/
	useEffect(() => {
		if (user?.memberEmail) setEmail((prev) => prev || user.memberEmail);
	}, [user?.memberEmail]);

	/** HANDLERS **/
	const trackHandler = async (e: React.FormEvent) => {
		e.preventDefault();
		const code = orderCode.replace('#', '').trim();
		if (!code || !email.trim()) {
			setProblem('Please enter the order number and the email of the order');
			return;
		}
		await router.push(`/track-order/detail?code=${encodeURIComponent(code)}&email=${encodeURIComponent(email.trim())}`);
	};

	return (
		<Stack className={'track-page'}>
			<Box className={'container'}>
				<form className={'track-form'} onSubmit={trackHandler} noValidate>
					<AnimatedTitle tag={'h1'} text={t('Where is my order?')} />
					<p>{t('Enter the number of your order and the email you used for it. You do not need an account.')}</p>
					<Box className={'fields'}>
						<Box className={'field'}>
							<label htmlFor={'track-code'}>{t('Order number')}</label>
							<TextField
								id={'track-code'}
								fullWidth
								size="small"
								placeholder={'#96459761'}
								value={orderCode}
								onChange={(e) => setOrderCode(e.target.value)}
							/>
						</Box>
						<Box className={'field'}>
							<label htmlFor={'track-email'}>{t('Email')}</label>
							<TextField
								id={'track-email'}
								fullWidth
								size="small"
								type="email"
								inputProps={{ autoComplete: 'email' }}
								value={email}
								onChange={(e) => setEmail(e.target.value)}
							/>
						</Box>
					</Box>
					{problem && <p className={'problem-text'}>{t(problem)}</p>}
					<Button type="submit" variant="contained" className={'big-btn'}>
						{t('Track Order')}
					</Button>
				</form>
			</Box>
		</Stack>
	);
};

export default withLayoutBasic(TrackOrder);
