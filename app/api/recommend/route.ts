
import { NextResponse } from "next/server";
import { CLOUD_CONFIG } from "../../config/cloudConfig";

export async function POST(request: Request) {
  try {
    const data = await request.json();

    const users = Number(data.users);
    const storage = Number(data.storage);
    const transfer = Number(data.transfer);

    const trafficCurve = data.trafficCurve;

    if (
      !data.name ||
      !Number.isFinite(users) ||
      users < 1 ||
      !Number.isFinite(storage) ||
      storage < 0 ||
      !Number.isFinite(transfer) ||
      transfer < 0 ||
      !Array.isArray(trafficCurve) ||
      trafficCurve.length !== 24 ||
      trafficCurve.some(
        (value: unknown) =>
          typeof value !== "number" ||
          !Number.isFinite(value) ||
          value < 0
      )
    ) {
      return NextResponse.json(
        { error: "Invalid workload data. Please check all inputs." },
        { status: 400 }
      );
    }

    const osControl = data.osControl === "Yes";
    const campusData = data.campusData === "Yes";

    const peakTraffic = Math.max(...trafficCurve);

    const smallCapacity =
      CLOUD_CONFIG.iaas.small.capacity *
      CLOUD_CONFIG.targetUtilisation;

    const mediumCapacity =
      CLOUD_CONFIG.iaas.medium.capacity *
      CLOUD_CONFIG.targetUtilisation;

    const largeCapacity =
      CLOUD_CONFIG.iaas.large.capacity *
      CLOUD_CONFIG.targetUtilisation;

    let recommendation = "PaaS";
    let reason = "";

    if (osControl) {
      recommendation = "IaaS";
      reason =
        "IaaS is recommended because you require operating system-level control.";
    } else if (peakTraffic > CLOUD_CONFIG.paas.capacity *
      CLOUD_CONFIG.targetUtilisation) {
      recommendation = "IaaS";
      reason =
        "IaaS is recommended because peak traffic exceeds the target capacity of one PaaS instance.";
    } else if (storage > 500 || transfer > 1000) {
      recommendation = "IaaS";
      reason =
        "IaaS is recommended for this workload because of its higher storage or data transfer requirements.";
    } else if (users <= 100) {
      recommendation = "SaaS";
      reason =
        "SaaS is suggested for a smaller user base when operating system control is not required. Compare its per-user subscription cost before choosing it.";
    } else {
      recommendation = "PaaS";
      reason =
        "PaaS is recommended because it supports managed application hosting without requiring operating system-level control.";
    }

    if (peakTraffic <= smallCapacity) {
      reason += " Peak traffic is within one Small VM's 70% target capacity.";
    } else if (peakTraffic <= mediumCapacity) {
      reason += " Peak traffic fits within one Medium VM's 70% target capacity.";
    } else if (peakTraffic <= largeCapacity) {
      reason += " Peak traffic fits within one Large VM's 70% target capacity.";
    } else {
      reason += " Multiple instances may be required to handle peak traffic.";
    }

    let deploymentModel = "Public Cloud";
    let deploymentReason =
      "Public Cloud is suggested because campus-only data restrictions were not selected.";

    if (campusData && osControl) {
      deploymentModel = "Private Cloud";
      deploymentReason =
        "Private Cloud is suggested because campus data must stay on campus and operating system control is required.";
    } else if (campusData) {
      deploymentModel = "Hybrid Cloud";
      deploymentReason =
        "Hybrid Cloud is suggested because campus data must remain protected while application services may use cloud resources.";
    }

    return NextResponse.json({
      application: data.name,
      recommendedService: recommendation,
      reason,
      deploymentModel,
      deploymentReason,
      peakTraffic,
      targetUtilisation: CLOUD_CONFIG.targetUtilisation,
      trafficHours: trafficCurve.length,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process workload data." },
      { status: 400 }
    );
  }
}
