import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCircle, User, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function LoginModal({ isOpen, onClose }: LoginModalProps) {
  const [employeeForm, setEmployeeForm] = useState({ username: "", password: "" });
  const [customerForm, setCustomerForm] = useState({ email: "", password: "" });
  const { toast } = useToast();

  const employeeLogin = useMutation({
    mutationFn: (data: { username: string; password: string }) =>
      apiRequest("/api/auth/employee-login", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      onClose();
      toast({
        title: "Login Successful",
        description: "Welcome to your employee dashboard!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Login Failed",
        description: error.message || "Invalid credentials",
        variant: "destructive",
      });
    },
  });

  const customerLogin = useMutation({
    mutationFn: (data: { email: string; password: string }) =>
      apiRequest("/api/auth/customer-login", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      onClose();
      toast({
        title: "Login Successful",
        description: "Welcome to your customer portal!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Login Failed",
        description: error.message || "Invalid credentials",
        variant: "destructive",
      });
    },
  });

  const handleEmployeeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    employeeLogin.mutate(employeeForm);
  };

  const handleCustomerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    customerLogin.mutate(customerForm);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center text-xl font-bold">
            Login to STAR Solutions
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="employee" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="employee" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Employee
            </TabsTrigger>
            <TabsTrigger value="customer" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Customer
            </TabsTrigger>
          </TabsList>

          <TabsContent value="employee" className="space-y-4 mt-6">
            <div className="text-center text-sm text-gray-600 mb-6">
              <div className="flex items-center justify-center gap-2 mb-2">
                <User className="h-5 w-5 text-blue-600" />
                <span className="font-medium">Employee</span>
              </div>
              <p>Active Directory</p>
            </div>

            <form onSubmit={handleEmployeeSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="Enter your AD username"
                  value={employeeForm.username}
                  onChange={(e) =>
                    setEmployeeForm({ ...employeeForm, username: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="employee-password">Password</Label>
                <Input
                  id="employee-password"
                  type="password"
                  placeholder="Enter your password"
                  value={employeeForm.password}
                  onChange={(e) =>
                    setEmployeeForm({ ...employeeForm, password: e.target.value })
                  }
                  required
                />
              </div>
              <Button
                type="submit"
                className="w-full gradient-bg text-white"
                disabled={employeeLogin.isPending}
              >
                {employeeLogin.isPending ? "Logging in..." : "Login as Employee"}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="customer" className="space-y-4 mt-6">
            <div className="text-center text-sm text-gray-600 mb-6">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Users className="h-5 w-5 text-purple-600" />
                <span className="font-medium">Customer</span>
              </div>
              <p>Zammad Account</p>
            </div>

            <form onSubmit={handleCustomerSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={customerForm.email}
                  onChange={(e) =>
                    setCustomerForm({ ...customerForm, email: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="customer-password">Password</Label>
                <Input
                  id="customer-password"
                  type="password"
                  placeholder="Enter your password"
                  value={customerForm.password}
                  onChange={(e) =>
                    setCustomerForm({ ...customerForm, password: e.target.value })
                  }
                  required
                />
              </div>
              <Button
                type="submit"
                className="w-full gradient-bg text-white"
                disabled={customerLogin.isPending}
              >
                {customerLogin.isPending ? "Logging in..." : "Login as Customer"}
              </Button>
            </form>
          </TabsContent>
        </Tabs>

        <div className="text-center text-sm text-gray-600 mt-4">
          Need help?{" "}
          <button
            onClick={onClose}
            className="text-blue-600 hover:underline"
          >
            Contact Support
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
