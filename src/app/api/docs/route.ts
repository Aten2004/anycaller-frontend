/**
 * Swagger JSON API Route
 * Returns the OpenAPI specification as JSON
 */

import { NextResponse } from 'next/server';
import { swaggerSpec } from '@/lib/swagger';

export async function GET() {
  return NextResponse.json(swaggerSpec);
}
