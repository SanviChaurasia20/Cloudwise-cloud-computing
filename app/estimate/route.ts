
import { NextResponse } from "next/server";
import { CLOUD_CONFIG } from "../../config/cloudConfig";

export async function POST(request: Request) {
  try {
    const data = await request.json();

    const users = Number(data.users);
    const storage = Number(data.storage);
    const transfer = Number(data.transfer);
    const traffic = data.trafficCurve;

    if (
      !Number.isInteger(users) ||
      users < 1 ||
      !Number.isFinite(storage) ||
      storage < 0 ||
      !Number.isFinite(transfer) ||
      transfer < 0 ||
      !Array.isArray(traffic) ||
      traffic.length !== 24 ||
      traffic.some(
        (v: unknown) =>
          typeof v !== "number" ||
          !Number.isFinite(v) ||
          v < 0
      )
    ) {
      return NextResponse.json(
        { error: "Invalid workload data. Enter valid values and 24 traffic values." },
        { status: 400 }
      );
    }

    const config = CLOUD_CONFIG;
    const days = config.daysPerMonth;

    const storageCost =
      storage * config.storage.pricePerGBMonth;

    const transferCost =
      transfer * config.dataTransfer.pricePerGB;

    // On-demand IaaS: choose Small VMs for each hour.
    const small = config.iaas.small;
    const smallCapacity =
      small.capacity * config.targetUtilisation;

    const hourlyIaasInstances = traffic.map((requests: number) =>
      Math.max(
        config.minimumInstances,
        Math.ceil(requests / smallCapacity)
      )
    );

    const onDemandCompute =
      hourlyIaasInstances.reduce(
        (total: number, count: number) =>
          total + count * small.pricePerHour,
        0
      ) * days;

    // Reserved IaaS: reserve enough Small VMs for peak traffic.
    const peakIaasInstances = Math.max(...hourlyIaasInstances);

    const reservedCompute =
      peakIaasInstances *
      small.pricePerHour *
      config.billingHoursPerMonth *
      (1 - config.iaas.reservedDiscount);

    // PaaS: calculate required instances for each hour.
    const paasCapacity =
      config.paas.capacity * config.targetUtilisation;

    const hourlyPaasInstances = traffic.map((requests: number) =>
      Math.max(
        config.minimumInstances,
        Math.ceil(requests / paasCapacity)
      )
    );

    const paasCompute =
      hourlyPaasInstances.reduce(
        (total: number, count: number) =>
          total + count * config.paas.pricePerHour,
        0
      ) * days;

    // SaaS: fixed monthly subscription per user.
    const saasCompute =
      users * config.saas.pricePerUserPerMonth;

    // On-premise: amortised server cost + monthly upkeep.
    const onPremiseCompute =
      config.onPremise.oneTimeCost /
        config.onPremise.lifetimeMonths +
      config.onPremise.monthlyPowerAndUpkeep;

    const options = [
      {
        name: "On-demand IaaS",
        compute: onDemandCompute,
        storage: storageCost,
        transfer: transferCost,
      },
      {
        name: "Reserved IaaS",
        compute: reservedCompute,
        storage: storageCost,
        transfer: transferCost,
      },
      {
        name: "PaaS",
        compute: paasCompute,
        storage: storageCost,
        transfer: transferCost,
      },
      {
        name: "SaaS",
        compute: saasCompute,
        storage: storageCost,
        transfer: transferCost,
      },
      {
        name: "On-premise",
        compute: onPremiseCompute,
        storage: storageCost,
        transfer: transferCost,
      },
    ].map((option) => ({
      ...option,
      total:
        option.compute +
        option.storage +
        option.transfer,
    }));

    const cheapest = options.reduce((best, current) =>
      current.total < best.total ? current : best
    );

    return NextResponse.json({
      application: data.name || "CloudWise Workload",
      currency: "INR",
      billingPeriod: "30 days",
      costs: options,
      cheapest: cheapest.name,
      cheapestCost: Number(cheapest.total.toFixed(2)),
      details: {
        storageCost,
        transferCost,
        peakTraffic: Math.max(...traffic),
        peakIaasInstances,
        hourlyIaasInstances,
        hourlyPaasInstances,
      },
      assumptions: [
        "The 24-hour traffic curve repeats for all 30 days.",
        "IaaS uses Small VMs and a minimum of one instance per hour.",
        "Reserved IaaS reserves peak Small VM capacity for all 720 hours.",
        "PaaS cost uses desired hourly instances; scale-up delay is evaluated separately.",
        "On-premise server cost is amortised over 36 months.",
        "Storage and data transfer costs are added to every option.",
      ],
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to calculate workload costs." },
      { status: 400 }
    );
  }
}
