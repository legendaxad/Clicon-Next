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
