import { useQuery } from "@tanstack/react-query";
import { ApplicationLink } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface ApplicationGridProps {
  category?: string;
}

export default function ApplicationGrid({ category }: ApplicationGridProps) {
  const { data: applications, isLoading } = useQuery<{ applications: ApplicationLink[] }>({
    queryKey: ['/api/applications'],
  });

  const filteredApps = applications?.applications.filter(app => 
    !category || app.category === category
  ) || [];

  const groupedApps = filteredApps.reduce((acc, app) => {
    if (!acc[app.category]) {
      acc[app.category] = [];
    }
    acc[app.category].push(app);
    return acc;
  }, {} as Record<string, ApplicationLink[]>);

  if (isLoading) {
    return (
      <div className="space-y-8">
        {[1, 2, 3].map((i) => (
          <div key={i}>
            <Skeleton className="h-6 w-32 mb-4" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((j) => (
                <Skeleton key={j} className="h-24 w-full" />
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  const openApplication = (url: string) => {
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-8">
      {Object.entries(groupedApps).map(([categoryName, apps]) => (
        <div key={categoryName}>
          <h4 className="text-lg font-medium text-gray-700 mb-4">{categoryName}</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {apps.map((app) => (
              <Card 
                key={app.id} 
                className="app-tile cursor-pointer hover:border-primary transition-all duration-300"
                onClick={() => openApplication(app.url)}
              >
                <CardContent className="p-6">
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-primary/10 to-purple-600/10">
                      <i className={`${app.icon} text-xl text-primary`}></i>
                    </div>
                    <h5 className="font-semibold text-gray-900">{app.name}</h5>
                  </div>
                  <p className="text-sm text-gray-600">{app.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ))}
      
      {Object.keys(groupedApps).length === 0 && (
        <div className="text-center py-12">
          <i className="fas fa-apps text-4xl text-gray-400 mb-4"></i>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No applications available</h3>
          <p className="text-gray-600">Contact your administrator for access to applications.</p>
        </div>
      )}
    </div>
  );
}
