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
