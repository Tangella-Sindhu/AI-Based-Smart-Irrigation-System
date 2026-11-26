import { api } from "@/lib/api";

export const masterService = {
  async getCrops() {
    const response = await api.get("/master/crops");
    return response.data;
  },

  async getSoils() {
    const response = await api.get("/master/soils");
    return response.data;
  },
};