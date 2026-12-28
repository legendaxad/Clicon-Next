import { gql } from '@apollo/client';
import { ARTICLE_FIELDS, ORDER_FIELDS, REVIEW_FIELDS } from '../user/query';

/**************************
 *         MEMBER         *
 *************************/

export const GET_ALL_MEMBERS_BY_ADMIN = gql`
	query GetAllMembersByAdmin($input: MembersInquiry!) {
		getAllMembersByAdmin(input: $input) {
			list {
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
			metaCounter {
				total
			}
		}
	}
`;

/**************************
 *        STATISTIC        *
 *************************/

export const GET_ADMIN_DASHBOARD = gql`
	query GetAdminDashboard($input: StatisticInput!) {
		getAdminDashboard(input: $input) {
			days
			revenue
			revenueChange
			orders
			ordersChange
			averageOrder
			products
			lowStockProducts
			reviews
			averageRating
			buyers
			newBuyers
			sellers
			pendingSellers
			newInquiries
			notRepliedReviews
			daily {
				date
				revenue
				orders
			}
			statusCounts {
				key
				count
				amount
			}
			paymentCounts {
				key
				count
				amount
			}
			categoryShare {
				key
				count
				amount
			}
			topProducts {
				_id
				productTitle
				productImage
				sold
				revenue
			}
			lowStockList {
				_id
				productTitle
				productImage
				productStock
			}
			topSellers {
				_id
				memberStoreName
				memberImage
				orders
				revenue
			}
			customers
			returningCustomers
			outOfStockProducts
			topCustomers {
				_id
				memberFullName
				memberImage
				orders
				revenue
			}
			recentOrders {
				_id
				orderCode
				orderStatus
				paymentStatus
				buyerName
				items
				orderTotal
				createdAt
			}
		}
	}
`;

/**************************
 *         PRODUCT        *
 *************************/

export const GET_ALL_PRODUCTS_BY_ADMIN = gql`
	query GetAllProductsByAdmin($input: AllProductsInquiry!) {
		getAllProductsByAdmin(input: $input) {
			list {
				_id
				productStatus
				productTitle
				productSku
				productBrand
				productPrice
				productSalePrice
				productStock
				productImages
				productLabel
				productViews
				productLikes
				productSold
				productRating
				productReviews
				productRank
				createdAt
				memberData {
					_id
					memberFullName
					memberStoreName
					memberStoreLogo
				}
				categoryData {
					_id
					categoryName
				}
			}
			metaCounter {
				total
			}
		}
	}
`;

/**************************
 *          ORDER         *
 *************************/

export const GET_ALL_ORDERS_BY_ADMIN = gql`
	query GetAllOrdersByAdmin($input: OrdersInquiry!) {
		getAllOrdersByAdmin(input: $input) {
			list {
				${ORDER_FIELDS}
				memberData {
					_id
					memberFullName
					memberEmail
					memberImage
				}
			}
			metaCounter {
				total
			}
		}
	}
`;

/**************************
 *        CATEGORY        *
 *************************/

export const GET_ALL_CATEGORIES_BY_ADMIN = gql`
	query GetAllCategoriesByAdmin($input: CategoriesInquiry!) {
		getAllCategoriesByAdmin(input: $input) {
			_id
			categoryName
			categorySlug
			categoryStatus
			categoryImage
			categoryDesc
			categoryParentId
			categoryOrder
			categoryProducts
			createdAt
			updatedAt
		}
	}
`;

/**************************
 *          BRAND         *
 *************************/

export const GET_ALL_BRANDS_BY_ADMIN = gql`
	query GetAllBrandsByAdmin {
		getAllBrandsByAdmin {
			_id
			brandName
			brandStatus
			brandLogo
			brandDesc
			brandFeatured
			brandOrder
			brandProducts
		}
	}
`;

/**************************
 *         COUPON         *
 *************************/

export const GET_ALL_COUPONS_BY_ADMIN = gql`
	query GetAllCouponsByAdmin($input: CouponsInquiry!) {
		getAllCouponsByAdmin(input: $input) {
			list {
				_id
				couponCode
				couponStatus
				couponType
				couponValue
				couponMinAmount
				couponMaxUses
				couponUsed
				couponDesc
				couponExpiresAt
				memberId
				createdAt
				updatedAt
			}
			metaCounter {
				total
			}
		}
	}
`;

/**************************
 *         REVIEW         *
 *************************/

export const GET_ALL_REVIEWS_BY_ADMIN = gql`
	query GetAllReviewsByAdmin($input: AllReviewsInquiry!) {
		getAllReviewsByAdmin(input: $input) {
			list {
				${REVIEW_FIELDS}
				memberData {
					_id
					memberFullName
					memberImage
				}
				productData {
					_id
					productTitle
					productImages
				}
				sellerData {
					_id
					memberStoreName
				}
			}
			metaCounter {
				total
			}
		}
	}
`;

/**************************
 *      BOARD-ARTICLE      *
 *************************/

export const GET_ALL_BOARD_ARTICLES_BY_ADMIN = gql`
	query GetAllBoardArticlesByAdmin($input: AllBoardArticlesInquiry!) {
		getAllBoardArticlesByAdmin(input: $input) {
			list {
				${ARTICLE_FIELDS}
				articleContent
			}
			metaCounter {
				total
			}
		}
	}
`;

/**************************
 *         INQUIRY        *
 *************************/

export const GET_ALL_INQUIRIES_BY_ADMIN = gql`
	query GetAllInquiriesByAdmin($input: AllInquiriesInquiry!) {
		getAllInquiriesByAdmin(input: $input) {
			list {
				_id
				inquiryStatus
				inquiryName
				inquiryEmail
				inquirySubject
				inquiryMessage
				memberId
				createdAt
			}
			metaCounter {
				total
			}
		}
	}
`;

/**************************
 *       NEWSLETTER       *
 *************************/

export const GET_ALL_NEWSLETTERS_BY_ADMIN = gql`
	query GetAllNewslettersByAdmin($input: OrdinaryInquiry!) {
		getAllNewslettersByAdmin(input: $input) {
			list {
				_id
				newsletterEmail
				couponCode
				memberId
				createdAt
			}
			metaCounter {
				total
			}
		}
	}
`;
