import React, { useState } from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Box, Button, Stack } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { useMutation } from '@apollo/client';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import useDeviceDetect from '../../libs/hooks/useDeviceDetect';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { FORGOT_PASSWORD } from '../../apollo/user/mutation';
import { sweetMixinErrorAlert } from '../../libs/sweetAlert';
import { getErrorMessage } from '../../libs/auth';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

/** screen 17 **/
const ForgotPassword: NextPage = () => {
	const router = useRouter();
	const device = useDeviceDetect();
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
		<Stack className={`join-page ${device === 'mobile' ? 'mobile' : ''}`}>
			<Stack className={'container'}>
				<Stack className={'auth-card single'}>
					<Box className={'auth-body'}>
						<Box className={'auth-head'}>
							<h3>Forget Password</h3>
							<p>Enter the email address associated with your Clicon account.</p>
						</Box>

						<div className={'input-box'}>
							<label>Email Address</label>
							<input
								type="email"
								autoComplete="email"
								value={email}
								onChange={(e) => setEmail(e.target.value)}
								onKeyDown={(e) => e.key === 'Enter' && sendCodeHandler()}
							/>
						</div>

						<Button
							variant="contained"
							className={'submit'}
							disabled={!email.trim() || loading}
							endIcon={<ArrowForwardRoundedIcon />}
							onClick={sendCodeHandler}
						>
							{loading ? 'Sending...' : 'Send Code'}
						</Button>

						<Box className={'auth-links'}>
							<p>
								Already have account? <Link href={'/account/join'}>Sign In</Link>
							</p>
							<p>
								Don&apos;t have account? <Link href={'/account/join?tab=signup'}>Sign Up</Link>
							</p>
						</Box>
					</Box>
					<Box className={'auth-foot'}>
						You may contact <Link href={'/cs'}>Customer Service</Link> for help restoring access to your account.
					</Box>
				</Stack>
			</Stack>
		</Stack>
	);
};

export default withLayoutBasic(ForgotPassword);
