/** GraphQL sends enum names, clicon-api maps them to 1 / -1 **/
export enum Direction {
	ASC = 'ASC',
	DESC = 'DESC',
}

/** same strings as clicon-api libs/enums/common.enum.ts **/
export enum Message {
	USED_MEMBER_EMAIL = 'This email address is already in use. Please use a different one.',
	NO_MEMBER_EMAIL = 'No member with that email address.',
	BLOCKED_MEMBER = 'Your account has been blocked. Please contact support.',
	WRONG_PASSWORD = 'Incorrect password. Please try again.',
	PASSWORDS_NOT_MATCH = 'Passwords do not match.',
	STORE_NAME_REQUIRED = 'Store name is required for seller accounts.',
	NOT_AUTHENTICATED = 'You are not authenticated. Please log in to continue.',
	SELLER_NOT_APPROVED = 'Your store is waiting for approval. You can add products once it is approved.',
}
