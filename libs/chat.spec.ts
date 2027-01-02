import { addMessages, getRetryTime, isFollowUp } from './chat';
import { ChatMessage } from './types/chat/chat';

const message = (_id: string, memberId: string = 'm1', createdAt: string = '2027-01-02T10:00:00Z') =>
	({ _id, memberId, createdAt }) as ChatMessage;

describe('chat', () => {
	it('shows a message once, also when it comes with the history and live', () => {
		const list = addMessages([message('1'), message('2')], [message('2'), message('3')]);

		expect(list.map((ele) => ele._id)).toEqual(['1', '2', '3']);
	});

	it('waits longer after each failed connection, but never much over 30 seconds', () => {
		expect(getRetryTime(0)).toBeLessThanOrEqual(1250);
		expect(getRetryTime(3)).toBeGreaterThanOrEqual(6000);
		expect(getRetryTime(50)).toBeLessThanOrEqual(37500);
	});

	it('groups messages of one member written within five minutes', () => {
		const first = message('1');

		expect(isFollowUp(message('2', 'm1', '2027-01-02T10:04:00Z'), first)).toBe(true);
		expect(isFollowUp(message('2', 'm1', '2027-01-02T10:06:00Z'), first)).toBe(false);
		expect(isFollowUp(message('2', 'm2'), first)).toBe(false);
		expect(isFollowUp(first)).toBe(false);
	});
});
