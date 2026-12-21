import React from 'react';
import type { NextPage } from 'next';
import withAdminLayout from '../../../libs/components/layout/LayoutAdmin';
import MembersPanel from '../../../libs/components/admin/members/MembersPanel';

const AdminMembers: NextPage = () => {
	return <MembersPanel sellerView={false} />;
};

export default withAdminLayout(AdminMembers, 'Members');
