import React, { useCallback, useEffect, useState } from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Box, Button, Checkbox, Divider, FormControlLabel, IconButton, Stack } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import GoogleIcon from '@mui/icons-material/Google';
import AppleIcon from '@mui/icons-material/Apple';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import useDeviceDetect from '../../libs/hooks/useDeviceDetect';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { logIn, signUp } from '../../libs/auth';
import { sweetBasicAlert, sweetMixinErrorAlert } from '../../libs/sweetAlert';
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
	const router = useRouter();
	const device = useDeviceDetect();
	const [input, setInput] = useState(initialInput);
	const [loginView, setLoginView] = useState<boolean>(true);
	const [showPassword, setShowPassword] = useState<boolean>(false);
	const [showConfirm, setShowConfirm] = useState<boolean>(false);

	/** LIFECYCLES **/
	useEffect(() => {
		setLoginView(router.query.tab !== 'signup');
	}, [router.query.tab]);

	/** HANDLERS **/
	const viewChangeHandler = async (state: boolean) => {
		setLoginView(state);
		setInput(initialInput);
		await router.replace({ pathname: '/account/join', query: state ? {} : { tab: 'signup' } }, undefined, {
			shallow: true,
		});
	};

	const handleInput = useCallback((name: string, value: any) => {
		setInput((prev) => {
			return { ...prev, [name]: value };
		});
	}, []);

	/** after login every role lands on its own home **/
	const redirectAfterAuth = async () => {
		const user = userVar();
		if (router.query.referrer) await router.push(`${router.query.referrer}`);
		else if (user.memberType === MemberType.ADMIN) await router.push('/_admin');
		else if (user.memberType === MemberType.SELLER) await router.push('/_seller');
		else await router.push('/');
	};

	const doLogin = useCallback(async () => {
		try {
			await logIn(input.email, input.password);
			await redirectAfterAuth();
		} catch (err: any) {
			await sweetMixinErrorAlert(err.message);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [input]);

	const doSignUp = useCallback(async () => {
		try {
			if (input.password !== input.confirmPassword) throw new Error(Messages.error6);
			if (!input.agree) throw new Error(Messages.error7);

			await signUp(input.fullName, input.email, input.password, input.type, input.storeName);
			if (userVar().memberStatus === MemberStatus.PENDING) {
				await sweetBasicAlert('Your seller account was created. You can sell once the Clicon team approves it.');
			}
			// signup sends the first code, so the member goes straight to screen 20
			const query: { [key: string]: string } = { sent: '1' };
			if (router.query.referrer) query.referrer = `${router.query.referrer}`;
			await router.push({ pathname: '/account/verify-email', query: query });
		} catch (err: any) {
			await sweetMixinErrorAlert(err.message);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [input]);

	const socialLoginHandler = async () => {
		await sweetBasicAlert('Google and Apple sign in are coming soon. Please use your email for now.');
	};

	const enterHandler = (event: React.KeyboardEvent) => {
		if (event.key !== 'Enter') return;
		if (loginView) doLogin();
		else doSignUp();
	};

	const isSeller = input.type === MemberType.SELLER;
	const loginDisabled = input.email === '' || input.password === '';
	const signupDisabled =
		input.fullName === '' ||
		input.email === '' ||
		input.password === '' ||
		input.confirmPassword === '' ||
		(isSeller && input.storeName === '');

	return (
		<Stack className={`join-page ${device === 'mobile' ? 'mobile' : ''}`}>
			<Stack className={'container'}>
				<Stack className={'auth-card'}>
					<Box className={'auth-tabs'}>
						<button className={loginView ? 'active' : ''} onClick={() => viewChangeHandler(true)}>
							Sign In
						</button>
						<button className={!loginView ? 'active' : ''} onClick={() => viewChangeHandler(false)}>
							Sign Up
						</button>
					</Box>

					<Box className={'auth-body'}>
						{!loginView && (
							<div className={'input-box'}>
								<label>Name</label>
								<input
									type="text"
									value={input.fullName}
									onChange={(e) => handleInput('fullName', e.target.value)}
									onKeyDown={enterHandler}
								/>
							</div>
						)}

						<div className={'input-box'}>
							<label>Email Address</label>
							<input
								type="email"
								value={input.email}
								onChange={(e) => handleInput('email', e.target.value)}
								onKeyDown={enterHandler}
							/>
						</div>

						<div className={'input-box'}>
							<div className={'label-row'}>
								<label>Password</label>
								{loginView && <Link href={'/account/forgot-password'}>Forget Password</Link>}
							</div>
							<div className={'password'}>
								<input
									type={showPassword ? 'text' : 'password'}
									value={input.password}
									placeholder={loginView ? '' : '8+ characters'}
									onChange={(e) => handleInput('password', e.target.value)}
									onKeyDown={enterHandler}
								/>
								<IconButton size="small" onClick={() => setShowPassword(!showPassword)}>
									{showPassword ? <VisibilityOffOutlinedIcon /> : <VisibilityOutlinedIcon />}
								</IconButton>
							</div>
						</div>

						{!loginView && (
							<>
								<div className={'input-box'}>
									<label>Confirm Password</label>
									<div className={'password'}>
										<input
											type={showConfirm ? 'text' : 'password'}
											value={input.confirmPassword}
											onChange={(e) => handleInput('confirmPassword', e.target.value)}
											onKeyDown={enterHandler}
										/>
										<IconButton size="small" onClick={() => setShowConfirm(!showConfirm)}>
											{showConfirm ? <VisibilityOffOutlinedIcon /> : <VisibilityOutlinedIcon />}
										</IconButton>
									</div>
								</div>

								<FormControlLabel
									className={'check'}
									control={
										<Checkbox
											size="small"
											checked={isSeller}
											onChange={(e) => handleInput('type', e.target.checked ? MemberType.SELLER : MemberType.USER)}
										/>
									}
									label="I want to sell on Clicon"
								/>

								{isSeller && (
									<div className={'input-box'}>
										<label>Store Name</label>
										<input
											type="text"
											value={input.storeName}
											onChange={(e) => handleInput('storeName', e.target.value)}
											onKeyDown={enterHandler}
										/>
										<span className={'hint'}>Seller accounts are reviewed by the Clicon team before you can sell.</span>
									</div>
								)}

								<FormControlLabel
									className={'check'}
									control={
										<Checkbox
											size="small"
											checked={input.agree}
											onChange={(e) => handleInput('agree', e.target.checked)}
										/>
									}
									label={
										<span>
											Are you agree to Clicon <a>Terms of Condition</a> and <a>Privacy Policy</a>.
										</span>
									}
								/>
							</>
						)}

						<Button
							variant="contained"
							className={'submit'}
							disabled={loginView ? loginDisabled : signupDisabled}
							endIcon={<ArrowForwardRoundedIcon />}
							onClick={loginView ? doLogin : doSignUp}
						>
							{loginView ? 'Sign In' : 'Sign Up'}
						</Button>

						<Divider className={'or'}>or</Divider>

						<button className={'social'} onClick={socialLoginHandler}>
							<GoogleIcon className={'google'} />
							<span>{loginView ? 'Login with Google' : 'Sign up with Google'}</span>
						</button>
						<button className={'social'} onClick={socialLoginHandler}>
							<AppleIcon />
							<span>{loginView ? 'Login with Apple' : 'Sign up with Apple'}</span>
						</button>
					</Box>
				</Stack>
			</Stack>
		</Stack>
	);
};

export default withLayoutBasic(Join);
