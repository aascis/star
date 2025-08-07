import { useAuth, useLogout } from "@/lib/auth";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import TicketList from "@/components/ticket-list";

export default function CustomerDashboard() {
  const { user, type, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const logout = useLogout();

  useEffect(() => {
    if (!isLoading && (!user || type !== 'customer')) {
      setLocation('/');
    }
  }, [user, type, isLoading, setLocation]);

  const handleLogout = () => {
    logout.mutate();
  };

  const openZammadPortal = () => {
    const zammadUrl = process.env.ZAMMAD_URL || 'http://zammad.star.ca:8080/';
    window.open(`${zammadUrl}/#customer`, '_blank');
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <i className="fas fa-spinner fa-spin text-4xl text-primary mb-4"></i>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <i className="fas fa-star text-2xl star-icon"></i>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">STAR Solutions</h1>
                  <p className="text-sm text-gray-500">Customer Portal</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{user.fullName}</p>
                <p className="text-xs text-gray-500">{user.email}</p>
                <Badge className="mt-1 bg-green-100 text-green-800">
                  Customer
                </Badge>
              </div>
              <Button 
                variant="outline"
                onClick={handleLogout}
                disabled={logout.isPending}
                className="flex items-center space-x-2"
              >
                <i className="fas fa-sign-out-alt"></i>
                <span>{logout.isPending ? 'Logging out...' : 'Logout'}</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {user.fullName}
          </h2>
          <p className="text-gray-600">
            View your support tickets and access the support portal
          </p>
        </div>

        <div className="grid gap-8">
          {/* Support Portal Access */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-3">
                <i className="fas fa-external-link-alt text-xl text-primary"></i>
                <span>Full Support Portal</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-6">
                Access the complete Zammad support portal to create new tickets and manage existing ones
              </p>
              <Button 
                onClick={openZammadPortal}
                className="gradient-bg text-white hover:opacity-90"
              >
                <i className="fas fa-external-link-alt mr-2"></i>
                Open Support Portal
              </Button>
            </CardContent>
          </Card>

          {/* Recent Tickets */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-3">
                <i className="fas fa-ticket-alt text-xl text-primary"></i>
                <span>Your Recent Tickets</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <TicketList showHeader={false} />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
