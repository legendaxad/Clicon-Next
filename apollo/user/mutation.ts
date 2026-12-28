import { gql } from '@apollo/client';
import { ADDRESS_FIELDS, ORDER_FIELDS, PRODUCT_CARD_FIELDS } from './query';

/**************************
 *         MEMBER         *
 *************************/

export const SIGN_UP = gql`
	mutation Signup($input: MemberInput!) {
		signup(input: $input) {
			_id
			memberType
			memberStatus
			memberAuthType
			memberEmail
			memberFullName
			memberPhone
			memberImage
			memberDesc
			memberVerified
			memberStoreName
			memberStoreLogo
			memberStoreDesc
			memberProducts
			memberSales
			memberOrders
			memberReviews
			memberLikes
			memberViews
			approvedAt
			deletedAt
			createdAt
			updatedAt
			accessToken
		}
	}
`;

export const LOGIN = gql`
	mutation Login($input: LoginInput!) {
		login(input: $input) {
			_id
			memberType
			memberStatus
			memberAuthType
			memberEmail
			memberFullName
			memberPhone
			memberImage
			memberDesc
			memberVerified
			memberStoreName
			memberStoreLogo
			memberStoreDesc
			memberProducts
			memberSales
			memberOrders
			memberReviews
			memberLikes
			memberViews
			approvedAt
			deletedAt
			createdAt
			updatedAt
			accessToken
		}
	}
`;

export const UPDATE_MEMBER = gql`
	mutation UpdateMember($input: MemberUpdate!) {
		updateMember(input: $input) {
			_id
			memberType
			memberStatus
			memberAuthType
			memberEmail
			memberFullName
			memberPhone
			memberImage
			memberDesc
			memberVerified
			memberStoreName
			memberStoreLogo
			memberStoreDesc
			memberProducts
			memberSales
			memberOrders
			memberReviews
			memberLikes
			memberViews
			approvedAt
			deletedAt
			createdAt
			updatedAt
			accessToken
		}
	}
`;

export const CHANGE_PASSWORD = gql`
	mutation ChangePassword($input: ChangePasswordInput!) {
		changePassword(input: $input) {
			_id
			accessToken
		}
	}
`;

/**************************
 *        UPLOADER        *
 *************************/

export const IMAGE_UPLOADER = gql`
	mutation ImageUploader($file: Upload!, $target: String!) {
		imageUploader(file: $file, target: $target)
	}
`;

export const IMAGES_UPLOADER = gql`
	mutation ImagesUploader($files: [Upload!]!, $target: String!) {
		imagesUploader(files: $files, target: $target)
	}
`;

/**************************
 *         PRODUCT        *
 *************************/

export const LIKE_TARGET_PRODUCT = gql`
	mutation LikeTargetProduct($input: String!) {
		likeTargetProduct(productId: $input) {
			_id
			productLikes
			meLiked {
				memberId
				likeRefId
				myFavorite
			}
		}
	}
`;

/**************************
 *         SELLER         *
 *************************/

export const CREATE_PRODUCT = gql`
	mutation CreateProduct($input: ProductInput!) {
		createProduct(input: $input) {
			_id
			productTitle
			productStatus
		}
	}
`;

export const UPDATE_PRODUCT = gql`
	mutation UpdateProduct($input: ProductUpdate!) {
		updateProduct(input: $input) {
			_id
			productTitle
			productStatus
			productStock
			productPrice
			productSalePrice
		}
	}
`;

/**************************
 *          ORDER         *
 *************************/

export const CREATE_ORDER = gql`
	mutation CreateOrder($input: OrderInput!) {
		createOrder(input: $input) {
			orderGroupCode
			groupTotal
			paymentUrl
			orders {
				_id
				orderCode
				orderTotal
			}
		}
	}
`;

/** the server asks the payment provider what really happened, the page only shows the answer **/
export const CONFIRM_PAYMENT = gql`
	mutation ConfirmPayment($input: String!) {
		confirmPayment(orderGroupCode: $input) {
			orderGroupCode
			groupTotal
			paymentUrl
			createdAt
			orders {
				${ORDER_FIELDS}
			}
		}
	}
`;

export const CANCEL_ORDER = gql`
	mutation CancelOrder($input: String!) {
		cancelOrder(orderId: $input) {
			_id
			orderCode
			orderStatus
			paymentStatus
		}
	}
`;

export const UPDATE_ORDER_BY_SELLER = gql`
	mutation UpdateOrderBySeller($input: OrderUpdate!) {
		updateOrderBySeller(input: $input) {
			_id
			orderCode
			orderStatus
			paymentStatus
			orderActivities {
				activityStatus
				activityText
				createdAt
			}
		}
	}
`;

/**************************
 *    ACCOUNT RECOVERY    *
 *************************/

export const FORGOT_PASSWORD = gql`
	mutation ForgotPassword($input: ForgotPasswordInput!) {
		forgotPassword(input: $input)
	}
`;

export const RESET_PASSWORD = gql`
	mutation ResetPassword($input: ResetPasswordInput!) {
		resetPassword(input: $input) {
			_id
			memberEmail
			memberVerified
			accessToken
		}
	}
`;

export const SEND_VERIFY_EMAIL = gql`
	mutation SendVerifyEmail {
		sendVerifyEmail
	}
`;

export const VERIFY_EMAIL = gql`
	mutation VerifyEmail($input: VerifyEmailInput!) {
		verifyEmail(input: $input) {
			_id
			memberVerified
			accessToken
		}
	}
`;

/**************************
 *       NEWSLETTER       *
 *************************/

export const SUBSCRIBE_NEWSLETTER = gql`
	mutation SubscribeNewsletter($input: NewsletterInput!) {
		subscribeNewsletter(input: $input) {
			_id
			newsletterEmail
			couponCode
			createdAt
		}
	}
`;

/**************************
 *   ADDRESS AND CARDS    *
 *************************/

const MEMBER_PRIVATE_FIELDS = `
	_id
	memberBillingAddress {
		${ADDRESS_FIELDS}
	}
	memberShippingAddress {
		${ADDRESS_FIELDS}
	}
`;

export const UPDATE_MEMBER_ADDRESS = gql`
	mutation UpdateMemberAddress($input: MemberAddressInput!) {
		updateMemberAddress(input: $input) {
			${MEMBER_PRIVATE_FIELDS}
		}
	}
`;

export const REMOVE_MEMBER_CARD = gql`
	mutation RemoveMemberCard($input: String!) {
		removeMemberCard(cardId: $input) {
			_id
			cardBrand
			cardLast4
			cardName
			cardExpiry
		}
	}
`;

/**************************
 *         REVIEW         *
 *************************/

export const CREATE_REVIEW = gql`
	mutation CreateReview($input: ReviewInput!) {
		createReview(input: $input) {
			_id
			reviewRating
			reviewContent
			productId
			orderId
			createdAt
		}
	}
`;

export const UPDATE_REVIEW = gql`
	mutation UpdateReview($input: ReviewUpdate!) {
		updateReview(input: $input) {
			_id
			reviewRating
			reviewContent
			productId
			orderId
			updatedAt
		}
	}
`;

/**************************
 *      BOARD-ARTICLE      *
 *************************/

export const LIKE_TARGET_BOARD_ARTICLE = gql`
	mutation LikeTargetBoardArticle($input: String!) {
		likeTargetBoardArticle(articleId: $input) {
			_id
			articleLikes
			meLiked {
				memberId
				likeRefId
				myFavorite
			}
		}
	}
`;

/**************************
 *         COMMENT         *
 *************************/

export const CREATE_COMMENT = gql`
	mutation CreateComment($input: CommentInput!) {
		createComment(input: $input) {
			_id
			commentContent
			commentRefId
			createdAt
		}
	}
`;

export const UPDATE_COMMENT = gql`
	mutation UpdateComment($input: CommentUpdate!) {
		updateComment(input: $input) {
			_id
			commentStatus
			commentContent
		}
	}
`;

/**************************
 *         INQUIRY         *
 *************************/

export const CREATE_INQUIRY = gql`
	mutation CreateInquiry($input: InquiryInput!) {
		createInquiry(input: $input) {
			_id
			inquiryStatus
			createdAt
		}
	}
`;

/**************************
 *      SELLER REVIEW      *
 *************************/

export const REPLY_REVIEW_BY_SELLER = gql`
	mutation ReplyReviewBySeller($input: ReviewReplyInput!) {
		replyReviewBySeller(input: $input) {
			_id
			reviewReply
			repliedAt
		}
	}
`;

/**************************
 *         FOLLOW         *
 *************************/

export const SUBSCRIBE = gql`
	mutation Subscribe($input: String!) {
		subscribe(input: $input) {
			_id
			memberFollowers
			meFollowed {
				followingId
				followerId
				myFollowing
			}
		}
	}
`;

export const UNSUBSCRIBE = gql`
	mutation Unsubscribe($input: String!) {
		unsubscribe(input: $input) {
			_id
			memberFollowers
			meFollowed {
				followingId
				followerId
				myFollowing
			}
		}
	}
`;

/**************************
 *  ALERT, NOTIFICATION   *
 *************************/

export const CREATE_ALERT = gql`
	mutation CreateAlert($input: AlertInput!) {
		createAlert(input: $input) {
			_id
			alertType
			alertPrice
			productId
		}
	}
`;

export const REMOVE_ALERT = gql`
	mutation RemoveAlert($input: String!) {
		removeAlert(alertId: $input) {
			_id
		}
	}
`;

export const READ_MY_NOTIFICATIONS = gql`
	mutation ReadMyNotifications {
		readMyNotifications
	}
`;

/**************************
 *       ASSISTANT        *
 *************************/

export const ASK_ASSISTANT = gql`
	mutation AskAssistant($input: AssistantInput!) {
		askAssistant(input: $input) {
			reply
			products {
				${PRODUCT_CARD_FIELDS}
			}
		}
	}
`;
