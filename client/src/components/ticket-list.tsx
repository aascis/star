import { useQuery } from "@tanstack/react-query";
import { Ticket } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

interface TicketListProps {
  showHeader?: boolean;
  limit?: number;
}

export default function TicketList({ showHeader = true, limit }: TicketListProps) {
  const { data: ticketsData, isLoading, refetch } = useQuery<{ tickets: Ticket[] }>({
    queryKey: ['/api/tickets'],
  });

  const tickets = limit 
    ? ticketsData?.tickets.slice(0, limit) || []
    : ticketsData?.tickets || [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-blue-100 text-blue-800';
      case 'in_progress':
        return 'bg-yellow-100 text-yellow-800';
      case 'pending':
        return 'bg-orange-100 text-orange-800';
      case 'resolved':
        return 'bg-green-100 text-green-800';
      case 'closed':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low':
        return 'bg-green-100 text-green-800';
      case 'medium':
        return 'bg-blue-100 text-blue-800';
      case 'high':
        return 'bg-orange-100 text-orange-800';
      case 'critical':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const openZammad = () => {
    const zammadUrl = process.env.ZAMMAD_URL || 'http://zammad.star.ca:8080/';
    window.open(zammadUrl, '_blank');
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {showHeader && (
          <div className="flex items-center justify-between">
            <Skeleton className="h-7 w-32" />
            <Skeleton className="h-8 w-8" />
          </div>
        )}
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div>
      {showHeader && (
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Support Tickets</h3>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => refetch()}
            className="text-primary hover:text-primary/80"
          >
            <i className="fas fa-sync-alt"></i>
          </Button>
        </div>
      )}

      <div className="space-y-4">
        {tickets.length > 0 ? (
          tickets.map((ticket) => (
            <Card key={ticket.id} className="hover:bg-gray-50 transition-colors">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <h4 className="font-medium text-gray-900">#{ticket.ticketId}</h4>
                    <Badge className={getStatusColor(ticket.status)}>
                      {ticket.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  <div className="flex items-center text-sm text-gray-500">
                    <i className="fas fa-clock mr-1"></i>
                    <span>{format(new Date(ticket.createdAt), 'MMM d, yyyy')}</span>
                  </div>
                </div>
                <h5 className="font-medium text-gray-900 mb-1">{ticket.subject}</h5>
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-600">Priority: 
                    <Badge className={`ml-1 ${getPriorityColor(ticket.priority)}`}>
                      {ticket.priority}
                    </Badge>
                  </p>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="p-8 text-center">
              <i className="fas fa-ticket-alt text-4xl text-gray-400 mb-4"></i>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No tickets found</h3>
              <p className="text-gray-600 mb-4">You don't have any support tickets yet.</p>
              <Button 
                onClick={openZammad}
                className="gradient-bg text-white hover:opacity-90"
              >
                <i className="fas fa-external-link-alt mr-2"></i>
                Open Support Portal
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {showHeader && tickets.length > 0 && (
        <div className="mt-6 text-center">
          <Button 
            variant="outline"
            onClick={openZammad}
            className="text-primary border-primary hover:bg-primary hover:text-white"
          >
            <i className="fas fa-external-link-alt mr-2"></i>
            View All Tickets in Zammad
          </Button>
        </div>
      )}
    </div>
  );
}
