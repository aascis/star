import { useState } from "react";
import { useLocation } from "wouter";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { employeeLoginSchema, customerLoginSchema, type EmployeeLogin, type CustomerLogin } from "@shared/schema";
import { useEmployeeLogin, useCustomerLogin } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface LoginModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function LoginModal({ open, onOpenChange }: LoginModalProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const employeeLogin = useEmployeeLogin();
  const customerLogin = useCustomerLogin();

  const employeeForm = useForm<EmployeeLogin>({
    resolver: zodResolver(employeeLoginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const customerForm = useForm<CustomerLogin>({
    resolver: zodResolver(customerLoginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  const onEmployeeSubmit = async (data: EmployeeLogin) => {
    try {
      const result = await employeeLogin.mutateAsync(data);
      if (result.success) {
        toast({
          title: "Login successful",
          description: `Welcome back, ${result.user.fullName}!`,
        });
        onOpenChange(false);
        setLocation("/employee-dashboard");
      }
    } catch (error: any) {
      toast({
        title: "Login failed",
        description: error.message || "Invalid credentials",
        variant: "destructive",
      });
    }
  };

  const onCustomerSubmit = async (data: CustomerLogin) => {
    try {
      const result = await customerLogin.mutateAsync(data);
      if (result.success) {
        toast({
          title: "Login successful",
          description: `Welcome back, ${result.user.fullName}!`,
        });
        onOpenChange(false);
        setLocation("/customer-dashboard");
      }
    } catch (error: any) {
      toast({
        title: "Login failed",
        description: error.message || "Invalid credentials",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl font-bold">
            Login to STAR Solutions
          </DialogTitle>
        </DialogHeader>
        
        <Tabs defaultValue="employee" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="employee" className="flex flex-col items-center gap-1 py-3">
              <i className="fas fa-user-tie text-lg"></i>
              <div className="text-xs">Employee</div>
              <div className="text-xs text-muted-foreground">Active Directory</div>
            </TabsTrigger>
            <TabsTrigger value="customer" className="flex flex-col items-center gap-1 py-3">
              <i className="fas fa-user text-lg"></i>
              <div className="text-xs">Customer</div>
              <div className="text-xs text-muted-foreground">Zammad Account</div>
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="employee">
            <Form {...employeeForm}>
              <form onSubmit={employeeForm.handleSubmit(onEmployeeSubmit)} className="space-y-4">
                <FormField
                  control={employeeForm.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Username</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter your AD username" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={employeeForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="Enter your password" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button 
                  type="submit" 
                  className="w-full gradient-bg text-white hover:opacity-90"
                  disabled={employeeLogin.isPending}
                >
                  {employeeLogin.isPending ? "Logging in..." : "Login as Employee"}
                </Button>
              </form>
            </Form>
          </TabsContent>
          
          <TabsContent value="customer">
            <Form {...customerForm}>
              <form onSubmit={customerForm.handleSubmit(onCustomerSubmit)} className="space-y-4">
                <FormField
                  control={customerForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="Enter your email address" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={customerForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="Enter your password" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={customerForm.control}
                  name="rememberMe"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>Remember me</FormLabel>
                      </div>
                    </FormItem>
                  )}
                />
                <Button 
                  type="submit" 
                  className="w-full gradient-bg text-white hover:opacity-90"
                  disabled={customerLogin.isPending}
                >
                  {customerLogin.isPending ? "Logging in..." : "Login as Customer"}
                </Button>
              </form>
            </Form>
          </TabsContent>
        </Tabs>
        
        <div className="text-center text-sm text-muted-foreground">
          Need help?{" "}
          <button 
            className="text-primary hover:underline"
            onClick={() => {
              onOpenChange(false);
              document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            Contact Support
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
