import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Box, Button, Divider, Popover } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import PasswordField from './PasswordField';
import { logIn } from '../../auth';
import { userVar } from '../../../apollo/store';
import { MemberType } from '../../enums/member.enum';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../sweetAlert';
import { useTranslation } from 'next-i18next/pages';

interface SignInPopupProps {
	anchorEl: HTMLElement | null;
	onClose: () => void;
}

/** screen 03: the header sign in dropdown for guests **/
const SignInPopup = (props: SignInPopupProps) => {
	const { t } = useTranslation('common');
	const { anchorEl, onClose } = props;
	const router = useRouter();
	const [email, setEmail] = useState<string>('');
	const [password, setPassword] = useState<string>('');
	const [loading, setLoading] = useState<boolean>(false);

	/** HANDLERS **/
	const loginHandler = async () => {
		if (!email || !password || loading) return;
		try {
			setLoading(true);
			await logIn(email, password);
			onClose();
			setPassword('');
			const user = userVar();
			await sweetTopSmallSuccessAlert(t('Welcome back, {{name}}!', { name: user.memberFullName.split(' ')[0] }), 1500);
			// panels have their own home, buyers stay on the page they were reading
			if (user.memberType === MemberType.ADMIN) await router.push('/_admin');
			else if (user.memberType === MemberType.SELLER) await router.push('/_seller');
		} catch (err: any) {
			await sweetMixinErrorAlert(err.message);
		} finally {
			setLoading(false);
		}
	};

	const goTo = async (href: string) => {
		onClose();
		await router.push(href);
	};

	return (
		<Popover
			open={Boolean(anchorEl)}
			anchorEl={anchorEl}
			onClose={onClose}
			anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
			transformOrigin={{ vertical: 'top', horizontal: 'right' }}
			slotProps={{ paper: { className: 'sign-in-popup' } }}
		>
			<Box className={'join-page popup'}>
				<Box className={'auth-card'}>
					<Box className={'auth-body'}>
						<h4 className={'popup-title'}>{t('Sign in to your account')}</h4>
						<div className={'input-box'}>
							<label>{t('Email Address')}</label>
							<input
								type="email"
								autoComplete="email"
								value={email}
								onChange={(e) => setEmail(e.target.value)}
								onKeyDown={(e) => e.key === 'Enter' && loginHandler()}
							/>
						</div>
						<PasswordField
							label={t('Password')}
							labelExtra={
								<Link href={'/account/forgot-password'} onClick={onClose}>
									{t('Forget Password')}
								</Link>
							}
							autoComplete={'current-password'}
							value={password}
							onChange={setPassword}
							onEnter={loginHandler}
						/>
						<Button
							variant="contained"
							className={'submit'}
							disabled={!email || !password || loading}
							endIcon={<ArrowForwardRoundedIcon />}
							onClick={loginHandler}
						>
							{loading ? t('Signing in...') : t('Login')}
						</Button>
						<Divider className={'or'}>{t("Don't have account")}</Divider>
						<Button variant="outlined" className={'create'} onClick={() => goTo('/account/join?tab=signup')}>
							{t('Create Account')}
						</Button>
					</Box>
				</Box>
			</Box>
		</Popover>
	);
};

export default SignInPopup;
