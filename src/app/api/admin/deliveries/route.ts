import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { COURIER_CARRIERS } from "@/lib/constants";

export async function POST(req: NextRequest) {
  const session = await requireSession("teacher");
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const carrierId = String(body.carrier || "SL_POST");
  const carrierMeta = COURIER_CARRIERS.find((c) => c.id === carrierId);

  const delivery = await prisma.delivery.create({
    data: {
      userId: String(body.userId),
      itemTitle: String(body.itemTitle),
      carrier: carrierId,
      trackingNumber: String(body.trackingNumber),
      trackingUrl:
        body.trackingUrl && String(body.trackingUrl).trim()
          ? String(body.trackingUrl).trim()
          : carrierMeta?.trackingBaseUrl || null,
      status: String(body.status || "PACKED"),
      notes: body.notes ? String(body.notes) : null,
    },
  });

  return NextResponse.json({ success: true, delivery }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const session = await requireSession("teacher");
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const deliveryId = String(body.deliveryId || "");
  if (!deliveryId) {
    return NextResponse.json({ error: "deliveryId is required." }, { status: 400 });
  }

  const delivery = await prisma.delivery.update({
    where: { id: deliveryId },
    data: {
      status: body.status ? String(body.status) : undefined,
      trackingNumber: body.trackingNumber ? String(body.trackingNumber) : undefined,
      notes: body.notes !== undefined ? String(body.notes) : undefined,
    },
  });

  return NextResponse.json({ success: true, delivery });
}
