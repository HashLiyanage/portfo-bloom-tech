import { BASE_URL, apiGet, apiPost, urls } from "@api";
import { getOrInitializeGuestToken } from "@utility";

export interface ICustomer {
  id: number;
  company: string;
  email: string;
  phone: string;
  address?: string;
  contact_person?: string;
  website?: string;
  is_active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ICreateCustomerRequest {
  company: string;
  email: string;
  phone: string;
  address?: string;
  contact_person?: string;
  website?: string;
}

export type CreateCustomerResponse = {
  success: boolean;
  message: string;
  data?: ICustomer;
};

export type GetCustomerByEmailResponse = {
  success: boolean;
  message: string;
  data?: ICustomer;
};

type TasksByCustomerFallbackResponse = {
  success: boolean;
  data?: {
    rows?: Array<{
      customer?: {
        id?: number;
        email?: string;
      };
    }>;
  };
};

// Create or get customer by email
export const createOrGetCustomer = async (
  customerData: ICreateCustomerRequest,
): Promise<number> => {
  const token = await getOrInitializeGuestToken();
  const encodedEmail = encodeURIComponent(customerData.email);

  const getByEmailCandidates = [
    urls.customers.getByEmail(customerData.email),
    `${BASE_URL}/customers/getByEmail?email=${encodedEmail}`,
  ];

  const createCandidates = [
    urls.customers.create,
    `${BASE_URL}/customers/create`,
  ];

  // 1) Try to read customer by email (supports /customer and /customers variants)
  for (const endpoint of getByEmailCandidates) {
    try {
      const getResponse = await apiGet<GetCustomerByEmailResponse>(
        endpoint,
        token,
      );

      if (getResponse.data.success && getResponse.data.data?.id) {
        return getResponse.data.data.id;
      }
    } catch (error: any) {
      if (error?.response?.status !== 404) {
        console.log("Customer lookup failed:", error?.message);
      }
    }
  }

  // 2) Try to create customer (supports /customer and /customers variants)
  for (const endpoint of createCandidates) {
    try {
      const createResponse = await apiPost<
        CreateCustomerResponse,
        ICreateCustomerRequest
      >(endpoint, token, customerData);

      if (createResponse.data.success && createResponse.data.data?.id) {
        return createResponse.data.data.id;
      }
    } catch (error: any) {
      if (error?.response?.status !== 404) {
        console.error("Error creating customer:", error);
      }
    }
  }

  // 3) Fallback: infer customer id from existing tasks if endpoint exists
  try {
    const taskLookupUrl = urls.tasks.getByCustomer(customerData.email);
    const taskLookup = await apiGet<TasksByCustomerFallbackResponse>(
      taskLookupUrl,
      token,
    );

    const customerId = taskLookup.data?.data?.rows?.[0]?.customer?.id;
    if (taskLookup.data?.success && customerId) {
      return customerId;
    }
  } catch (error: any) {
    console.log("Task-based customer fallback failed:", error?.message);
  }

  throw new Error(
    "Customer endpoints are not available on this server (404). Backend must expose /customer or /customers create/getByEmail endpoints.",
  );
};
