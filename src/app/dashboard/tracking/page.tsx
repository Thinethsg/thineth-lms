"use client";

import { useEffect, useState } from "react";
import { PackageCheck, Truck, ExternalLink, MapPin } from "lucide-react";
import { StudentShell } from "@/components/StudentShell";
import { COURIER_CARRIERS, DELIVERY_STEPS } from "@/lib/constants";

interface DeliveryItem {
  id: string;
  itemTitle: string;
  carrier: string;
  trackingNumber: string;
  trackingUrl: string | null;
  status: string;
  notes: string | null;
  updatedAt: string;
}

export default function TrackingPortalPage() {
  const [deliveries, setDeliveries] = useState<DeliveryItem[]>([]);
  const [address, setAddress] = useState<string>("");

  useEffect(() => {
    fetch("/api/student/dashboard")
      .then((r) => r.json())
      .then((d) => {
        setDeliveries(d.deliveries || []);
        setAddress(d.user?.address || "");
      })
      .catch(() => {});
  }, []);

  return (
    <StudentShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Courier &amp; SL Post Tracking Portal
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Track physical study packs, tutes, and printed papers dispatched to your profile address.
            </p>
          </div>
          {address && (
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-700">
              <MapPin className="h-4 w-4 text-blue-600" />
              <span>
                Delivery Address: <strong>{address}</strong>
              </span>
            </div>
          )}
        </div>

        {deliveries.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No study pack dispatches recorded yet.
          </div>
        ) : (
          <div className="space-y-6">
            {deliveries.map((d) => {
              const carrierInfo = COURIER_CARRIERS.find((c) => c.id === d.carrier);
              const currentStepIdx = DELIVERY_STEPS.findIndex((s) => s.key === d.status);

              return (
                <div
                  key={d.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <PackageCheck className="h-5 w-5 text-blue-600" />
                        <h2 className="text-lg font-bold text-slate-900">{d.itemTitle}</h2>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        Service: <strong>{carrierInfo?.name || d.carrier}</strong> • Tracking No:{" "}
                        <code className="rounded bg-slate-100 px-1.5 py-0.5 font-bold text-slate-900">
                          {d.trackingNumber}
                        </code>
                      </p>
                    </div>

                    {(d.trackingUrl || carrierInfo?.trackingBaseUrl) && (
                      <a
                        href={d.trackingUrl || carrierInfo?.trackingBaseUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-600"
                      >
                        <Truck className="h-4 w-4" />
                        Track on {d.carrier === "SL_POST" ? "SL Post" : "Courier Site"}
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>

                  {/* 4-Stage Status Timeline */}
                  <div className="mt-6 grid gap-3 sm:grid-cols-4">
                    {DELIVERY_STEPS.map((step, idx) => {
                      const completed = idx <= currentStepIdx;
                      return (
                        <div
                          key={step.key}
                          className={`rounded-xl border p-3.5 transition ${
                            completed
                              ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                              : "border-slate-200 bg-slate-50 text-slate-400"
                          }`}
                        >
                          <div className="text-[11px] font-bold uppercase">
                            Step {idx + 1}
                          </div>
                          <div className="mt-1 text-xs font-bold">{step.label}</div>
                        </div>
                      );
                    })}
                  </div>

                  {d.notes && (
                    <p className="mt-4 text-xs text-slate-600">
                      <strong>Dispatch Note:</strong> {d.notes}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </StudentShell>
  );
}
