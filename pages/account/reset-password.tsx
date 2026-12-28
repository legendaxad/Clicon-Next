import React, { useEffect, useState } from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Button } from '@mui/material';
import { useMutation } from '@apollo/client';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import useResendTimer from '../../libs/hooks/useResendTimer';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import AuthLayout from '../../libs/components/account/AuthLayout';
import CodeField from '../../libs/components/account/CodeField';
import PasswordField from '../../libs/components/account/PasswordField';
import { FORGOT_PASSWORD, RESET_PASSWORD } from '../../apollo/user/mutation';
import { sweetMixinErrorAlert, sweetMixinSuccessAlert, sweetTopSmallSuccessAlert } from '../../libs/sweetAlert';
import { acceptJwtToken, getErrorMessage } from '../../libs/auth';
import { Messages } from '../../libs/config';
import { useTranslation } from 'next-i18next/pages';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const initialInput = { email: '', code: '', password: '', confirmPassword: '' };

const ResetPassword: NextPage = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const [input, setInput] = useState(initialInput);
	const [loading, setLoading] = useState<boolean>(false);
	const { seconds, restart } = useResendTimer();

	/** APOLLO REQUESTS **/
	const [forgotPassword] = useMutation(FORGOT_PASSWORD);
	const [resetPassword] = useMutation(RESET_PASSWORD);

	/** LIFECYCLES **/
	useEffect(() => {
		if (!router.isReady) return;
		if (router.query.email) setInput((prev) => ({ ...prev, email: `${router.query.email}` }));
		if (router.query.sent) restart();
	}, [router.isReady, router.query.email, router.query.sent, restart]);

	/** HANDLERS **/
	const handleInput = (name: string, value: string) => {
		setInput((prev) => ({ ...prev, [name]: value }));
	};

	const resendHandler = async () => {
		try {
			if (!input.email.trim()) throw new Error(Messages.error3);
			await forgotPassword({ variables: { input: { memberEmail: input.email.trim() } } });
			restart();
			await sweetTopSmallSuccessAlert('We sent a new code', 1500);
		} catch (err: any) {
			await sweetMixinErrorAlert(getErrorMessage(err));
		}
	};

	const resetHandler = async () => {
		if (loading) return;
		try {
			if (input.code.length !== 6) throw new Error(Messages.error8);
			if (input.password.length < 8 || input.password.length > 30) throw new Error(Messages.error9);
			if (input.password !== input.confirmPassword) throw new Error(Messages.error6);
			setLoading(true);

			const result = await resetPassword({
				variables: {
					input: {
						memberEmail: input.email.trim(),
						code: input.code,
						newPassword: input.password,
						confirmPassword: input.confirmPassword,
					},
				},
			});
			acceptJwtToken(result.data?.resetPassword?.accessToken);
			await sweetMixinSuccessAlert('Your password was changed. You are signed in.');
			await router.push('/');
		} catch (err: any) {
			await sweetMixinErrorAlert(getErrorMessage(err));
		} finally {
			setLoading(false);
		}
	};

	const disabled = !input.email || !input.code || !input.password || !input.confirmPassword || loading;

	return (
		<AuthLayout
			title={t('Reset Password')}
			text={
				router.query.sent
					? t(
							'If {{email}} has a Clicon account, we sent a 6 digit code to it. Enter the code and choose a new password.',
							{ email: input.email },
						)
					: t('Enter the code from your email and choose a new password.')
			}
			onSubmit={resetHandler}
		>
			{!router.query.sent && (
				<div className={'input-box'}>
					<label htmlFor={'reset-email'}>{t('Email')}</label>
					<input
						id={'reset-email'}
						type="email"
						autoComplete="email"
						value={input.email}
						onChange={(e) => handleInput('email', e.target.value)}
					/>
				</div>
			)}
			<CodeField
				value={input.code}
				onChange={(value) => handleInput('code', value)}
				resendSeconds={seconds}
				onResend={resendHandler}
			/>
			<PasswordField
				label={t('New Password')}
				placeholder={t('8+ characters')}
				autoComplete={'new-password'}
				value={input.password}
				onChange={(value) => handleInput('password', value)}
			/>
			<PasswordField
				label={t('Confirm Password')}
				autoComplete={'new-password'}
				value={input.confirmPassword}
				onChange={(value) => handleInput('confirmPassword', value)}
			/>
			<Button type="submit" variant="contained" className={'submit'} disabled={disabled}>
				{loading ? t('Saving...') : t('Reset Password')}
			</Button>
			<p className={'auth-links'}>
				<Link href={'/account/forgot-password'}>{t('Use another email')}</Link>
			</p>
		</AuthLayout>
	);
};

export default withLayoutBasic(ResetPassword);
