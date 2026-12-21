import React from 'react';
import type { NextPage } from 'next';
import withAdminLayout from '../../../libs/components/layout/LayoutAdmin';
import MembersPanel from '../../../libs/components/admin/members/MembersPanel';

const AdminSellers: NextPage = () => {
	return <MembersPanel sellerView={true} />;
};

export default withAdminLayout(AdminSellers, 'Sellers');
