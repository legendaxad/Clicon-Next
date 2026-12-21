import { gql } from '@apollo/client';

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
			orders {
				_id
				orderCode
				orderTotal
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
