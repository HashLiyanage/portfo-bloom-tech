type LoginRequest = {
  email: string;
  password: string;
  fcm_token?: string;
};

type RegisterDeliveryAddress = {
  fullName: string;
  icName: string;
  postCode: string;
  state: string;
  address1: string;
  address2?: string;
  phone: string;
  fax?: string;
  companyName?: string;
  branchName?: string;
};

type RegisterRequest = {
  name?: string;
  fullName?: string;
  icName?: string;
  classification?: "individual" | "corporate";
  postCode?: string;
  state?: string;
  address1?: string;
  address2?: string;
  phone?: string;
  fax?: string;
  companyName?: string;
  branchName?: string;
  email: string;
  password: string;
  agreedTerms?: boolean;
  deliveryAddresses?: RegisterDeliveryAddress[];
  fcm_token?: string;
};
type LoginResponse = {
  success: boolean;
  token: string;
  data: ILoginUserData;
  message: string;
  subscription?: {
    active: boolean;
    status: string;
    expiry_date: string;
    valid_until: string;
    expired: boolean;
    payment_required: boolean;
  };
  user?: ILoginUserData;
  userData?: ILoginUserData;
  id?: number;
  email?: string;
  name?: string;
  is_active?: number;
  user_type_id?: number;
  admin?: boolean;
  isAdmin?: boolean;
  subscription_bypassed?: boolean;
  admin_bypass?: boolean;
  subscription_expiry_date?: string;
  subscription_active?: boolean;
  subscription_expired?: boolean;
  payment_required?: boolean;
};

type ChangePasswordRequest = {
  old_password: string;
  new_password: string;
};

type ChangePasswordResponse = MessageResponse;
