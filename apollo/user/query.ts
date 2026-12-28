import { gql } from '@apollo/client';

/**************************
 *         MEMBER         *
 *************************/

export const ADDRESS_FIELDS = `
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
`;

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
			memberBillingAddress {
				${ADDRESS_FIELDS}
			}
			memberShippingAddress {
				${ADDRESS_FIELDS}
			}
			memberPoints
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
			memberFollowers
			memberFollowings
			approvedAt
			deletedAt
			createdAt
			updatedAt
			meFollowed {
				followingId
				followerId
				myFollowing
			}
		}
	}
`;

/** follow state of one store: used by the Follow button everywhere **/
export const GET_STORE_FOLLOW = gql`
	query GetStoreFollow($input: String!) {
		getMember(memberId: $input) {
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

export const PRODUCT_CARD_FIELDS = `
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
		memberFollowers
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

/** how many products every filter would leave, counted from the real catalog **/
export const GET_PRODUCT_FACETS = gql`
	query GetProductFacets($input: PISearch!) {
		getProductFacets(input: $input) {
			categories {
				key
				name
				count
			}
			brands {
				key
				count
			}
			tags {
				key
				count
			}
			ratings {
				key
				count
			}
			minPrice
			maxPrice
			inStock
			onSale
		}
	}
`;

export const GET_RECOMMENDED_PRODUCTS = gql`
	query GetRecommendedProducts($input: RecommendInquiry!) {
		getRecommendedProducts(input: $input) {
			personal
			list {
				${PRODUCT_CARD_FIELDS}
			}
		}
	}
`;

export const GET_BOUGHT_TOGETHER = gql`
	query GetBoughtTogether($input: String!) {
		getBoughtTogether(productId: $input) {
			${PRODUCT_CARD_FIELDS}
		}
	}
`;

export const GET_BRANDS = gql`
	query GetBrands {
		getBrands {
			_id
			brandName
			brandLogo
			brandDesc
			brandFeatured
			brandProducts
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

export const ORDER_FIELDS = `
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
	orderPoints
	orderPointsDiscount
	shippingMethod
	paidAt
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
			shippingMethod
			shippingOptions {
				shippingMethod
				shippingFee
				shippingFreeFrom
				shippingDays
				expectedAt
			}
			pointsUsable
			pointsUsed
			pointsDiscount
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
			paymentUrl
			createdAt
			orders {
				${ORDER_FIELDS}
			}
		}
	}
`;

/** a payment method is only offered when the server says it is connected **/
export const GET_PAYMENT_OPTIONS = gql`
	query GetPaymentOptions {
		getPaymentOptions {
			paymentMethod
			paymentAvailable
		}
	}
`;

export const GET_MY_CARDS = gql`
	query GetMyCards {
		getMyCards {
			_id
			cardBrand
			cardLast4
			cardName
			cardExpiry
		}
	}
`;

export const GET_MY_POINTS = gql`
	query GetMyPoints($input: OrdinaryInquiry!) {
		getMyPoints(input: $input) {
			memberPoints
			pointsValue
			list {
				_id
				pointType
				pointAmount
				orderId
				orderCode
				createdAt
			}
			metaCounter {
				total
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

export const GET_MY_ORDER_STATS = gql`
	query GetMyOrderStats {
		getMyOrderStats {
			totalOrders
			pendingOrders
			completedOrders
			cancelledOrders
		}
	}
`;

export const GET_ORDER = gql`
	query GetOrder($input: String!) {
		getOrder(orderId: $input) {
			${ORDER_FIELDS}
		}
	}
`;

/**************************
 *         REVIEW         *
 *************************/

export const REVIEW_FIELDS = `
	_id
	reviewStatus
	reviewRating
	reviewContent
	reviewReply
	repliedAt
	productId
	orderId
	memberId
	sellerId
	createdAt
	updatedAt
`;

export const GET_PRODUCT_REVIEWS = gql`
	query GetProductReviews($input: ReviewsInquiry!) {
		getProductReviews(input: $input) {
			list {
				${REVIEW_FIELDS}
				memberData {
					_id
					memberFullName
					memberImage
				}
			}
			metaCounter {
				total
			}
			averageRating
			ratingCounts {
				rating
				count
			}
		}
	}
`;

export const GET_LATEST_REVIEWS = gql`
	query GetLatestReviews($input: Int!) {
		getLatestReviews(limit: $input) {
			_id
			reviewRating
			reviewContent
			productId
			createdAt
			memberData {
				_id
				memberFullName
			}
			productData {
				_id
				productTitle
				productImages
			}
		}
	}
`;

export const GET_MY_REVIEWS = gql`
	query GetMyReviews($orderId: String) {
		getMyReviews(orderId: $orderId) {
			${REVIEW_FIELDS}
		}
	}
`;

/**************************
 *      BOARD-ARTICLE      *
 *************************/

export const ARTICLE_FIELDS = `
	_id
	articleCategory
	articleStatus
	articleTitle
	articleSummary
	articleImage
	articleTags
	articleViews
	articleLikes
	articleComments
	memberId
	createdAt
	updatedAt
	memberData {
		_id
		memberFullName
		memberImage
	}
`;

export const GET_BOARD_ARTICLES = gql`
	query GetBoardArticles($input: BoardArticlesInquiry!) {
		getBoardArticles(input: $input) {
			list {
				${ARTICLE_FIELDS}
				meLiked {
					memberId
					likeRefId
					myFavorite
				}
			}
			metaCounter {
				total
			}
		}
	}
`;

export const GET_BOARD_ARTICLE = gql`
	query GetBoardArticle($input: String!) {
		getBoardArticle(articleId: $input) {
			${ARTICLE_FIELDS}
			articleContent
			meLiked {
				memberId
				likeRefId
				myFavorite
			}
		}
	}
`;

export const GET_ARTICLE_CATEGORY_COUNTS = gql`
	query GetArticleCategoryCounts {
		getArticleCategoryCounts {
			articleCategory
			count
		}
	}
`;

/**************************
 *         COMMENT         *
 *************************/

export const GET_COMMENTS = gql`
	query GetComments($input: CommentsInquiry!) {
		getComments(input: $input) {
			list {
				_id
				commentStatus
				commentGroup
				commentContent
				commentRefId
				memberId
				createdAt
				updatedAt
				memberData {
					_id
					memberFullName
					memberImage
				}
			}
			metaCounter {
				total
			}
		}
	}
`;

export const GET_SELLER_DASHBOARD = gql`
	query GetSellerDashboard($input: StatisticInput!) {
		getSellerDashboard(input: $input) {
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
			followers
			newFollowers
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
 *      SELLER REVIEW      *
 *************************/

export const GET_SELLER_REVIEWS = gql`
	query GetSellerReviews($input: SellerReviewsInquiry!) {
		getSellerReviews(input: $input) {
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
			}
			metaCounter {
				total
			}
		}
	}
`;

/**************************
 *         FOLLOW         *
 *************************/

export const GET_MY_FOLLOWINGS = gql`
	query GetMyFollowings($input: FollowInquiry!) {
		getMyFollowings(input: $input) {
			list {
				_id
				followingId
				followerId
				createdAt
				followingData {
					_id
					memberFullName
					memberStoreName
					memberStoreLogo
					memberStoreDesc
					memberProducts
					memberSales
					memberReviews
					memberFollowers
					createdAt
				}
				followingProducts {
					${PRODUCT_CARD_FIELDS}
				}
			}
			metaCounter {
				total
			}
		}
	}
`;

export const GET_MY_FOLLOWERS = gql`
	query GetMyFollowers($input: FollowInquiry!) {
		getMyFollowers(input: $input) {
			list {
				_id
				followingId
				followerId
				createdAt
				followerData {
					_id
					memberFullName
					memberImage
					memberVerified
					memberOrders
					memberReviews
					memberFollowings
					createdAt
				}
			}
			metaCounter {
				total
			}
		}
	}
`;

export const GET_MY_FOLLOWER_STATS = gql`
	query GetMyFollowerStats($input: StatisticInput!) {
		getMyFollowerStats(input: $input) {
			days
			followers
			newFollowers
			followersChange
			daily {
				date
				count
			}
		}
	}
`;

/**************************
 *  ALERT, NOTIFICATION   *
 *************************/

export const GET_MY_ALERTS = gql`
	query GetMyAlerts {
		getMyAlerts {
			_id
			alertType
			alertPrice
			productId
			createdAt
			productData {
				_id
				productTitle
				productBrand
				productImages
				productPrice
				productSalePrice
				productStock
			}
		}
	}
`;

export const GET_MY_NOTIFICATIONS = gql`
	query GetMyNotifications($input: OrdinaryInquiry!) {
		getMyNotifications(input: $input) {
			list {
				_id
				notificationType
				notificationStatus
				notificationTitle
				notificationImage
				notificationPrice
				orderStatus
				productId
				orderId
				createdAt
			}
			metaCounter {
				total
			}
			waitCounter {
				total
			}
		}
	}
`;

/**************************
 *       ASSISTANT        *
 *************************/

export const GET_ASSISTANT_STATUS = gql`
	query GetAssistantStatus {
		getAssistantStatus {
			enabled
		}
	}
`;
