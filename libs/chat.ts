import { ChatMessage } from './types/chat/chat';

/** same as clicon-api CHAT_MAX_LENGTH **/
export const CHAT_MAX_LENGTH = 500;
const MAX_KEPT = 200;
const RETRY_MAX = 30000;

/** the same message can come twice: in the history and live **/
export const addMessages = (list: ChatMessage[], added: ChatMessage[]): ChatMessage[] => {
	const known = new Set(list.map((ele) => ele._id));
	return [...list, ...added.filter((ele) => !known.has(ele._id))].slice(-MAX_KEPT);
};

/** 1, 2, 4 ... 30 seconds, a little different in each browser, so they do not all come back at once **/
export const getRetryTime = (tries: number): number =>
	Math.min(1000 * 2 ** tries, RETRY_MAX) * (0.75 + Math.random() / 2);

/** name and photo only once for messages written right after each other **/
export const isFollowUp = (message: ChatMessage, before?: ChatMessage): boolean =>
	!!before &&
	before.memberId === message.memberId &&
	new Date(message.createdAt).getTime() - new Date(before.createdAt).getTime() < 5 * 60000;
