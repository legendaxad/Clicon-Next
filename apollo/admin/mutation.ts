import { gql } from '@apollo/client';

/**************************
 *         MEMBER         *
 *************************/

export const UPDATE_MEMBER_BY_ADMIN = gql`
	mutation UpdateMemberByAdmin($input: MemberUpdateByAdmin!) {
		updateMemberByAdmin(input: $input) {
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
		}
	}
`;

/**************************
 *         PRODUCT        *
 *************************/

export const UPDATE_PRODUCT_BY_ADMIN = gql`
	mutation UpdateProductByAdmin($input: ProductUpdateByAdmin!) {
		updateProductByAdmin(input: $input) {
			_id
			productStatus
			productLabel
			productRank
		}
	}
`;

export const REMOVE_PRODUCT_BY_ADMIN = gql`
	mutation RemoveProductByAdmin($input: String!) {
		removeProductByAdmin(productId: $input) {
			_id
		}
	}
`;

/**************************
 *          ORDER         *
 *************************/

export const UPDATE_ORDER_BY_ADMIN = gql`
	mutation UpdateOrderByAdmin($input: OrderUpdateByAdmin!) {
		updateOrderByAdmin(input: $input) {
			_id
			orderCode
			orderStatus
			paymentStatus
		}
	}
`;

/**************************
 *        CATEGORY        *
 *************************/

export const CREATE_CATEGORY_BY_ADMIN = gql`
	mutation CreateCategoryByAdmin($input: CategoryInput!) {
		createCategoryByAdmin(input: $input) {
			_id
			categoryName
			categorySlug
		}
	}
`;

export const UPDATE_CATEGORY_BY_ADMIN = gql`
	mutation UpdateCategoryByAdmin($input: CategoryUpdate!) {
		updateCategoryByAdmin(input: $input) {
			_id
			categoryName
			categoryStatus
		}
	}
`;

/**************************
 *          BRAND         *
 *************************/

export const CREATE_BRAND_BY_ADMIN = gql`
	mutation CreateBrandByAdmin($input: BrandInput!) {
		createBrandByAdmin(input: $input) {
			_id
			brandName
		}
	}
`;

export const UPDATE_BRAND_BY_ADMIN = gql`
	mutation UpdateBrandByAdmin($input: BrandUpdate!) {
		updateBrandByAdmin(input: $input) {
			_id
			brandName
			brandStatus
		}
	}
`;

export const REMOVE_BRAND_BY_ADMIN = gql`
	mutation RemoveBrandByAdmin($input: String!) {
		removeBrandByAdmin(brandId: $input) {
			_id
			brandName
		}
	}
`;

/**************************
 *         COUPON         *
 *************************/

export const CREATE_COUPON_BY_ADMIN = gql`
	mutation CreateCouponByAdmin($input: CouponInput!) {
		createCouponByAdmin(input: $input) {
			_id
			couponCode
		}
	}
`;

export const UPDATE_COUPON_BY_ADMIN = gql`
	mutation UpdateCouponByAdmin($input: CouponUpdate!) {
		updateCouponByAdmin(input: $input) {
			_id
			couponCode
			couponStatus
		}
	}
`;

/**************************
 *         REVIEW         *
 *************************/

export const UPDATE_REVIEW_BY_ADMIN = gql`
	mutation UpdateReviewByAdmin($input: ReviewUpdateByAdmin!) {
		updateReviewByAdmin(input: $input) {
			_id
			reviewStatus
		}
	}
`;

/**************************
 *      BOARD-ARTICLE      *
 *************************/

export const CREATE_BOARD_ARTICLE = gql`
	mutation CreateBoardArticle($input: BoardArticleInput!) {
		createBoardArticle(input: $input) {
			_id
			articleTitle
		}
	}
`;

export const UPDATE_BOARD_ARTICLE_BY_ADMIN = gql`
	mutation UpdateBoardArticleByAdmin($input: BoardArticleUpdate!) {
		updateBoardArticleByAdmin(input: $input) {
			_id
			articleTitle
			articleStatus
		}
	}
`;

export const REMOVE_BOARD_ARTICLE_BY_ADMIN = gql`
	mutation RemoveBoardArticleByAdmin($input: String!) {
		removeBoardArticleByAdmin(articleId: $input) {
			_id
		}
	}
`;

/**************************
 *         INQUIRY        *
 *************************/

export const UPDATE_INQUIRY_BY_ADMIN = gql`
	mutation UpdateInquiryByAdmin($input: InquiryUpdateByAdmin!) {
		updateInquiryByAdmin(input: $input) {
			_id
			inquiryStatus
		}
	}
`;
