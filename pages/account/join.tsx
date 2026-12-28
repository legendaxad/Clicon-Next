import React, { useEffect, useState } from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Box, Button, Checkbox, FormControlLabel } from '@mui/material';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { useTranslation } from 'next-i18next/pages';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import AuthLayout from '../../libs/components/account/AuthLayout';
import PasswordField from '../../libs/components/account/PasswordField';
import { getReferrer, logIn, signUp } from '../../libs/auth';
import { sweetBasicAlert } from '../../libs/sweetAlert';
import { MemberStatus, MemberType } from '../../libs/enums/member.enum';
import { userVar } from '../../apollo/store';
import { Messages } from '../../libs/config';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const initialInput = {
	fullName: '',
	email: '',
	password: '',
	confirmPassword: '',
	type: MemberType.USER as string,
	storeName: '',
	agree: false,
};

const Join: NextPage = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const [input, setInput] = useState(initialInput);
	const [problem, setProblem] = useState<string>('');
	const [loading, setLoading] = useState<boolean>(false);
	const loginView = router.query.tab !== 'signup';
	const referrer = getReferrer(router.query.referrer);
	const isSeller = input.type === MemberType.SELLER;

	/** LIFECYCLES **/
	useEffect(() => {
		// "Sell on Clicon" opens the form with the seller box ticked
		if (router.query.seller) setInput((prev) => ({ ...prev, type: MemberType.SELLER }));
	}, [router.query.seller]);

	/** HANDLERS **/
	const handleInput = (name: string, value: any) => {
		setProblem('');
		setInput((prev) => ({ ...prev, [name]: value }));
	};

	const viewChangeHandler = async (login: boolean) => {
		setProblem('');
		const query: { [key: string]: string } = {};
		if (!login) query.tab = 'signup';
		if (referrer) query.referrer = referrer;
		await router.replace({ pathname: '/account/join', query }, undefined, { shallow: true });
	};

	/** after login every role lands on its own home **/
	const redirectAfterAuth = async () => {
		const user = userVar();
		if (referrer) await router.push(referrer);
		else if (user.memberType === MemberType.ADMIN) await router.push('/_admin');
		else if (user.memberType === MemberType.SELLER) await router.push('/_seller');
		else await router.push('/');
	};

	const doLogin = async () => {
		await logIn(input.email.trim(), input.password);
		await redirectAfterAuth();
	};

	const doSignUp = async () => {
		if (!input.fullName.trim() || !input.email.trim() || (isSeller && !input.storeName.trim()))
			throw new Error(Messages.error3);
		if (input.password.length < 8 || input.password.length > 30) throw new Error(Messages.error9);
		if (input.password !== input.confirmPassword) throw new Error(Messages.error6);
		if (!input.agree) throw new Error(Messages.error7);

		await signUp(input.fullName.trim(), input.email.trim(), input.password, input.type, input.storeName.trim());
		if (userVar().memberStatus === MemberStatus.PENDING) {
			await sweetBasicAlert('Your seller account was created. You can sell once the Clicon team approves it.');
		}
		// signup sends the first code, so the member goes straight to the email check
		const query: { [key: string]: string } = { sent: '1' };
		if (referrer) query.referrer = referrer;
		await router.push({ pathname: '/account/verify-email', query });
	};

	const submitHandler = async () => {
		if (loading) return;
		try {
			setLoading(true);
			setProblem('');
			if (loginView) await doLogin();
			else await doSignUp();
		} catch (err: any) {
			setProblem(err.message);
		} finally {
			setLoading(false);
		}
	};

	return (
		<AuthLayout
			title={loginView ? t('Welcome back') : t('Create your account')}
			text={
				<>
					{loginView ? t('New to Clicon?') : t('Already have an account?')}{' '}
					<button type="button" onClick={() => viewChangeHandler(!loginView)}>
						{loginView ? t('Create an account') : t('Sign In')}
					</button>
				</>
			}
			onSubmit={submitHandler}
		>
			{!loginView && (
				<div className={'input-box'}>
					<label htmlFor={'join-name'}>{t('Full Name')}</label>
					<input
						id={'join-name'}
						type="text"
						autoComplete="name"
						value={input.fullName}
						onChange={(e) => handleInput('fullName', e.target.value)}
					/>
				</div>
			)}
			<div className={'input-box'}>
				<label htmlFor={'join-email'}>{t('Email')}</label>
				<input
					id={'join-email'}
					type="email"
					autoComplete="email"
					value={input.email}
					onChange={(e) => handleInput('email', e.target.value)}
				/>
			</div>
			<PasswordField
				label={t('Password')}
				labelExtra={loginView ? <Link href={'/account/forgot-password'}>{t('Forgot password')}</Link> : undefined}
				placeholder={loginView ? '' : t('8+ characters')}
				autoComplete={loginView ? 'current-password' : 'new-password'}
				value={input.password}
				onChange={(value) => handleInput('password', value)}
			/>
			{!loginView && (
				<>
					<PasswordField
						label={t('Confirm Password')}
						autoComplete={'new-password'}
						value={input.confirmPassword}
						onChange={(value) => handleInput('confirmPassword', value)}
					/>
					<Box className={'checks'}>
						<FormControlLabel
							control={
								<Checkbox
									size="small"
									checked={isSeller}
									onChange={(e) => handleInput('type', e.target.checked ? MemberType.SELLER : MemberType.USER)}
								/>
							}
							label={t('I want to sell on Clicon')}
						/>
						{isSeller && (
							<div className={'input-box'}>
								<label htmlFor={'join-store'}>{t('Store Name')}</label>
								<input
									id={'join-store'}
									type="text"
									value={input.storeName}
									onChange={(e) => handleInput('storeName', e.target.value)}
								/>
								<span className={'hint'}>
									{t('Seller accounts are reviewed by the Clicon team before you can sell.')}
								</span>
							</div>
						)}
						<FormControlLabel
							control={
								<Checkbox size="small" checked={input.agree} onChange={(e) => handleInput('agree', e.target.checked)} />
							}
							label={t('I agree that Clicon stores my details to handle my orders')}
						/>
					</Box>
				</>
			)}
			{problem && (
				<p className={'problem-text'} role={'alert'}>
					{t(problem)}
				</p>
			)}
			<Button
				type="submit"
				variant="contained"
				className={'submit'}
				disabled={loading || !input.email || !input.password}
			>
				{loading ? t('One moment') : loginView ? t('Sign In') : t('Create Account')}
			</Button>
		</AuthLayout>
	);
};

export default withLayoutBasic(Join);
