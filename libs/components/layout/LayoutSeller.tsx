import type { ComponentType } from 'react';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import PanelFrame from '../panel/PanelFrame';
import { sellerMenu } from '../seller/SellerMenuList';
import { getJwtToken, updateUserInfo } from '../../auth';
import { userVar } from '../../../apollo/store';
import { MemberType } from '../../enums/member.enum';

const withSellerLayout = (Component: ComponentType, title: string = 'Dashboard') => {
	return (props: object) => {
		const router = useRouter();
		const user = useReactiveVar(userVar);
		const [loading, setLoading] = useState(true);

		/** LIFECYCLES **/
		useEffect(() => {
			const jwt = getJwtToken();
			if (jwt) updateUserInfo(jwt);
			setLoading(false);
		}, []);

		useEffect(() => {
			if (!loading && user.memberType !== MemberType.SELLER) {
				router.push('/account/join').then();
			}
		}, [loading, user, router]);

		if (!user || user?.memberType !== MemberType.SELLER) return null;

		return (
			<PanelFrame title={title} roleLabel={'Seller Center'} menu={sellerMenu}>
				<Component {...props} />
			</PanelFrame>
		);
	};
};

export default withSellerLayout;
