import { NextRequest, NextResponse } from 'next/server';
import {
  serviceRequestIdSchema,
  toFieldErrors,
  updatePrioritySchema,
} from '@/lib/service-request-schemas';
import { updateServiceRequestPriority } from '@/lib/service-request-store';

// PATCH /api/service-requests/:id  body: { priority }
export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const parsedId = serviceRequestIdSchema.safeParse(params.id);
    if (!parsedId.success) {
      return NextResponse.json(
        { success: false, error: 'Validation failed', fields: toFieldErrors(parsedId.error, 'id') },
        { status: 400 }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: 'Invalid JSON body' },
        { status: 400 }
      );
    }

    const parsedBody = updatePrioritySchema.safeParse(body);
    if (!parsedBody.success) {
      return NextResponse.json(
        { success: false, error: 'Validation failed', fields: toFieldErrors(parsedBody.error) },
        { status: 400 }
      );
    }

    const updated = updateServiceRequestPriority(parsedId.data, parsedBody.data.priority);
    if (!updated) {
      return NextResponse.json(
        { success: false, error: 'Service request not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: updated });
  } catch {
    return NextResponse.json(
      { success: false, error: 'Failed to update service request' },
      { status: 500 }
    );
  }
}
