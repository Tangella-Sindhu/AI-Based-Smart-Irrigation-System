import { createField, deleteField, getFields, updateField, getStates, getDistricts, getVillages, getCrops, getSoils, getWaterSources, getIrrigationMethods } from "@/lib/api";

export const fieldService = {
  getFields,
  createField,
  updateField,
  deleteField,
  getStates,
  getDistricts,
  getVillages,
  getCrops,
  getSoils,
  getWaterSources,
  getIrrigationMethods,
};
