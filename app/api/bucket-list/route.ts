import { NextResponse } from "next/server";
import {
  addBucketListItem,
  getBucketList,
  getStorageType,
  toggleBucketListItem,
  VALID_CATEGORIES,
  type BucketListCategory,
} from "@/lib/db";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
};

export async function GET() {
  try {
    const items = await getBucketList();
    const storage = getStorageType();
    return NextResponse.json(
      { items, storage },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("GET /api/bucket-list failed:", error);
    return NextResponse.json(
      { error: "Failed to load bucket list" },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Invalid request payload" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const payload = body as Record<string, unknown>;

  if (payload.action === "toggle") {
    const id = payload.id;
    if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { error: "Invalid item id" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    try {
      const items = await toggleBucketListItem(id);
      return NextResponse.json(
        { items },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to toggle item";
      const status = message.includes("not found") ? 400 : 500;
      return NextResponse.json(
        { error: message },
        { status, headers: NO_STORE_HEADERS }
      );
    }
  }

  if (payload.action === "add") {
    if (typeof payload.text !== "string") {
      return NextResponse.json(
        { error: "Text is required" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const trimmedText = payload.text.trim();
    if (trimmedText.length === 0 || trimmedText.length > 140) {
      return NextResponse.json(
        { error: "Text must be between 1 and 140 characters" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    let category: BucketListCategory = "Travel";
    if (payload.category !== undefined) {
      if (
        typeof payload.category !== "string" ||
        !VALID_CATEGORIES.includes(payload.category as BucketListCategory)
      ) {
        return NextResponse.json(
          { error: "Invalid category" },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      category = payload.category as BucketListCategory;
    }

    try {
      const items = await addBucketListItem(trimmedText, category);
      return NextResponse.json(
        { items },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    } catch (error) {
      console.error("POST /api/bucket-list add failed:", error);
      return NextResponse.json(
        { error: "Failed to add bucket list item" },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }
  }

  return NextResponse.json(
    { error: "Invalid action" },
    { status: 400, headers: NO_STORE_HEADERS }
  );
}
