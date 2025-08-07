import { useAuth, useLogout } from "@/lib/auth";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ApplicationGrid from "@/components/application-grid";
import TicketList from "@/components/ticket-list";

export default function EmployeeDashboard() {
  const { user, type, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const logout = useLogout();

  useEffect(() => {
    if (!isLoading && (!user || type !== 'employee')) {
      setLocation('/');
    }
  }, [user, type, isLoading, setLocation]);

  const handleLogout = () => {
    logout.mutate();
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
                  <p className="text-sm text-gray-500">Enterprise Dashboard</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{user.fullName}</p>
                <p className="text-xs text-gray-500">{user.department || 'IT Department'}</p>
                <Badge variant="secondary" className="mt-1">
                  {user.role}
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
            Access your enterprise applications based on your role permissions
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Applications Grid */}
          <div className="xl:col-span-2">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">Your Applications</h3>
            <ApplicationGrid />
          </div>

          {/* Tickets Panel */}
          <div className="xl:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="p-6 border-b">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">Support Tickets</h3>
                </div>
              </div>
              
              <div className="p-4" style={{height: '600px', overflow: 'auto'}}>
                {/* Zammad integration note */}
                <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-start">
                    <i className="fas fa-info-circle text-blue-500 mr-2 mt-0.5"></i>
                    <div className="text-sm">
                      <p className="text-blue-800 font-medium">Zammad Integration</p>
                      <p className="text-blue-700">
                        Due to security restrictions, Zammad cannot be embedded directly.{" "}
                        <button 
                          onClick={() => window.open(process.env.ZAMMAD_URL || 'http://zammad.star.ca:8080/', '_blank')}
                          className="text-blue-600 hover:underline font-medium"
                        >
                          Open Zammad in new window
                        </button>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Recent tickets using API */}
                <TicketList showHeader={false} limit={5} />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
