import { JwtPayload } from 'jwt-decode';

/** must match AuthService.createToken payload in clicon-api **/
export interface CustomJwtPayload extends JwtPayload {
	_id: string;
	memberType: string;
	memberStatus: string;
	memberAuthType: string;
	memberEmail: string;
	memberFullName: string;
	memberPhone?: string;
	memberImage?: string;
	memberVerified: boolean;
	memberStoreName?: string;
	memberStoreLogo?: string;
}
