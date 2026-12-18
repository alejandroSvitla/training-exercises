import { ServiceRequestsTable } from '@/components/service-requests/ServiceRequestsTable';

export default function ServiceRequestsPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">🔧 Service Requests</h1>
      <ServiceRequestsTable />
    </div>
  );
}
