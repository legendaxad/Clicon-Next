import type { AppProps } from 'next/app';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import React, { useEffect, useMemo, useState } from 'react';
import { ApolloProvider, useReactiveVar } from '@apollo/client';
import { appWithTranslation } from 'next-i18next/pages';
import moment from 'moment';
import 'moment/locale/ko';
import 'moment/locale/ru';
import { koKR, ruRU, enUS } from '@mui/material/locale';
import { light, dark } from '../scss/MaterialTheme';
import { useApollo } from '../apollo/client';
import { assistantVar, chatVar, storeThemeVar, themeVar } from '../apollo/store';
import { prefetchPagesOnce } from '../libs/prefetch';
import { restoreShopState } from '../libs/shop';
import { fontDisplay, fontText } from '../libs/fonts';
import nextI18NextConfig from '../next-i18next.config';
import RouteProgress from '../libs/components/common/RouteProgress';
import AskButton from '../libs/components/common/AskButton';
import ChatButton from '../libs/components/chat/ChatButton';
import BackToTop from '../libs/components/common/BackToTop';
import LiveActivityToast from '../libs/components/common/LiveActivityToast';
import '../scss/app.scss';
import '../scss/pc/main.scss';
import '../scss/mobile/main.scss';
import '../scss/dark.scss';

/** loads with the first question, not with the page **/
const AssistantDrawer = dynamic(() => import('../libs/components/assistant/AssistantDrawer'), { ssr: false });

/** the WebSocket opens with the first look into the chat **/
const ChatWindow = dynamic(() => import('../libs/components/chat/ChatWindow'), { ssr: false });

/** our locale codes follow nestar-client (kr), moment names Korean "ko" **/
const momentLocales: { [key: string]: string } = { en: 'en', kr: 'ko', ru: 'ru' };
/** MUI texts like "Rows per page" in the tables **/
const muiLocales: { [key: string]: object } = { en: enUS, kr: koKR, ru: ruRU };

const App = ({ Component, pageProps }: AppProps) => {
	const router = useRouter();
	moment.locale(momentLocales[router.locale ?? 'en'] ?? 'en');
	const client = useApollo(pageProps.initialApolloState);
	const themeMode = useReactiveVar(themeVar);
	const storeTheme = useReactiveVar(storeThemeVar);
	const [assistantUsed, setAssistantUsed] = useState<boolean>(false);
	const assistant = useReactiveVar(assistantVar);
	const [chatUsed, setChatUsed] = useState<boolean>(false);
	const chat = useReactiveVar(chatVar);
	const isPanel = router.pathname.startsWith('/_admin') || router.pathname.startsWith('/_seller');

	/** LIFECYCLES **/
	useEffect(() => {
		const saved = localStorage.getItem('panelTheme');
		if (saved === 'dark' || saved === 'light') themeVar({ mode: saved });
		if (localStorage.getItem('storeTheme') === 'dark') storeThemeVar({ mode: 'dark' });
		restoreShopState();
		prefetchPagesOnce();
		// open the store in the language picked last time
		const locale = localStorage.getItem('locale');
		if (locale && locale !== router.locale && nextI18NextConfig.i18n.locales.includes(locale)) {
			router.replace(router.asPath, router.asPath, { locale: locale, scroll: false }).then();
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	// the panels and the store each keep their own light/dark choice
	const mode = isPanel ? themeMode.mode : storeTheme.mode;
	useEffect(() => {
		document.documentElement.classList.toggle('dark-store', !isPanel && storeTheme.mode === 'dark');
	}, [isPanel, storeTheme.mode]);

	useEffect(() => {
		if (assistant.open) setAssistantUsed(true);
	}, [assistant.open]);

	useEffect(() => {
		if (chat.open) setChatUsed(true);
	}, [chat.open]);

	const theme = useMemo(
		// @ts-ignore
		() => createTheme(mode === 'dark' ? dark : light, muiLocales[router.locale ?? 'en'] ?? enUS),
		[mode, router.locale],
	);

	return (
		<ApolloProvider client={client}>
			<ThemeProvider theme={theme}>
				<CssBaseline />
				<style jsx global>{`
					:root {
						--font-text: ${fontText};
						--font-display: ${fontDisplay};
					}
				`}</style>
				<RouteProgress />
				<Component {...pageProps} />
				{!isPanel && <BackToTop />}
				{!isPanel && <AskButton />}
				{!isPanel && <ChatButton />}
				{!isPanel && <LiveActivityToast />}
				{!isPanel && assistantUsed && <AssistantDrawer />}
				{!isPanel && chatUsed && <ChatWindow />}
			</ThemeProvider>
		</ApolloProvider>
	);
};

export default appWithTranslation(App);
