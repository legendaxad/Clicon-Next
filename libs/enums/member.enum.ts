export enum MemberType {
	USER = 'USER',
	SELLER = 'SELLER',
	ADMIN = 'ADMIN',
}

export enum MemberStatus {
	ACTIVE = 'ACTIVE',
	PENDING = 'PENDING',
	BLOCK = 'BLOCK',
	DELETE = 'DELETE',
}

export enum MemberAuthType {
	EMAIL = 'EMAIL',
	GOOGLE = 'GOOGLE',
	APPLE = 'APPLE',
}

export enum AddressType {
	BILLING = 'BILLING',
	SHIPPING = 'SHIPPING',
}

export enum CardBrand {
	VISA = 'VISA',
	MASTERCARD = 'MASTERCARD',
	AMEX = 'AMEX',
	OTHER = 'OTHER',
}
