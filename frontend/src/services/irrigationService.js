import {
  getIrrigationRecommendation,
  getIrrigationSchedule,
  getIrrigationSummary,
  getWaterHistory,
  startIrrigation,
  stopIrrigation,
} from "@/lib/api";

export const irrigationService = {
  getRecommendation: getIrrigationRecommendation,
  getSchedule: getIrrigationSchedule,
  getSummary: getIrrigationSummary,
  getHistory: getWaterHistory,
  start: startIrrigation,
  stop: stopIrrigation,
};
