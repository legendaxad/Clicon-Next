import { gql } from '@apollo/client';

/** graphql-ws: these go through the websocket link in apollo/client.ts **/

export const LIVE_ACTIVITY = gql`
	subscription LiveActivity {
		liveActivity {
			productId
			productTitle
			productImage
			buyerName
			buyerCity
			createdAt
		}
	}
`;

export const PRODUCT_STOCK_CHANGED = gql`
	subscription ProductStockChanged($input: String!) {
		productStockChanged(productId: $input) {
			_id
			productStock
			productSold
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

export const ORDER_STATUS_CHANGED = gql`
	subscription OrderStatusChanged {
		orderStatusChanged {
			_id
			orderCode
			orderGroupCode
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

export const SELLER_ORDER_ARRIVED = gql`
	subscription SellerOrderArrived {
		sellerOrderArrived {
			_id
			orderCode
			orderTotal
			orderItems {
				itemTitle
				itemQuantity
			}
		}
	}
`;

export const STORE_FOLLOWERS_CHANGED = gql`
	subscription StoreFollowersChanged($input: String!) {
		storeFollowersChanged(storeId: $input) {
			_id
			memberFollowers
		}
	}
`;
