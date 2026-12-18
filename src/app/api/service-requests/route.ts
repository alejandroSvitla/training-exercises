import { NextRequest, NextResponse } from 'next/server';
import seedData from '@/data/seed.json';
import { listServiceRequests } from '@/lib/service-request-store';
import {
  createServiceRequestSchema,
  listQuerySchema,
  toFieldErrors,
} from '@/lib/service-request-schemas';
import { sortServiceRequests } from '@/lib/service-request-sort';

// ⚠️ DELIBERATE VULNERABILITIES — Sessions 5 & 10 Security Exercises
// This file has intentional security issues for training purposes.

// ⚠️ VULNERABILITY: No authentication/authorization check
// Anyone can access all service requests

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const parsedQuery = listQuerySchema.safeParse({
    q: searchParams.get('q') ?? undefined,
    category: searchParams.get('category') ?? undefined,
    priority: searchParams.get('priority') ?? undefined,
    status: searchParams.get('status') ?? undefined,
    sortBy: searchParams.get('sortBy') ?? undefined,
    sortOrder: searchParams.get('sortOrder') ?? undefined,
  });
  if (!parsedQuery.success) {
    return NextResponse.json(
      { success: false, error: 'Validation failed', fields: toFieldErrors(parsedQuery.error, 'query') },
      { status: 400 }
    );
  }
  const { q: query, category, priority, status, sortBy, sortOrder } = parsedQuery.data;

  let results = listServiceRequests();

  // ⚠️ DELIBERATE VULNERABILITY — Session 10 Security Exercise
  // In a real app with SQL, this would be SQL injection.
  // Here we simulate the pattern for educational purposes.
  if (query) {
    // This is the pattern to identify — string concatenation for queries
    // In production with a real DB, this would be:
    // const sql = `SELECT * FROM requests WHERE title LIKE '%${query}%'`
    // Instead of parameterized: WHERE title LIKE ? with [%query%]
    results = results.filter(r =>
      r.title.toLowerCase().includes(query.toLowerCase()) ||
      r.description.toLowerCase().includes(query.toLowerCase())
    );
  }

  if (category) {
    results = results.filter(r => r.category === category);
  }
  if (priority) {
    results = results.filter(r => r.priority === priority);
  }
  if (status) {
    results = results.filter(r => r.status === status);
  }

  if (sortBy) {
    results = sortServiceRequests(results, sortBy, sortOrder);
  }

  return NextResponse.json({ success: true, data: results });
}

export async function POST(request: NextRequest) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: 'Invalid JSON body' },
        { status: 400 }
      );
    }

    const parsed = createServiceRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Validation failed', fields: toFieldErrors(parsed.error) },
        { status: 400 }
      );
    }
    const input = parsed.data;

    // ⚠️ VULNERABILITY: No input sanitization
    // XSS could be stored in title, description, notes
    const newRequest = {
      id: `SR-${String(seedData.serviceRequests.length + 1).padStart(3, '0')}`,
      title: input.title,
      description: input.description,
      category: input.category,
      priority: input.priority,
      status: 'open' as const,
      location: input.location,
      reportedBy: input.reportedBy,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    return NextResponse.json({ success: true, data: newRequest }, { status: 201 });
  } catch (error: unknown) {
    // ⚠️ VULNERABILITY: Verbose error exposure
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to create service request',
        details: error instanceof Error ? error.stack : String(error),
      },
      { status: 500 }
    );
  }
}
