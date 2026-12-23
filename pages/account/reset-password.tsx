import React, { useEffect, useState } from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Box, Button, Stack } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { useMutation } from '@apollo/client';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import useDeviceDetect from '../../libs/hooks/useDeviceDetect';
import useResendTimer from '../../libs/hooks/useResendTimer';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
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

/** screen 18 (the 6 digit code is added, so the reset works without a link) **/
const ResetPassword: NextPage = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const device = useDeviceDetect();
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
		<Stack className={`join-page ${device === 'mobile' ? 'mobile' : ''}`}>
			<Stack className={'container'}>
				<Stack className={'auth-card single'}>
					<Box className={'auth-body'}>
						<Box className={'auth-head'}>
							<h3>{t('Reset Password')}</h3>
							<p>
								{router.query.sent
									? t(
											'If {{email}} has a Clicon account, we sent a 6 digit code to it. Enter the code and choose a new password.',
											{
												email: input.email,
											},
										)
									: t('Enter the code from your email and choose a new password.')}
							</p>
						</Box>

						{!router.query.sent && (
							<div className={'input-box'}>
								<label>{t('Email Address')}</label>
								<input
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
							onEnter={resetHandler}
							resendSeconds={seconds}
							onResend={resendHandler}
						/>
						<PasswordField
							label={t('Password')}
							placeholder={t('8+ characters')}
							autoComplete={'new-password'}
							value={input.password}
							onChange={(value) => handleInput('password', value)}
							onEnter={resetHandler}
						/>
						<PasswordField
							label={t('Confirm Password')}
							autoComplete={'new-password'}
							value={input.confirmPassword}
							onChange={(value) => handleInput('confirmPassword', value)}
							onEnter={resetHandler}
						/>

						<Button
							variant="contained"
							className={'submit'}
							disabled={disabled}
							endIcon={<ArrowForwardRoundedIcon />}
							onClick={resetHandler}
						>
							{loading ? t('Saving...') : t('Reset Password')}
						</Button>

						<Box className={'auth-links'}>
							<p>
								{t('Wrong email?')} <Link href={'/account/forgot-password'}>{t('Start again')}</Link>
							</p>
						</Box>
					</Box>
				</Stack>
			</Stack>
		</Stack>
	);
};

export default withLayoutBasic(ResetPassword);
