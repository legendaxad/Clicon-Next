import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import { Box, Button, Drawer, IconButton } from '@mui/material';
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { useTranslation } from 'next-i18next/pages';
import { ASK_ASSISTANT } from '../../../apollo/user/mutation';
import { GET_ASSISTANT_STATUS } from '../../../apollo/user/query';
import { assistantVar, compareVar, userVar } from '../../../apollo/store';
import { AssistantMessage } from '../../types/assistant/assistant';
import { MemberType } from '../../enums/member.enum';
import { assistantQuestions, productQuestions } from '../../content';
import { COMPARE_MAX, addToCart, saveCompare } from '../../shop';
import { getErrorMessage } from '../../auth';
import ProductRow from '../common/ProductRow';

const CHAT_KEY = 'assistantChat';
/** what the server takes: the end of a long chat is enough **/
const MAX_MESSAGES = 12;
const MAX_LENGTH = 4000;

const readChat = (): AssistantMessage[] => {
	try {
		return JSON.parse(sessionStorage.getItem(CHAT_KEY) ?? '[]');
	} catch {
		return [];
	}
};

/** the shopping assistant. Answers come from the server, which looks every product up in the catalog **/
const AssistantDrawer = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const { open, question, productId, productTitle } = useReactiveVar(assistantVar);
	const [messages, setMessages] = useState<AssistantMessage[]>(readChat);
	const [text, setText] = useState<string>('');
	const [problem, setProblem] = useState<string>('');
	const bodyRef = useRef<HTMLDivElement>(null);
	const inputRef = useRef<HTMLTextAreaElement>(null);

	/** APOLLO REQUESTS **/
	const {
		data: statusData,
		loading: statusLoading,
		error: statusError,
		refetch: statusRefetch,
	} = useQuery(GET_ASSISTANT_STATUS, { notifyOnNetworkStatusChange: true });
	const enabled: boolean = !!statusData?.getAssistantStatus?.enabled;
	/** no answer from the server is something else than an assistant without a key **/
	const offline: boolean = !!statusError && !statusData;
	const [askAssistant, { loading: thinking }] = useMutation(ASK_ASSISTANT);

	/** HANDLERS **/
	const askHandler = useCallback(
		async (value: string) => {
			const content = value.trim().slice(0, MAX_LENGTH);
			if (!content || thinking) return;
			const asked: AssistantMessage[] = [...messages, { role: 'user', content }];
			setMessages(asked);
			setText('');
			setProblem('');
			try {
				const { data } = await askAssistant({
					variables: {
						input: {
							messages: asked
								.slice(-MAX_MESSAGES)
								.map((ele) => ({ role: ele.role, content: ele.content.slice(0, MAX_LENGTH) })),
							productId: productId,
						},
					},
				});
				const { reply, products } = data.askAssistant;
				setMessages([...asked, { role: 'assistant', content: reply, products }]);
			} catch (err: any) {
				// the question goes back into the box, so nothing has to be typed twice
				setMessages(messages);
				setText(content);
				setProblem(getErrorMessage(err));
			}
		},
		[askAssistant, messages, productId, thinking],
	);

	const closeHandler = () => assistantVar({ open: false });

	const submitHandler = (e: React.FormEvent) => {
		e.preventDefault();
		if (enabled) askHandler(text).then();
		else searchHandler(text).then();
	};

	const searchHandler = async (value: string) => {
		if (!value.trim()) return;
		closeHandler();
		setText('');
		await router.push({ pathname: '/shop', query: { text: value.trim() } });
	};

	const compareHandler = async (ids: string[]) => {
		saveCompare(ids.slice(0, COMPARE_MAX));
		closeHandler();
		await router.push('/compare');
	};

	const retryHandler = () => {
		statusRefetch().catch(() => undefined); // the box below shows the problem
	};

	/** LIFECYCLES **/
	useEffect(() => {
		// a question from the home page, the search or the compare page
		if (!open || !question || statusLoading) return;
		assistantVar({ open, productId, productTitle });
		if (enabled) askHandler(question).then();
		else setText(question);
	}, [open, question, statusLoading, enabled, productId, productTitle, askHandler]);

	useEffect(() => {
		sessionStorage.setItem(CHAT_KEY, JSON.stringify(messages.slice(-MAX_MESSAGES)));
		// a new answer is read from its first line
		const last = bodyRef.current?.querySelector('.message:last-of-type');
		last?.scrollIntoView({ block: 'start', behavior: 'smooth' });
	}, [messages]);

	useEffect(() => {
		// a product link inside an answer leaves the chat open on wide screens, on phones it would hide the page
		const routeHandler = () => {
			if (window.innerWidth < 1200) closeHandler();
		};
		router.events.on('routeChangeStart', routeHandler);
		return () => router.events.off('routeChangeStart', routeHandler);
	}, [router.events]);

	const suggestions = productId ? productQuestions : assistantQuestions;

	return (
		<Drawer
			anchor="right"
			open={open}
			onClose={closeHandler}
			PaperProps={{ className: 'cart-drawer assistant-drawer', 'aria-label': t('Ask Clicon') as string }}
			SlideProps={{ onEntered: () => inputRef.current?.focus() }}
		>
			<Box className={'drawer-head'}>
				<h3>{t('Ask Clicon')}</h3>
				<Box>
					{messages.length > 0 && !thinking && (
						<Button className={'new-chat'} onClick={() => setMessages([])}>
							{t('New chat')}
						</Button>
					)}
					<IconButton onClick={closeHandler} aria-label={t('Close') as string}>
						<CloseRoundedIcon />
					</IconButton>
				</Box>
			</Box>

			<div className={'drawer-body'} ref={bodyRef} aria-live={'polite'}>
				{!statusLoading && offline && (
					<Box className={'assistant-off'}>
						<h4>{t('The store is not answering right now')}</h4>
						<p>{t('Please check your connection and try again in a moment.')}</p>
						<Button variant="outlined" onClick={retryHandler}>
							{t('Try again')}
						</Button>
					</Box>
				)}

				{!statusLoading && !offline && !enabled && (
					<Box className={'assistant-off'}>
						<h4>{t('The assistant is not switched on yet')}</h4>
						<p>{t('Until then, the search below finds products by name, brand or category.')}</p>
						{user?.memberType === MemberType.ADMIN && (
							<p className={'admin-note'}>
								{t('For the admin: set {{name}} in the settings of the API and restart it.', {
									name: 'ANTHROPIC_API_KEY',
								})}
							</p>
						)}
						<Button variant="outlined" onClick={() => router.push('/cs').then(closeHandler)}>
							{t('Customer Support')}
						</Button>
					</Box>
				)}

				{enabled && messages.length === 0 && (
					<Box className={'assistant-start'}>
						<h4>{productTitle ?? t('What are you looking for?')}</h4>
						<p>
							{productId
								? t('Ask anything about this product. The answer uses its real specs, price and reviews.')
								: t('Tell me your budget and what matters to you. I only suggest products from this store.')}
						</p>
						<Box className={'suggestions'}>
							{suggestions.map((ele) => (
								<button key={ele} type="button" onClick={() => askHandler(t(ele))}>
									{t(ele)}
								</button>
							))}
						</Box>
					</Box>
				)}

				{messages.map((message, index) => (
					<Box key={index} className={`message ${message.role}`}>
						{message.content
							.split(/\n+/)
							.filter(Boolean)
							.map((line, lineIndex) => (
								<p key={lineIndex}>{line}</p>
							))}
						{!!message.products?.length && (
							<Box className={'answer-products'}>
								{message.products.map((product) => (
									<Box key={product._id} className={'answer-product'}>
										<ProductRow product={product} />
										<Button
											variant="outlined"
											size="small"
											disabled={product.productStock < 1}
											onClick={() => addToCart(product)}
										>
											{product.productStock > 0 ? t('Add to cart') : t('Sold out')}
										</Button>
									</Box>
								))}
								{message.products.length > 1 && (
									<button
										type="button"
										className={'compare-link'}
										onClick={() => compareHandler((message.products ?? []).map((ele) => ele._id))}
									>
										{t('Compare them side by side')}
									</button>
								)}
							</Box>
						)}
					</Box>
				))}
				{thinking && (
					<Box className={'message assistant thinking'} role={'status'}>
						<span />
						<span />
						<span />
						<em>{t('Looking through the store')}</em>
					</Box>
				)}
			</div>

			<form className={'assistant-form'} onSubmit={submitHandler}>
				{problem && <p className={'problem-text'}>{t(problem)}</p>}
				<Box className={'input-line'}>
					<textarea
						ref={inputRef}
						rows={1}
						value={text}
						maxLength={1000}
						aria-label={enabled ? (t('Your question') as string) : (t('Search') as string)}
						placeholder={(enabled ? t('Ask about products, specs or a budget') : t('Search for anything...')) as string}
						onChange={(e) => setText(e.target.value)}
						onKeyDown={(e) => {
							if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) submitHandler(e);
						}}
					/>
					<IconButton
						type="submit"
						disabled={!text.trim() || thinking || statusLoading}
						aria-label={t('Send') as string}
					>
						<ArrowUpwardRoundedIcon />
					</IconButton>
				</Box>
				{enabled && (
					<p className={'fine'}>{t('Answers are written by AI and can be wrong. Check the product page.')}</p>
				)}
			</form>
		</Drawer>
	);
};

export default AssistantDrawer;
