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
