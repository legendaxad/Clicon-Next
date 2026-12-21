import type { AppProps } from 'next/app';
import { useRouter } from 'next/router';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import React, { useEffect, useMemo } from 'react';
import { ApolloProvider, useReactiveVar } from '@apollo/client';
import { appWithTranslation } from 'next-i18next';
import { light, dark } from '../scss/MaterialTheme';
import { useApollo } from '../apollo/client';
import { themeVar } from '../apollo/store';
import { restoreShopState } from '../libs/shop';
import RouteProgress from '../libs/components/common/RouteProgress';
import BackToTop from '../libs/components/common/BackToTop';
import LiveActivityToast from '../libs/components/common/LiveActivityToast';
import '../scss/app.scss';
import '../scss/pc/main.scss';
import '../scss/mobile/main.scss';

const App = ({ Component, pageProps }: AppProps) => {
	const router = useRouter();
	const client = useApollo(pageProps.initialApolloState);
	const themeMode = useReactiveVar(themeVar);
	const isPanel = router.pathname.startsWith('/_admin') || router.pathname.startsWith('/_seller');

	/** LIFECYCLES **/
	useEffect(() => {
		const saved = localStorage.getItem('panelTheme');
		if (saved === 'dark' || saved === 'light') themeVar({ mode: saved });
		restoreShopState();
	}, []);

	// dark mode is only for the admin and seller panels, the store always follows the Figma (light)
	// @ts-ignore
	const theme = useMemo(() => createTheme(isPanel && themeMode.mode === 'dark' ? dark : light), [isPanel, themeMode]);

	return (
		<ApolloProvider client={client}>
			<ThemeProvider theme={theme}>
				<CssBaseline />
				<RouteProgress />
				<Component {...pageProps} />
				{!isPanel && <BackToTop />}
				{!isPanel && <LiveActivityToast />}
			</ThemeProvider>
		</ApolloProvider>
	);
};

export default appWithTranslation(App);
