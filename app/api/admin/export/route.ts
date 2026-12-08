import { NextResponse } from "next/server";
import { getEventBySlug } from "@/content/events";
import { requireAdminSession } from "@/lib/admin-session";
import {
  loadAdminDashboardData,
  writeAdminAuditLog,
} from "@/lib/supabase/admin";

function sanitizeCsvCell(value: string | null | undefined): string {
  const raw = value ?? "";
  const trimmedStart = raw.trimStart();
  const needsFormulaEscape =
    raw.length > 0 &&
    (raw.startsWith("=") ||
      raw.startsWith("+") ||
      raw.startsWith("-") ||
      raw.startsWith("@") ||
      raw.startsWith("\t") ||
      raw.startsWith("\r") ||
      trimmedStart.startsWith("=") ||
      trimmedStart.startsWith("+") ||
      trimmedStart.startsWith("-") ||
      trimmedStart.startsWith("@"));

  const safe = needsFormulaEscape ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

function buildCsv(
  headers: string[],
  rows: Array<Array<string | null | undefined>>
): string {
  const headerLine = headers.map((h) => sanitizeCsvCell(h)).join(",");
  const rowLines = rows.map((row) =>
    row.map((cell) => sanitizeCsvCell(cell)).join(",")
  );
  return [headerLine, ...rowLines].join("\r\n");
}

export async function GET(request: Request) {
  const session = await requireAdminSession({
    redirectOnUnauthenticated: false,
  });

  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      {
        status: 401,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const rawEvent = searchParams.get("event")?.trim() ?? "";

  if (type !== "registrations" && type !== "accommodation") {
    return NextResponse.json(
      { error: "Invalid export type" },
      {
        status: 400,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }

  if (rawEvent && !getEventBySlug(rawEvent)) {
    return NextResponse.json(
      { error: "Invalid event slug" },
      {
        status: 400,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }

  const data = await loadAdminDashboardData();
  if (!data.serviceConfigured) {
    return NextResponse.json(
      { error: "Supabase secret key is not configured" },
      {
        status: 503,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }

  const filteredRegistrations = rawEvent
    ? data.registrations.filter((row) => row.event_slug === rawEvent)
    : data.registrations;

  const csvBody =
    type === "registrations"
      ? buildCsv(
          [
            "ID",
            "Full Name",
            "Email",
            "Phone",
            "College",
            "Event Slug",
            "Team / In-Game",
            "Created At",
          ],
          filteredRegistrations.map((row) => [
            row.id,
            row.full_name,
            row.email,
            row.phone,
            row.college,
            row.event_slug,
            row.team_name ?? "",
            row.created_at,
          ])
        )
      : buildCsv(
          [
            "ID",
            "Full Name",
            "Email",
            "Phone",
            "College",
            "Check-In",
            "Check-Out",
            "Notes",
            "Status",
            "Created At",
          ],
          data.accommodations.map((row) => [
            row.id,
            row.full_name,
            row.email,
            row.phone,
            row.college,
            row.check_in,
            row.check_out,
            row.notes ?? "",
            row.status,
            row.created_at,
          ])
        );

  const auditTarget = rawEvent ? `${type}:${rawEvent}` : type;
  await writeAdminAuditLog(session.email, "export_csv", auditTarget);

  const fileSuffix = rawEvent && type === "registrations" ? `-${rawEvent}` : "";

  return new NextResponse(csvBody, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="metallum-${type}${fileSuffix}.csv"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
