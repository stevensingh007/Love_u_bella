import { NextResponse } from "next/server";
import {
  getAnalytics,
  getAnalyticsStorageType,
  recordButton,
  recordTap,
  recordVisit,
  resetAnalytics,
} from "@/lib/analytics";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getAnalytics();
    return NextResponse.json(
      { ...data, storage: getAnalyticsStorageType() },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("GET /api/track error:", error);
    return NextResponse.json(
      { error: "Failed to load analytics" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      type?: string;
      event?: string;
      xPct?: number;
      yPct?: number;
      docYPct?: number;
      label?: string;
      viewport?: string;
    };

    if (body.type === "visit") {
      await recordVisit();
      return NextResponse.json({ ok: true }, { status: 200 });
    }

    if (body.type === "button") {
      if (typeof body.event !== "string" || !body.event.trim()) {
        return NextResponse.json({ error: "Invalid event name" }, { status: 400 });
      }
      await recordButton(body.event);
      return NextResponse.json({ ok: true }, { status: 200 });
    }

    if (body.type === "tap") {
      if (
        typeof body.xPct !== "number" ||
        typeof body.yPct !== "number" ||
        Number.isNaN(body.xPct) ||
        Number.isNaN(body.yPct)
      ) {
        return NextResponse.json({ error: "Invalid tap coordinates" }, { status: 400 });
      }
      await recordTap({
        xPct: body.xPct,
        yPct: body.yPct,
        docYPct: typeof body.docYPct === "number" ? body.docYPct : body.yPct,
        label: typeof body.label === "string" ? body.label : "page_tap",
        viewport: typeof body.viewport === "string" ? body.viewport : "unknown",
      });
      return NextResponse.json({ ok: true }, { status: 200 });
    }

    return NextResponse.json({ error: "Unsupported tracking type" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }
}

export async function DELETE() {
  try {
    const data = await resetAnalytics();
    return NextResponse.json({ ok: true, ...data }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to reset analytics" }, { status: 500 });
  }
}
