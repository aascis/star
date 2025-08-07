import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "./queryClient";
import { EmployeeLogin, CustomerLogin } from "@shared/schema";

export interface AuthUser {
  id: number;
  email?: string;
  username?: string;
  fullName: string;
  role: string;
  department?: string;
  companyName?: string;
}

export interface AuthState {
  user: AuthUser | null;
  type: 'employee' | 'customer' | null;
  isLoading: boolean;
}

export function useAuth(): AuthState {
  const { data, isLoading } = useQuery({
    queryKey: ['/api/auth/me'],
    retry: false,
  });

  return {
    user: data?.user || null,
    type: data?.type || null,
    isLoading,
  };
}

export function useEmployeeLogin() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (credentials: EmployeeLogin) => {
      const response = await apiRequest('POST', '/api/auth/employee-login', credentials);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
    },
  });
}

export function useCustomerLogin() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (credentials: CustomerLogin) => {
      const response = await apiRequest('POST', '/api/auth/customer-login', credentials);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/auth/logout');
      return response.json();
    },
    onSuccess: () => {
      queryClient.clear();
      window.location.href = '/';
    },
  });
}
