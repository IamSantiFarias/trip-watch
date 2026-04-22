// app/recomendaciones/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getRecommendations, ContentType } from "@/lib/recomendation";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const origin = searchParams.get("origin");
  const destination = searchParams.get("destination");
  const contentType = (searchParams.get("type") || "all") as ContentType;

  if (!origin || !destination) {
    return NextResponse.json(
      { error: 'Los parámetros "origin" y "destination" son requeridos.' },
      { status: 400 }
    );
  }

  try {
    const result = await getRecommendations({ origin, destination, contentType });
    return NextResponse.json(result);
  } catch (error: unknown) {
    console.error("[TripWatch API Error]", error);
    const message =
      error instanceof Error ? error.message : "Error desconocido";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { origin, destination, contentType = "all" } = body;

    if (!origin || !destination) {
      return NextResponse.json(
        { error: 'Los campos "origin" y "destination" son requeridos.' },
        { status: 400 }
      );
    }

    const result = await getRecommendations({ origin, destination, contentType });
    return NextResponse.json(result);
  } catch (error: unknown) {
    console.error("[TripWatch API Error]", error);
    const message =
      error instanceof Error ? error.message : "Error desconocido";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}