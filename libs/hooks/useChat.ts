import { useCallback, useEffect, useRef, useState } from 'react';
import { useReactiveVar } from '@apollo/client';
import { userVar } from '../../apollo/store';
import { getJwtToken } from '../auth';
import { addMessages, getRetryTime } from '../chat';
import { ChatMe, ChatMessage, ChatStatus } from '../types/chat/chat';

const GUEST: ChatMe = { memberId: '', memberType: '' };

interface ChatHandlers {
	onMessage: (message: ChatMessage, me: ChatMe) => void;
	onError: (message: string) => void;
	onJoined: (list: ChatMessage[], me: ChatMe) => void;
}

/** the chat WebSocket of clicon-api (ws://.../chat), every frame is { event, data } **/
const useChat = (handlers: ChatHandlers) => {
	const user = useReactiveVar(userVar);
	const [status, setStatus] = useState<ChatStatus>('connecting');
	const [messages, setMessages] = useState<ChatMessage[]>([]);
	const [online, setOnline] = useState<number>(0);
	const [me, setMe] = useState<ChatMe>(GUEST);
	const socketRef = useRef<WebSocket | null>(null);
	const handlersRef = useRef<ChatHandlers>(handlers);

	/** LIFECYCLES **/
	useEffect(() => {
		handlersRef.current = handlers;
	});

	useEffect(() => {
		// runs again after sign in and sign out, so the server always knows who writes
		let socket: WebSocket;
		let stopped = false;
		let tries = 0;
		let timer: ReturnType<typeof setTimeout>;

		const connect = () => {
			clearTimeout(timer);
			const current = new WebSocket(`${process.env.REACT_APP_API_WS ?? 'ws://127.0.0.1:3007'}/chat`);
			let member: ChatMe = GUEST;
			let early: ChatMessage[] = []; // live messages that were faster than the history
			let joined = false;
			socket = current;
			socketRef.current = current;

			current.onopen = () => current.send(JSON.stringify({ event: 'join', data: { token: getJwtToken() } }));
			current.onmessage = (e: MessageEvent) => {
				if (stopped) return;
				const { event, data } = JSON.parse(e.data);
				if (event === 'joined') {
					tries = 0;
					joined = true;
					member = { memberId: data.memberId, memberType: data.memberType };
					setMe(member);
					setMessages(addMessages(data.list, early));
					setStatus('open');
					handlersRef.current.onJoined(data.list, member);
				} else if (event === 'message') {
					if (joined) setMessages((list) => addMessages(list, [data]));
					else early = [...early, data];
					handlersRef.current.onMessage(data, member);
				} else if (event === 'remove') {
					early = early.filter((ele) => ele._id !== data._id);
					setMessages((list) => list.filter((ele) => ele._id !== data._id));
				} else if (event === 'online') {
					setOnline(data.total);
				} else if (event === 'error') {
					// the history could not be read: try again like after a lost connection
					if (joined) handlersRef.current.onError(data.message);
					else current.close();
				}
			};
			current.onclose = () => {
				if (stopped || socket !== current) return;
				setStatus('offline');
				timer = setTimeout(connect, getRetryTime(tries++));
			};
		};

		/** back from the background or back online: no need to wait for the timer **/
		const wakeHandler = () => {
			if (document.visibilityState === 'visible' && socket.readyState === WebSocket.CLOSED) connect();
		};

		setStatus('connecting');
		connect();
		window.addEventListener('online', wakeHandler);
		document.addEventListener('visibilitychange', wakeHandler);
		return () => {
			stopped = true;
			clearTimeout(timer);
			window.removeEventListener('online', wakeHandler);
			document.removeEventListener('visibilitychange', wakeHandler);
			socket.close();
		};
	}, [user._id]);

	/** HANDLERS **/
	const emit = useCallback((event: string, data: object): boolean => {
		if (socketRef.current?.readyState !== WebSocket.OPEN) return false;
		socketRef.current.send(JSON.stringify({ event, data }));
		return true;
	}, []);

	const sendMessage = useCallback((text: string) => emit('message', { text }), [emit]);
	const removeMessage = useCallback((messageId: string) => emit('remove', { messageId }), [emit]);

	return { status, messages, online, me, sendMessage, removeMessage };
};

export default useChat;
