import React, { useEffect, useState } from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import { Box, Button, Checkbox, FormControlLabel, Radio, Stack, TextField } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { GET_CART_SUMMARY, GET_MY_PROFILE } from '../../apollo/user/query';
import { CREATE_ORDER, UPDATE_MEMBER_ADDRESS } from '../../apollo/user/mutation';
import { cartVar, couponVar, userVar } from '../../apollo/store';
import { CartSummary, OrderAddress } from '../../libs/types/order/order';
import { CardInput } from '../../libs/types/order/order.input';
import { PaymentMethod } from '../../libs/enums/order.enum';
import { T } from '../../libs/types/common';
import AppImage from '../../libs/components/common/AppImage';
import { clearCart, formatCardNumber, formatExpiry, toCartItems } from '../../libs/shop';
import { sweetErrorHandling, sweetMixinErrorAlert } from '../../libs/sweetAlert';
import { useMoney } from '../../libs/components/common/PriceTag';
import CartTotals from '../../libs/components/cart/CartTotals';
import PaymentOptions from '../../libs/components/order/PaymentOptions';
import AddressFields, {
	cleanAddress,
	emptyAddress,
	isAddressComplete,
} from '../../libs/components/order/AddressFields';
import { Member } from '../../libs/types/member/member';
import { AddressType } from '../../libs/enums/member.enum';
import { useTranslation } from 'next-i18next/pages';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

/** screen 14 Checkout **/
const Checkout: NextPage = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const money = useMoney();
	const user = useReactiveVar(userVar);
	const cart = useReactiveVar(cartVar);
	const couponCode = useReactiveVar(couponVar);
	const [summary, setSummary] = useState<CartSummary | undefined>(undefined);
	const [address, setAddress] = useState<OrderAddress>(emptyAddress);
	const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.CARD);
	const [card, setCard] = useState<CardInput>({ cardName: '', cardNumber: '', cardExpiry: '', cardCvc: '' });
	const [orderNote, setOrderNote] = useState<string>('');
	const [saveAddress, setSaveAddress] = useState<boolean>(true);
	const [savedCardId, setSavedCardId] = useState<string>('');
	const [placing, setPlacing] = useState<boolean>(false);

	/** APOLLO REQUESTS **/
	const [createOrder] = useMutation(CREATE_ORDER);
	const [updateMemberAddress] = useMutation(UPDATE_MEMBER_ADDRESS);
	const { data: profileData } = useQuery(GET_MY_PROFILE, {
		fetchPolicy: 'network-only',
		skip: !user?._id,
	});
	const profile: Member | undefined = profileData?.getMyProfile;
	const savedCards = profile?.memberCards ?? [];
	const { loading, refetch: getCartSummaryRefetch } = useQuery(GET_CART_SUMMARY, {
		fetchPolicy: 'network-only',
		variables: { input: { items: toCartItems(cart), couponCode: couponCode || undefined } },
		skip: cart.length === 0,
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => setSummary(data?.getCartSummary),
	});

	/** LIFECYCLES **/
	useEffect(() => {
		if (!profile) return;
		// the billing address saved on the account (screens 31, 34), otherwise the profile
		const saved = profile.memberBillingAddress;
		if (saved) {
			const { __typename, ...rest } = saved as T;
			setAddress({ ...emptyAddress, ...rest });
		} else {
			const [firstName, ...rest] = (profile.memberFullName ?? '').split(' ');
			setAddress((prev) => ({
				...prev,
				firstName: firstName ?? '',
				lastName: rest.join(' '),
				email: profile.memberEmail ?? '',
				phone: profile.memberPhone ?? '',
			}));
		}
		if (profile.memberCards?.length) setSavedCardId(profile.memberCards[0]._id);
	}, [profile]);

	/** HANDLERS **/
	const placeOrderHandler = async () => {
		if (!isAddressComplete(address)) {
			await sweetMixinErrorAlert('Please fill in all billing fields marked with *');
			return;
		}
		const useSavedCard = paymentMethod === PaymentMethod.CARD && !!savedCardId;
		if (
			paymentMethod === PaymentMethod.CARD &&
			!useSavedCard &&
			(!card.cardName || !card.cardNumber || !card.cardExpiry || !card.cardCvc)
		) {
			await sweetMixinErrorAlert('Please enter your card details');
			return;
		}

		try {
			setPlacing(true);
			const orderAddress = cleanAddress(address);
			const result = await createOrder({
				variables: {
					input: {
						items: toCartItems(cart),
						couponCode: couponCode || undefined,
						paymentMethod: paymentMethod,
						card: paymentMethod === PaymentMethod.CARD && !useSavedCard ? card : undefined,
						savedCardId: useSavedCard ? savedCardId : undefined,
						orderAddress: orderAddress,
						orderNote: orderNote.trim() || undefined,
					},
				},
			});
			const groupCode = result?.data?.createOrder?.orderGroupCode;
			if (saveAddress) {
				await updateMemberAddress({
					variables: { input: { addressType: AddressType.BILLING, address: orderAddress } },
				}).catch(() => null);
			}
			clearCart();
			await router.push(`/checkout/success?group=${groupCode}`);
		} catch (err: any) {
			setPlacing(false);
			await getCartSummaryRefetch();
			await sweetErrorHandling(err?.graphQLErrors?.[0] ?? err);
		}
	};

	if (!user?._id) {
		return (
			<Stack className={'cart-page'}>
				<Stack className={'container'}>
					<Box className={'panel-box empty-box'}>
						<LockOutlinedIcon className={'big-icon'} />
						<h3>{t('Sign in to check out')}</h3>
						<p>{t('Your cart is saved. Sign in or create an account and you will come right back here.')}</p>
						<Link href={'/account/join?referrer=/checkout'}>
							<Button variant="contained" endIcon={<ArrowForwardRoundedIcon />}>
								{t('SIGN IN')}
							</Button>
						</Link>
					</Box>
				</Stack>
			</Stack>
		);
	}

	if (cart.length === 0) {
		return (
			<Stack className={'cart-page'}>
				<Stack className={'container'}>
					<Box className={'panel-box empty-box'}>
						<img src="/img/icons/empty.svg" alt="" />
						<h3>{t('Nothing to check out')}</h3>
						<p>{t('Your cart is empty.')}</p>
						<Link href={'/shop'}>
							<Button variant="contained">{t('GO TO SHOP')}</Button>
						</Link>
					</Box>
				</Stack>
			</Stack>
		);
	}

	return (
		<Stack className={'checkout-page'}>
			<Stack className={'container'}>
				<Stack className={'checkout-main'}>
					<Box className={'section'}>
						<h3>{t('Billing Information')}</h3>
						<Box className={'grid'}>
							<AddressFields address={address} onChange={setAddress} />
							<FormControlLabel
								control={<Checkbox checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} />}
								label={t('Save this address to my account')}
							/>
						</Box>
					</Box>

					<Box className={'section boxed'}>
						<h3>{t('Payment Option')}</h3>
						<PaymentOptions value={paymentMethod} onChange={setPaymentMethod} />
						{paymentMethod === PaymentMethod.CARD && savedCards.length > 0 && (
							<Box className={'saved-cards'}>
								{savedCards.map((saved) => (
									<label key={saved._id} className={`saved-card ${savedCardId === saved._id ? 'active' : ''}`}>
										<Radio
											size="small"
											checked={savedCardId === saved._id}
											onChange={() => setSavedCardId(saved._id)}
										/>
										<strong>{saved.cardBrand}</strong>
										<span>•••• {saved.cardLast4}</span>
										<span className={'muted'}>
											{saved.cardName} · {saved.cardExpiry}
										</span>
									</label>
								))}
								<label className={`saved-card ${savedCardId === '' ? 'active' : ''}`}>
									<Radio size="small" checked={savedCardId === ''} onChange={() => setSavedCardId('')} />
									<strong>{t('Use a new card')}</strong>
								</label>
							</Box>
						)}
						{paymentMethod === PaymentMethod.CARD && savedCardId === '' && (
							<Box className={'card-fields'}>
								<Box className={'field'}>
									<label>{t('Name on Card')}</label>
									<TextField
										fullWidth
										size="small"
										value={card.cardName}
										onChange={(e) => setCard({ ...card, cardName: e.target.value })}
									/>
								</Box>
								<Box className={'field'}>
									<label>{t('Card Number')}</label>
									<TextField
										fullWidth
										size="small"
										placeholder="4242 4242 4242 4242"
										value={card.cardNumber}
										onChange={(e) => setCard({ ...card, cardNumber: formatCardNumber(e.target.value) })}
										inputProps={{ inputMode: 'numeric', autoComplete: 'cc-number' }}
									/>
								</Box>
								<Box className={'field-row two'}>
									<Box className={'field'}>
										<label>{t('Expire Date')}</label>
										<TextField
											fullWidth
											size="small"
											placeholder={t('MM/YY')}
											value={card.cardExpiry}
											onChange={(e) => setCard({ ...card, cardExpiry: formatExpiry(e.target.value) })}
											inputProps={{ inputMode: 'numeric', autoComplete: 'cc-exp' }}
										/>
									</Box>
									<Box className={'field'}>
										<label>{t('CVC')}</label>
										<TextField
											fullWidth
											size="small"
											value={card.cardCvc}
											onChange={(e) => setCard({ ...card, cardCvc: e.target.value.replace(/\D/g, '').slice(0, 4) })}
											inputProps={{ inputMode: 'numeric', autoComplete: 'cc-csc' }}
										/>
									</Box>
								</Box>
								<p className={'test-note'}>
									{t(
										'This store uses a simulated payment. Use 4242 4242 4242 4242 with any future date. 4000 0000 0000 0002 is always declined.',
									)}
								</p>
							</Box>
						)}
						{paymentMethod !== PaymentMethod.CARD && paymentMethod !== PaymentMethod.CASH && (
							<p className={'test-note'}>{t('Simulated payment: the order is marked as paid right away.')}</p>
						)}
					</Box>

					<Box className={'section'}>
						<h3>{t('Additional Information')}</h3>
						<Box className={'field'}>
							<label>
								{t('Order Notes')} <span className={'optional'}>{t('(Optional)')}</span>
							</label>
							<TextField
								fullWidth
								multiline
								minRows={4}
								placeholder={t('Notes about your order, e.g. special notes for delivery')}
								value={orderNote}
								onChange={(e) => setOrderNote(e.target.value.slice(0, 500))}
							/>
						</Box>
					</Box>
				</Stack>

				<Box className={'panel-box side-box checkout-side'}>
					<h3>{t('Order Summary')}</h3>
					<Box className={'summary-items'}>
						{(summary?.lines ?? []).map((line, index) => (
							<Box key={index} className={`summary-item ${line.available ? '' : 'problem'}`}>
								<AppImage src={line.itemImage} alt={line.itemTitle} sizes={'80px'} />
								<Box className={'info'}>
									<p>{line.itemTitle}</p>
									<span>
										{line.itemQuantity} {t('x')} <strong>{money(line.itemPrice)}</strong>
									</span>
									{line.problem && <span className={'problem-text'}>{line.problem}</span>}
								</Box>
							</Box>
						))}
					</Box>
					<CartTotals summary={summary}>
						<Button
							variant="contained"
							fullWidth
							className={'proceed-btn'}
							endIcon={<ArrowForwardRoundedIcon />}
							disabled={placing || loading || !summary || summary.lines.some((ele) => !ele.available)}
							onClick={placeOrderHandler}
						>
							{placing ? t('PLACING ORDER...') : t('PLACE ORDER')}
						</Button>
						{summary?.lines.some((ele) => !ele.available) && (
							<p className={'problem-text'}>
								{t('Some items changed.')} <Link href={'/cart'}>{t('Check your cart')}</Link>.
							</p>
						)}
					</CartTotals>
				</Box>
			</Stack>
		</Stack>
	);
};

export default withLayoutBasic(Checkout);
