import seedData from '@/data/seed.json';

export type ServiceRequestRecord = (typeof seedData.serviceRequests)[number];

// In-memory store (no database). Kept on globalThis so dev hot reload does not
// reset it; resets on server restart. Records are deep-copied so the JSON
// import is never mutated.
const globalForStore = globalThis as unknown as {
  __serviceRequestStore?: ServiceRequestRecord[];
};

function getStore(): ServiceRequestRecord[] {
  if (!globalForStore.__serviceRequestStore) {
    globalForStore.__serviceRequestStore = JSON.parse(
      JSON.stringify(seedData.serviceRequests)
    ) as ServiceRequestRecord[];
  }
  return globalForStore.__serviceRequestStore;
}

export function listServiceRequests(): ServiceRequestRecord[] {
  return [...getStore()];
}

export function getServiceRequest(id: string): ServiceRequestRecord | undefined {
  return getStore().find((r) => r.id === id);
}

export function updateServiceRequestPriority(
  id: string,
  priority: string
): ServiceRequestRecord | undefined {
  const record = getServiceRequest(id);
  if (!record) return undefined;
  record.priority = priority;
  record.updatedAt = new Date().toISOString();
  return record;
}
