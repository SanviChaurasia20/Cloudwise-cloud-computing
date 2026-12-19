
export const CLOUD_CONFIG = {
  targetUtilisation: 0.70,
  minimumInstances: 1,
  scaleUpDelayHours: 1,
  billingHoursPerMonth: 720,
  daysPerMonth: 30,

  iaas: {
    small: {
      name: "IaaS VM Small",
      pricePerHour: 4,
      capacity: 100,
    },
    medium: {
      name: "IaaS VM Medium",
      pricePerHour: 8,
      capacity: 200,
    },
    large: {
      name: "IaaS VM Large",
      pricePerHour: 16,
      capacity: 400,
    },
    reservedDiscount: 0.40,
  },

  paas: {
    name: "PaaS App Instance",
    pricePerHour: 6,
    capacity: 150,
  },

  saas: {
    name: "SaaS Subscription",
    pricePerUserPerMonth: 150,
  },

  onPremise: {
    name: "On-Premise Server",
    oneTimeCost: 240000,
    lifetimeMonths: 36,
    monthlyPowerAndUpkeep: 3000,
    capacity: 400,
  },

  storage: {
    pricePerGBMonth: 2,
  },

  dataTransfer: {
    pricePerGB: 5,
  },
};
