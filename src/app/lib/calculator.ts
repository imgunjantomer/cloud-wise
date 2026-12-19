import { RATE_CARD, SYSTEM_PARAMS } from "./config";

export interface WorkloadInput {
  name?: string;
  users: number;
  trafficCurve: number[];
  storageGb: number;
  dataOutGb: number;
  needsOsControl: boolean;
  dataOnCampus: boolean;
}

export function calculateEstimate(input: WorkloadInput) {
  const { users, trafficCurve, storageGb, dataOutGb, needsOsControl, dataOnCampus } = input;
  const peakRps = Math.max(...trafficCurve, 1);

  const storageCost = storageGb * RATE_CARD.storagePerGbMonth;
  const transferCost = dataOutGb * RATE_CARD.dataTransferOutPerGb;

  const simCapacity = RATE_CARD.paas.capacity;
  const effectiveCap = simCapacity * SYSTEM_PARAMS.targetUtilisation;

  const neededPerHour = trafficCurve.map((rps) =>
    Math.max(SYSTEM_PARAMS.minInstances, Math.ceil(rps / effectiveCap))
  );

  const runningPerHour: number[] = [];
  const slaBreachHours: number[] = [];
  for (let h = 0; h < 24; h++) {
    if (h === 0) {
      runningPerHour.push(neededPerHour[0]);
    } else {
      const delayed = Math.max(
        SYSTEM_PARAMS.minInstances,
        Math.min(neededPerHour[h], runningPerHour[h - 1]) < neededPerHour[h]
          ? runningPerHour[h - 1]
          : neededPerHour[h]
      );
      runningPerHour.push(delayed);
      if (delayed < neededPerHour[h]) slaBreachHours.push(h);
    }
  }

  const fixedPeakInstances = Math.max(...neededPerHour);
  const elasticInstanceHours = neededPerHour.reduce((a, b) => a + b, 0);
  const fixedInstanceHours = fixedPeakInstances * 24;
  const overProvisionWastePct = Number(
    (((fixedInstanceHours - elasticInstanceHours) / fixedInstanceHours) * 100).toFixed(1)
  );
  const dailySaved = (fixedInstanceHours - elasticInstanceHours) * RATE_CARD.paas.pricePerHour;
  const monthlySaved = dailySaved * 30;

  const iaasMedCap = RATE_CARD.iaas.medium.capacity * SYSTEM_PARAMS.targetUtilisation;
  const iaasDailyHours = trafficCurve.reduce(
    (sum, rps) => sum + Math.max(SYSTEM_PARAMS.minInstances, Math.ceil(rps / iaasMedCap)),
    0
  );
  const onDemandIaasCompute = iaasDailyHours * 30 * RATE_CARD.iaas.medium.pricePerHour;
  const reservedIaasPeak = Math.max(SYSTEM_PARAMS.minInstances, Math.ceil(peakRps / iaasMedCap));
  const reservedIaasCompute =
    reservedIaasPeak * SYSTEM_PARAMS.hoursInMonth * RATE_CARD.iaas.medium.pricePerHour * (1 - RATE_CARD.reservedDiscount);
  const paasCompute = elasticInstanceHours * 30 * RATE_CARD.paas.pricePerHour;
  const saasCompute = users * RATE_CARD.saas.pricePerUserMonth;
  const onPremMonthly =
    Math.round(RATE_CARD.onPrem.hardwareCost / RATE_CARD.onPrem.amortizationMonths) + RATE_CARD.onPrem.monthlyUpkeep;

  let serviceModel: "IaaS" | "PaaS" | "SaaS" = "PaaS";
  let serviceReason = "Balances low ops overhead with elastic scaling for variable traffic.";
  if (needsOsControl) {
    serviceModel = "IaaS";
    serviceReason = "OS-level control is required, which only IaaS provides.";
  } else if (users <= 50 && peakRps <= 80) {
    serviceModel = "SaaS";
    serviceReason = "Small user base and low traffic make per-user SaaS simpler and cheaper to manage.";
  }

  let deploymentModel: "Public" | "Private" | "Hybrid" = "Public";
  let deploymentReason = "No campus data residency constraint; public cloud gives maximum elasticity.";
  if (dataOnCampus && peakRps > 200) {
    deploymentModel = "Hybrid";
    deploymentReason = "Sensitive data must stay on campus while traffic bursts can scale in the public cloud.";
  } else if (dataOnCampus) {
    deploymentModel = "Private";
    deploymentReason = "Data must remain strictly on campus for compliance and privacy.";
  }

  return {
    recommendation: { serviceModel, serviceReason, deploymentModel, deploymentReason },
    costs: [
      { option: "On-Demand IaaS (Medium)", compute: onDemandIaasCompute, storage: storageCost, transfer: transferCost, total: onDemandIaasCompute + storageCost + transferCost },
      { option: "Reserved IaaS (Medium)", compute: reservedIaasCompute, storage: storageCost, transfer: transferCost, total: reservedIaasCompute + storageCost + transferCost },
      { option: "PaaS App Instances", compute: paasCompute, storage: storageCost, transfer: transferCost, total: paasCompute + storageCost + transferCost },
      { option: "SaaS Subscription", compute: saasCompute, storage: storageCost, transfer: transferCost, total: saasCompute + storageCost + transferCost },
      { option: "On-Premise Server", compute: onPremMonthly, storage: 0, transfer: 0, total: onPremMonthly },
    ],
    elasticity: {
      fixedPeakInstances,
      overProvisionWastePct,
      monthlySaved,
      slaBreachHours,
      hourlyData: trafficCurve.map((rps, hour) => ({
        hour: `${hour}:00`,
        rps,
        needed: neededPerHour[hour],
        running: runningPerHour[hour],
        fixed: fixedPeakInstances,
      })),
    },
  };
}