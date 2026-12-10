import { NextResponse } from "next/server";
import { getLiveGithubData } from "@/lib/github";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const fresh = searchParams.get("fresh") === "1";

  const data = await getLiveGithubData(fresh);

  return NextResponse.json(data, {
    headers: {
      "Cache-Control": fresh
        ? "no-store"
        : "public, s-maxage=300, stale-while-revalidate=900",
    },
  });
}
