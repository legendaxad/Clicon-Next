import React, { useState } from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Button } from '@mui/material';
import { useMutation } from '@apollo/client';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import AuthLayout from '../../libs/components/account/AuthLayout';
import { FORGOT_PASSWORD } from '../../apollo/user/mutation';
import { sweetMixinErrorAlert } from '../../libs/sweetAlert';
import { getErrorMessage } from '../../libs/auth';
import { useTranslation } from 'next-i18next/pages';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const ForgotPassword: NextPage = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const [email, setEmail] = useState<string>('');
	const [loading, setLoading] = useState<boolean>(false);

	/** APOLLO REQUESTS **/
	const [forgotPassword] = useMutation(FORGOT_PASSWORD);

	/** HANDLERS **/
	const sendCodeHandler = async () => {
		if (!email.trim() || loading) return;
		try {
			setLoading(true);
			await forgotPassword({ variables: { input: { memberEmail: email.trim() } } });
			await router.push({ pathname: '/account/reset-password', query: { email: email.trim(), sent: 1 } });
		} catch (err: any) {
			await sweetMixinErrorAlert(getErrorMessage(err));
		} finally {
			setLoading(false);
		}
	};

	return (
		<AuthLayout
			title={t('Forgot password')}
			text={t('Enter the email of your account. We send you a code to choose a new password.')}
			onSubmit={sendCodeHandler}
		>
			<div className={'input-box'}>
				<label htmlFor={'forgot-email'}>{t('Email')}</label>
				<input
					id={'forgot-email'}
					type="email"
					autoComplete="email"
					value={email}
					onChange={(e) => setEmail(e.target.value)}
				/>
			</div>
			<Button type="submit" variant="contained" className={'submit'} disabled={!email.trim() || loading}>
				{loading ? t('Sending...') : t('Send Code')}
			</Button>
			<p className={'auth-links'}>
				<Link href={'/account/join'}>{t('Back to sign in')}</Link>
				<Link href={'/cs'}>{t('Customer Support')}</Link>
			</p>
		</AuthLayout>
	);
};

export default withLayoutBasic(ForgotPassword);
