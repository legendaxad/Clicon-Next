import { gql } from '@apollo/client';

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
		}
	}
`;
