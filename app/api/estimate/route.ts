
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
      !Number.isFinite(users) || users < 1 ||
      !Number.isFinite(storage) || storage < 0 ||
      !Number.isFinite(transfer) || transfer < 0 ||
      !Array.isArray(traffic) || traffic.length !== 24 ||
      traffic.some((v: unknown) =>
        typeof v !== "number" || !Number.isFinite(v) || v < 0
      )
    ) {
      return NextResponse.json(
        { error: "Invalid workload data." },
        { status: 400 }
      );
    }

    const c = CLOUD_CONFIG;
    const storageCost = storage * c.storage.pricePerGBMonth;
    const transferCost = transfer * c.dataTransfer.pricePerGB;

    const count = (value: number, capacity: number) =>
      Math.max(
        c.minimumInstances,
        Math.ceil(value / (capacity * c.targetUtilisation))
      );

    const vms = [c.iaas.small, c.iaas.medium, c.iaas.large];

    let onDemand = 0;
    for (const value of traffic) {
      const hourly = vms.map(
        vm => count(value, vm.capacity) * vm.pricePerHour
      );
      onDemand += Math.min(...hourly);
    }
    onDemand *= c.daysPerMonth;

    const peak = Math.max(...traffic);

    const reserved = vms.map(vm => ({
      name: vm.name,
      instances: count(peak, vm.capacity),
      cost:
        count(peak, vm.capacity) *
        vm.pricePerHour *
        c.billingHoursPerMonth *
        (1 - c.iaas.reservedDiscount)
    })).reduce((a, b) => a.cost < b.cost ? a : b);

    let paas = 0;
    for (const value of traffic) {
      paas += count(value, c.paas.capacity) * c.paas.pricePerHour;
    }
    paas *= c.daysPerMonth;

    const saas = users * c.saas.pricePerUserPerMonth;

    const onPremise =
      c.onPremise.oneTimeCost / c.onPremise.lifetimeMonths +
      c.onPremise.monthlyPowerAndUpkeep;

    const round = (n: number) => Math.round(n * 100) / 100;

    const options = [
      { name: "On-demand IaaS", compute: onDemand },
      { name: "Reserved IaaS", compute: reserved.cost },
      { name: "PaaS", compute: paas },
      { name: "SaaS", compute: saas },
      { name: "On-premise", compute: onPremise }
    ].map(item => ({
      ...item,
      compute: round(item.compute),
      storage: round(storageCost),
      transfer: round(transferCost),
      total: round(item.compute + storageCost + transferCost)
    }));

    const cheapest = options.reduce(
      (a, b) => a.total < b.total ? a : b
    );

    return NextResponse.json({
      options,
      cheapest: cheapest.name,
      cheapestCost: cheapest.total,
      peakTraffic: peak,
      reservedVM: reserved.name,
      reservedInstances: reserved.instances,
      assumptions: [
        "The 24-hour traffic curve repeats for 30 days.",
        "Reserved IaaS uses peak capacity for all 720 hours.",
        "Reserved IaaS receives a 40% discount.",
        "On-premise hardware cost is divided over 36 months."
      ]
    });
  } catch {
    return NextResponse.json(
      { error: "Cost calculation failed." },
      { status: 500 }
    );
  }
}
