import React, { useEffect, useState } from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Box, Button, Stack } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined';
import { useMutation, useReactiveVar } from '@apollo/client';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import useDeviceDetect from '../../libs/hooks/useDeviceDetect';
import useResendTimer from '../../libs/hooks/useResendTimer';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import CodeField from '../../libs/components/account/CodeField';
import { SEND_VERIFY_EMAIL, VERIFY_EMAIL } from '../../apollo/user/mutation';
import { userVar } from '../../apollo/store';
import { sweetMixinErrorAlert, sweetMixinSuccessAlert, sweetTopSmallSuccessAlert } from '../../libs/sweetAlert';
import { acceptJwtToken, getErrorMessage, getJwtToken } from '../../libs/auth';
import { Messages } from '../../libs/config';
import { MemberType } from '../../libs/enums/member.enum';
import { useTranslation } from 'next-i18next/pages';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

/** screen 20 **/
const VerifyEmail: NextPage = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const device = useDeviceDetect();
	const user = useReactiveVar(userVar);
	const [code, setCode] = useState<string>('');
	const [loading, setLoading] = useState<boolean>(false);
	const { seconds, restart } = useResendTimer();

	/** APOLLO REQUESTS **/
	const [sendVerifyEmail] = useMutation(SEND_VERIFY_EMAIL);
	const [verifyEmail] = useMutation(VERIFY_EMAIL);

	/** LIFECYCLES **/
	useEffect(() => {
		if (!router.isReady) return;
		if (!getJwtToken()) router.replace('/account/join?referrer=/account/verify-email').then();
		// signup already sent the first code
		if (router.query.sent) restart();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [router.isReady, router.query.sent]);

	/** HANDLERS **/
	const nextPage = (): string => {
		if (router.query.referrer) return `${router.query.referrer}`;
		if (user.memberType === MemberType.SELLER) return '/_seller';
		return '/';
	};

	const resendHandler = async () => {
		try {
			await sendVerifyEmail();
			restart();
			await sweetTopSmallSuccessAlert('We sent a new code', 1500);
		} catch (err: any) {
			await sweetMixinErrorAlert(getErrorMessage(err));
		}
	};

	const verifyHandler = async () => {
		if (loading) return;
		try {
			if (code.length !== 6) throw new Error(Messages.error8);
			setLoading(true);
			const result = await verifyEmail({ variables: { input: { code: code } } });
			acceptJwtToken(result.data?.verifyEmail?.accessToken);
			await sweetMixinSuccessAlert('Your email is verified. Thank you!');
			await router.push(nextPage());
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
					{user.memberVerified ? (
						<Box className={'auth-body verified'}>
							<MarkEmailReadOutlinedIcon className={'verified-icon'} />
							<Box className={'auth-head'}>
								<h3>{t('Your Email Is Verified')}</h3>
								<p>
									{user.memberEmail} {t('is confirmed. You are all set.')}
								</p>
							</Box>
							<Button
								variant="contained"
								className={'submit'}
								endIcon={<ArrowForwardRoundedIcon />}
								onClick={() => router.push(nextPage())}
							>
								{t('Continue')}
							</Button>
						</Box>
					) : (
						<Box className={'auth-body'}>
							<Box className={'auth-head'}>
								<h3>{t('Verify Your Email Address')}</h3>
								<p>
									{t('We sent a 6 digit code to')} <strong>{user.memberEmail || t('your email')}</strong>
									{t('. Enter it below to confirm your email address.')}
								</p>
							</Box>

							<CodeField
								value={code}
								onChange={setCode}
								onEnter={verifyHandler}
								resendSeconds={seconds}
								onResend={resendHandler}
							/>

							<Button
								variant="contained"
								className={'submit'}
								disabled={code.length !== 6 || loading}
								endIcon={<ArrowForwardRoundedIcon />}
								onClick={verifyHandler}
							>
								{loading ? t('Checking...') : t('Verify Me')}
							</Button>

							<Box className={'auth-links'}>
								<p>
									<Link href={nextPage()}>{t('Skip for now')}</Link>
									{t(', you can verify later from your account menu.')}
								</p>
							</Box>
						</Box>
					)}
				</Stack>
			</Stack>
		</Stack>
	);
};

export default withLayoutBasic(VerifyEmail);
