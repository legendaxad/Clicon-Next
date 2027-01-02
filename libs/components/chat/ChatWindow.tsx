import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useReactiveVar } from '@apollo/client';
import { Avatar, Box, Drawer, IconButton } from '@mui/material';
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import { useTranslation } from 'next-i18next/pages';
import moment from 'moment';
import { chatVar } from '../../../apollo/store';
import { ChatMe, ChatMessage } from '../../types/chat/chat';
import { MemberType } from '../../enums/member.enum';
import { CHAT_MAX_LENGTH, isFollowUp } from '../../chat';
import { getImageUrl } from '../../utils';
import { sweetConfirmAlert } from '../../sweetAlert';
import useChat from '../../hooks/useChat';
import useDeviceDetect from '../../hooks/useDeviceDetect';

const roleLabels: { [key: string]: string } = { [MemberType.ADMIN]: 'Admin', [MemberType.SELLER]: 'Seller' };

const getTime = (createdAt: string) => {
	const time = moment(createdAt);
	return time.isSame(moment(), 'day') ? time.format('LT') : time.format('ll LT');
};

/** the public chat room. It stays connected while it is closed, so the button can count new messages **/
const ChatWindow = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const device = useDeviceDetect();
	const { open } = useReactiveVar(chatVar);
	const [text, setText] = useState<string>('');
	const [problem, setProblem] = useState<string>('');
	const sentRef = useRef<string[]>([]); // wait for the answer of the server
	const bodyRef = useRef<HTMLDivElement>(null);
	const inputRef = useRef<HTMLTextAreaElement>(null);

	/** a refused text goes back into the box, so nothing has to be typed twice **/
	const restoreText = (sent: string[]) => {
		if (sent.length) setText((value) => [...sent, value].filter(Boolean).join('\n').slice(0, CHAT_MAX_LENGTH));
	};

	const { status, messages, online, me, sendMessage, removeMessage } = useChat({
		onMessage: (message: ChatMessage, member: ChatMe) => {
			if (message.memberId === member.memberId) {
				const index = sentRef.current.indexOf(message.messageText);
				if (index > -1) sentRef.current.splice(index, 1);
				bodyRef.current?.scrollTo({ top: 0 });
			} else if (!chatVar().open) chatVar({ open: false, unread: chatVar().unread + 1 });
		},
		onError: (message: string) => {
			restoreText(sentRef.current.splice(0, 1));
			setProblem(message);
		},
		onJoined: (list: ChatMessage[], member: ChatMe) => {
			// the connection broke right after "Send": only what the server did not save comes back
			const saved = list.filter((ele) => ele.memberId === member.memberId).map((ele) => ele.messageText);
			restoreText(sentRef.current.splice(0).filter((ele) => !saved.includes(ele)));
		},
	});
	const isAdmin = me.memberType === MemberType.ADMIN;

	/** HANDLERS **/
	const closeHandler = () => {
		chatVar({ open: false, unread: 0 });
		document.querySelector<HTMLButtonElement>('.chat-float')?.focus();
	};

	const submitHandler = (e: React.FormEvent) => {
		e.preventDefault();
		const value = text.trim();
		if (!value || status !== 'open') return;
		setProblem('');
		if (!sendMessage(value)) return;
		sentRef.current.push(value);
		setText('');
	};

	const removeHandler = async (messageId: string) => {
		if (!(await sweetConfirmAlert('Delete this message for everybody?'))) return;
		removeMessage(messageId);
		inputRef.current?.focus();
	};

	/** LIFECYCLES **/
	useEffect(() => {
		// on phones the chat covers the page, so a link out of it has to close it
		if (device !== 'mobile') return;
		const routeHandler = () => chatVar({ open: false, unread: 0 });
		router.events.on('routeChangeStart', routeHandler);
		return () => router.events.off('routeChangeStart', routeHandler);
	}, [device, router.events]);

	useEffect(() => {
		if (open && device === 'desktop') inputRef.current?.focus();
	}, [open, device, me.memberId]);

	const room = (
		<>
			<Box className={'chat-head'}>
				<Box>
					<h3 id={'chat-title'}>{t('Live chat')}</h3>
					<p className={status}>{status === 'open' ? t('{{total}} online', { total: online }) : t('Connecting...')}</p>
				</Box>
				<IconButton onClick={closeHandler} aria-label={t('Close') as string}>
					<CloseRoundedIcon />
				</IconButton>
			</Box>

			{/* drawn from the bottom up (column-reverse), so the newest message stays in view without a script */}
			<div className={'chat-body'} ref={bodyRef} tabIndex={0} role={'log'} aria-labelledby={'chat-title'}>
				{messages.length === 0 && (
					<p className={'chat-empty'}>
						{status === 'open' && t('No messages yet. Say hello!')}
						{status === 'offline' && t('The chat is not answering right now. We keep trying.')}
					</p>
				)}
				<ul>
					{messages.map((message, index) => {
						const mine = !!me.memberId && message.memberId === me.memberId;
						const followUp = isFollowUp(message, messages[index - 1]);
						const role = roleLabels[message.memberData.memberType];
						return (
							<li key={message._id} className={`chat-message ${mine ? 'mine' : ''} ${followUp ? 'follow-up' : ''}`}>
								{!mine && !followUp && (
									<Avatar src={getImageUrl(message.memberData.memberImage)} alt={''} className={'photo'} />
								)}
								<Box className={'texts'}>
									{!followUp && (
										<p className={'who'}>
											{!mine && <b dir="auto">{message.memberData.memberFullName}</b>}
											{!mine && role && <span className={'role'}>{t(role)}</span>}
											<time dateTime={message.createdAt}>{getTime(message.createdAt)}</time>
										</p>
									)}
									<p className={'bubble'} dir="auto">
										{message.messageText}
									</p>
								</Box>
								{isAdmin && (
									<IconButton
										className={'remove'}
										aria-label={t('Delete message') as string}
										onClick={() => removeHandler(message._id)}
									>
										<DeleteOutlineRoundedIcon />
									</IconButton>
								)}
							</li>
						);
					})}
				</ul>
			</div>

			<Box className={'chat-foot'}>
				<p className={'problem-text'} role={'alert'}>
					{problem && t(problem)}
				</p>
				{me.memberId ? (
					<form onSubmit={submitHandler}>
						<textarea
							ref={inputRef}
							rows={1}
							value={text}
							maxLength={CHAT_MAX_LENGTH}
							aria-label={t('Write a message') as string}
							placeholder={t('Write a message') as string}
							onChange={(e) => setText(e.target.value)}
							onKeyDown={(e) => {
								if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) submitHandler(e);
							}}
						/>
						<IconButton type="submit" disabled={!text.trim() || status !== 'open'} aria-label={t('Send') as string}>
							<ArrowUpwardRoundedIcon />
						</IconButton>
					</form>
				) : (
					status === 'open' && (
						<Link
							className={'sign-in'}
							href={{ pathname: '/account/join', query: { referrer: router.asPath } }}
							// already there: keep the page it would return to
							onClick={(e) => router.pathname === '/account/join' && e.preventDefault()}
						>
							{t('Sign in to write')}
						</Link>
					)
				)}
			</Box>
		</>
	);

	if (device === 'mobile')
		return (
			<Drawer
				anchor="bottom"
				open={open}
				onClose={closeHandler}
				disableEnforceFocus // the question before a message is removed needs the focus
				PaperProps={{ className: 'chat-window full', role: 'dialog', 'aria-labelledby': 'chat-title' }}
			>
				{room}
			</Drawer>
		);

	if (!open) return null;
	return (
		<section
			className={'chat-window'}
			role={'dialog'}
			aria-labelledby={'chat-title'}
			onKeyDown={(e) => e.key === 'Escape' && closeHandler()}
		>
			{room}
		</section>
	);
};

export default ChatWindow;
