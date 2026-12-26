// src/app/api/availability/route.ts
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const checkIn = new Date(u.searchParams.get("checkIn")!);
  const checkOut = new Date(u.searchParams.get("checkOut")!);
  const guests = Number(u.searchParams.get("guests") ?? 1);

  const rooms = await db.room.findMany({
    where: {
      capacity: { gte: guests },
      bookings: {
        none: {
          status: { in: ["PENDING", "PAID"] },
          checkIn: { lt: checkOut },
          checkOut: { gt: checkIn },
        },
      },
    },
  });
  return NextResponse.json(rooms);
}