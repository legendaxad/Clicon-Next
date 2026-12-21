import { gql } from '@apollo/client';

/**************************
 *         MEMBER         *
 *************************/

export const GET_MY_PROFILE = gql`
	query GetMyProfile {
		getMyProfile {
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

export const GET_MEMBER = gql`
	query GetMember($input: String!) {
		getMember(memberId: $input) {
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
 *        CATEGORY        *
 *************************/

export const GET_CATEGORIES = gql`
	query GetCategories {
		getCategories {
			_id
			categoryName
			categorySlug
			categoryStatus
			categoryImage
			categoryParentId
			categoryOrder
			categoryProducts
		}
	}
`;

/**************************
 *         PRODUCT        *
 *************************/

const PRODUCT_CARD_FIELDS = `
	_id
	productStatus
	productTitle
	productSlug
	productSku
	productBrand
	productCategoryId
	productPrice
	productSalePrice
	productStock
	productImages
	productTags
	productLabel
	productDealEndsAt
	productViews
	productLikes
	productSold
	productReviews
	productRating
	productRank
	productOptions {
		optionGroup
		optionValue
		optionHex
		optionPriceDelta
		optionStock
	}
	memberId
	createdAt
	updatedAt
	memberData {
		_id
		memberFullName
		memberStoreName
		memberStoreLogo
	}
	categoryData {
		_id
		categoryName
		categorySlug
	}
	meLiked {
		memberId
		likeRefId
		myFavorite
	}
`;

export const GET_PRODUCTS = gql`
	query GetProducts($input: ProductsInquiry!) {
		getProducts(input: $input) {
			list {
				${PRODUCT_CARD_FIELDS}
			}
			metaCounter {
				total
			}
		}
	}
`;

export const GET_PRODUCT = gql`
	query GetProduct($input: String!) {
		getProduct(productId: $input) {
			${PRODUCT_CARD_FIELDS}
			productDesc
			productSpecs {
				specName
				specValue
			}
		}
	}
`;

export const GET_PRODUCTS_BY_IDS = gql`
	query GetProductsByIds($input: [String!]!) {
		getProductsByIds(productIds: $input) {
			${PRODUCT_CARD_FIELDS}
			productSpecs {
				specName
				specValue
			}
		}
	}
`;

export const GET_SEARCH_SUGGESTIONS = gql`
	query GetSearchSuggestions($text: String!) {
		getSearchSuggestions(text: $text) {
			_id
			productTitle
			productBrand
			productImage
			productPrice
			productSalePrice
		}
	}
`;

export const GET_CURRENCY_RATES = gql`
	query GetCurrencyRates {
		getCurrencyRates {
			currencyCode
			currencySymbol
			currencyRate
		}
	}
`;

export const GET_FAVORITES = gql`
	query GetFavorites($input: OrdinaryInquiry!) {
		getFavorites(input: $input) {
			list {
				${PRODUCT_CARD_FIELDS}
			}
			metaCounter {
				total
			}
		}
	}
`;

export const GET_VISITED = gql`
	query GetVisited($input: OrdinaryInquiry!) {
		getVisited(input: $input) {
			list {
				${PRODUCT_CARD_FIELDS}
			}
			metaCounter {
				total
			}
		}
	}
`;

/**************************
 *         SELLER         *
 *************************/

export const GET_SELLER_PRODUCTS = gql`
	query GetSellerProducts($input: SellerProductsInquiry!) {
		getSellerProducts(input: $input) {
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
				createdAt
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

export const GET_SELLER_PRODUCT = gql`
	query GetSellerProduct($input: String!) {
		getSellerProduct(productId: $input) {
			_id
			productStatus
			productTitle
			productSku
			productBrand
			productCategoryId
			productPrice
			productSalePrice
			productStock
			productImages
			productDesc
			productTags
			productLabel
			productDealEndsAt
			productSpecs {
				specName
				specValue
			}
			productOptions {
				optionGroup
				optionValue
				optionHex
				optionPriceDelta
				optionStock
			}
		}
	}
`;

/**************************
 *          ORDER         *
 *************************/

const ORDER_FIELDS = `
	_id
	orderCode
	orderGroupCode
	orderStatus
	paymentMethod
	paymentStatus
	orderPaymentCard
	orderSubtotal
	orderDiscount
	orderShipping
	orderTotal
	orderCoupon
	orderNote
	expectedAt
	deliveredAt
	cancelledAt
	memberId
	sellerId
	createdAt
	updatedAt
	orderItems {
		productId
		itemTitle
		itemImage
		itemSku
		itemPrice
		itemQuantity
		itemOptions {
			optionGroup
			optionValue
		}
	}
	orderAddress {
		firstName
		lastName
		companyName
		address
		country
		region
		city
		zipCode
		email
		phone
	}
	orderActivities {
		activityStatus
		activityText
		createdAt
	}
	sellerData {
		_id
		memberStoreName
		memberStoreLogo
		memberImage
	}
`;

export const GET_CART_SUMMARY = gql`
	query GetCartSummary($input: CartInput!) {
		getCartSummary(input: $input) {
			subtotal
			discount
			shipping
			total
			sellerCount
			couponCode
			couponProblem
			lines {
				productId
				itemTitle
				itemImage
				itemPrice
				itemRegularPrice
				itemQuantity
				itemStock
				sellerId
				sellerName
				available
				problem
				itemOptions {
					optionGroup
					optionValue
				}
			}
		}
	}
`;

export const GET_ORDER_GROUP = gql`
	query GetOrderGroup($input: String!) {
		getOrderGroup(orderGroupCode: $input) {
			orderGroupCode
			groupTotal
			createdAt
			orders {
				${ORDER_FIELDS}
			}
		}
	}
`;

export const TRACK_ORDER = gql`
	query TrackOrder($input: TrackOrderInput!) {
		trackOrder(input: $input) {
			orderGroupCode
			groupTotal
			createdAt
			orders {
				${ORDER_FIELDS}
			}
		}
	}
`;

export const GET_MY_ORDERS = gql`
	query GetMyOrders($input: OrdersInquiry!) {
		getMyOrders(input: $input) {
			list {
				${ORDER_FIELDS}
			}
			metaCounter {
				total
			}
		}
	}
`;

export const GET_SELLER_ORDERS = gql`
	query GetSellerOrders($input: OrdersInquiry!) {
		getSellerOrders(input: $input) {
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
