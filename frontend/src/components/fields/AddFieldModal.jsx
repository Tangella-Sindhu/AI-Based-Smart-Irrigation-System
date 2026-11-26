"use client";

import { useEffect, useState } from "react";
import { X, Sprout } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fieldService } from "@/services/fieldService";
import SpeakButton from "@/components/common/SpeakButton";
import { useLanguage } from "@/context/LanguageContext";

const ALLOWED_CROPS = ["Cotton", "Maize", "Rice"];

export default function AddFieldModal({
  onClose,
  onSuccess,
  editField = null,
}) {
  const { language } = useLanguage();

  const [formData, setFormData] = useState(
    editField || {
      field_name: "",
      crop_name: "",
      area: "",
      state_id: "",
      district_id: "",
      village_id: "",
      soil_name: "",
      water_source: "Groundwater",
      irrigation_method: "Drip",
      sowing_date: "",
      mulching_used: "No",
    }
  );

  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [villages, setVillages] = useState([]);

  const [crops, setCrops] = useState([]);
  const [soils, setSoils] = useState([]);
  const [waterSources, setWaterSources] = useState([]);
  const [irrigationMethods, setIrrigationMethods] = useState([]);

  // ============================================================
  // INITIALIZE FORM LOOKUPS
  // ============================================================

  useEffect(() => {
    async function initLocations() {
      try {
        const stateList = await fieldService.getStates();
        setStates(stateList);

        const [
          cropList,
          soilList,
          waterList,
          irrigList,
        ] = await Promise.all([
          fieldService.getCrops(),
          fieldService.getSoils(),
          fieldService.getWaterSources(),
          fieldService.getIrrigationMethods(),
        ]);

        // ======================================================
        // ONLY ML-SUPPORTED CROPS
        // Cotton, Maize and Rice
        // ======================================================

        const filteredCrops = cropList.filter((crop) =>
          ALLOWED_CROPS.includes(
            String(crop).trim()
          )
        );

        setCrops(filteredCrops);

        setSoils(soilList);
        setWaterSources(waterList);
        setIrrigationMethods(irrigList);

        if (formData.state_id) {
          const districtList =
            await fieldService.getDistricts(
              formData.state_id
            );

          setDistricts(districtList);
        }

        if (formData.district_id) {
          const villageList =
            await fieldService.getVillages(
              formData.district_id
            );

          setVillages(villageList);
        }
      } catch (err) {
        console.error(
          "Failed to initialize form lookups:",
          err
        );
      }
    }

    initLocations();
  }, []);

  // ============================================================
  // HANDLE FORM CHANGE
  // ============================================================

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // ============================================================
  // STATE CHANGE
  // ============================================================

  const handleStateChange = async (e) => {
    const selectedStateId = e.target.value;

    setFormData((prev) => ({
      ...prev,
      state_id: selectedStateId,
      district_id: "",
      village_id: "",
    }));

    setDistricts([]);
    setVillages([]);

    if (selectedStateId) {
      try {
        const dists =
          await fieldService.getDistricts(
            selectedStateId
          );

        setDistricts(dists);
      } catch (err) {
        console.error(
          "Failed to fetch districts:",
          err
        );
      }
    }
  };

  // ============================================================
  // DISTRICT CHANGE
  // ============================================================

  const handleDistrictChange = async (e) => {
    const selectedDistrictId = e.target.value;

    setFormData((prev) => ({
      ...prev,
      district_id: selectedDistrictId,
      village_id: "",
    }));

    setVillages([]);

    if (selectedDistrictId) {
      try {
        const vils =
          await fieldService.getVillages(
            selectedDistrictId
          );

        setVillages(vils);
      } catch (err) {
        console.error(
          "Failed to fetch villages:",
          err
        );
      }
    }
  };

  // ============================================================
  // VILLAGE CHANGE
  // ============================================================

  const handleVillageChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      village_id: e.target.value,
    }));
  };

  // ============================================================
  // SUBMIT
  // ============================================================

  const handleSubmit = async () => {
    if (
      !formData.state_id ||
      !formData.district_id ||
      !formData.village_id
    ) {
      alert(
        "Please select State, District, and Village."
      );
      return;
    }

    // ========================================================
    // SAFETY CHECK
    // Prevent unsupported crops from being submitted
    // ========================================================

    if (!ALLOWED_CROPS.includes(formData.crop_name)) {
      alert(
        "Please select one of the supported crops: Cotton, Maize, or Rice."
      );
      return;
    }

    const payload = {
      field_name: formData.field_name,
      crop_name: formData.crop_name,
      area: Number(formData.area),
      state_id: Number(formData.state_id),
      district_id: Number(formData.district_id),
      village_id: Number(formData.village_id),
      soil_name: formData.soil_name,
      water_source: formData.water_source,
      irrigation_method: formData.irrigation_method,
      status: "Active",
      sowing_date:
        formData.sowing_date || null,
      mulching_used:
        formData.mulching_used || "No",
    };

    try {
      if (editField) {
        await fieldService.updateField(
          editField.field_id,
          payload
        );
      } else {
        await fieldService.createField(payload);
      }

      onSuccess();
      onClose();
    } catch (error) {
      console.error(error);
      alert("Failed to save field.");
    }
  };

  // ============================================================
  // STYLES
  // ============================================================

  const selectClass = `
    w-full
    rounded-lg
    border
    border-slate-300
    bg-white
    p-3
    text-slate-900
    outline-none
    transition
    focus:border-emerald-500
    focus:ring-2
    focus:ring-emerald-500/20
    dark:border-slate-600
    dark:bg-slate-800
    dark:text-white
    dark:focus:border-emerald-400
    dark:focus:ring-emerald-400/20
    dark:[color-scheme:dark]
  `;

  const disabledSelectClass = `
    w-full
    rounded-lg
    border
    border-slate-300
    bg-slate-100
    p-3
    text-slate-500
    outline-none
    cursor-not-allowed
    dark:border-slate-600
    dark:bg-slate-700
    dark:text-slate-400
    dark:[color-scheme:dark]
  `;

  const labelClass = `
    mb-2
    block
    text-sm
    font-medium
    text-slate-700
    dark:text-slate-200
  `;

  // ============================================================
  // UI
  // ============================================================

  return (
    <div
      className="
        fixed
        inset-0
        z-50
        flex
        items-center
        justify-center
        bg-black/50
        p-3
        backdrop-blur-sm
        sm:p-4
      "
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="
          flex
          max-h-[94vh]
          w-full
          max-w-3xl
          flex-col
          overflow-hidden
          rounded-2xl
          border
          border-slate-200
          bg-white
          shadow-2xl
          dark:border-slate-700
          dark:bg-slate-900
        "
      >
        {/* =====================================================
            HEADER
        ===================================================== */}

        <div
          className="
            flex
            shrink-0
            items-center
            justify-between
            border-b
            border-slate-200
            px-5
            py-4
            sm:px-6
            dark:border-slate-700
          "
        >
          <div className="flex items-center gap-3">
            <div
              className="
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-emerald-100
                dark:bg-emerald-900/40
              "
            >
              <Sprout
                className="
                  h-6
                  w-6
                  text-green-600
                  dark:text-green-400
                "
              />
            </div>

            <h2
              className="
                text-xl
                font-bold
                text-slate-900
                sm:text-2xl
                dark:text-white
              "
            >
              {editField
                ? "Edit Field"
                : "Add New Field"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="
              flex
              h-9
              w-9
              items-center
              justify-center
              rounded-lg
              text-slate-500
              transition
              hover:bg-slate-100
              hover:text-slate-900
              dark:text-slate-400
              dark:hover:bg-slate-800
              dark:hover:text-white
            "
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* =====================================================
            FORM
        ===================================================== */}

        <div
          className="
            flex-1
            overflow-y-auto
            px-5
            py-5
            sm:px-6
          "
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

            {/* =================================================
                FIELD NAME
            ================================================= */}

            <div className="sm:col-span-2">
              <label className={labelClass}>
                Field Name
              </label>

              <div className="flex items-center gap-2">
                <Input
                  name="field_name"
                  value={formData.field_name}
                  onChange={handleChange}
                  className="
                    border-slate-300
                    bg-white
                    text-slate-900
                    placeholder:text-slate-400
                    focus:border-emerald-500
                    focus:ring-emerald-500/20
                    dark:border-slate-600
                    dark:bg-slate-800
                    dark:text-white
                    dark:placeholder:text-slate-500
                    dark:focus:border-emerald-400
                  "
                />

                <SpeakButton
                  onChange={(text) =>
                    setFormData((prev) => ({
                      ...prev,
                      field_name: text,
                    }))
                  }
                  language={language}
                />
              </div>
            </div>

            {/* =================================================
                CROP
            ================================================= */}

            <div>
              <label className={labelClass}>
                Crop
              </label>

              <select
                className={selectClass}
                name="crop_name"
                value={formData.crop_name}
                onChange={handleChange}
              >
                <option value="">
                  Select Crop
                </option>

                {crops.map((crop, index) => (
                  <option
                    key={`${crop}-${index}`}
                    value={crop}
                  >
                    {crop}
                  </option>
                ))}
              </select>
            </div>

            {/* =================================================
                AREA
            ================================================= */}

            <div>
              <label className={labelClass}>
                Area (Acres)
              </label>

              <Input
                type="number"
                name="area"
                value={formData.area}
                onChange={handleChange}
                className="
                  border-slate-300
                  bg-white
                  text-slate-900
                  focus:border-emerald-500
                  dark:border-slate-600
                  dark:bg-slate-800
                  dark:text-white
                  dark:focus:border-emerald-400
                "
              />
            </div>

            {/* =================================================
                STATE
            ================================================= */}

            <div>
              <label className={labelClass}>
                State
              </label>

              <select
                className={selectClass}
                name="state_id"
                value={formData.state_id}
                onChange={handleStateChange}
              >
                <option value="">
                  Select State
                </option>

                {states.map((st) => (
                  <option
                    key={st.state_id}
                    value={st.state_id}
                  >
                    {st.state_name}
                  </option>
                ))}
              </select>
            </div>

            {/* =================================================
                DISTRICT
            ================================================= */}

            <div>
              <label className={labelClass}>
                District
              </label>

              <select
                className={
                  formData.state_id
                    ? selectClass
                    : disabledSelectClass
                }
                name="district_id"
                value={formData.district_id}
                onChange={handleDistrictChange}
                disabled={!formData.state_id}
              >
                <option value="">
                  Select District
                </option>

                {districts.map((dt) => (
                  <option
                    key={dt.district_id}
                    value={dt.district_id}
                  >
                    {dt.district_name}
                  </option>
                ))}
              </select>
            </div>

            {/* =================================================
                VILLAGE
            ================================================= */}

            <div>
              <label className={labelClass}>
                Village
              </label>

              <select
                className={
                  formData.district_id
                    ? selectClass
                    : disabledSelectClass
                }
                name="village_id"
                value={formData.village_id}
                onChange={handleVillageChange}
                disabled={!formData.district_id}
              >
                <option value="">
                  Select Village
                </option>

                {villages.map((vl) => (
                  <option
                    key={vl.village_id}
                    value={vl.village_id}
                  >
                    {vl.village_name}
                  </option>
                ))}
              </select>
            </div>

            {/* =================================================
                SOIL
            ================================================= */}

            <div>
              <label className={labelClass}>
                Soil Type
              </label>

              <select
                className={selectClass}
                name="soil_name"
                value={formData.soil_name}
                onChange={handleChange}
              >
                <option value="">
                  Select Soil
                </option>

                {soils.map((soil, index) => (
                  <option
                    key={`${soil}-${index}`}
                    value={soil}
                  >
                    {soil}
                  </option>
                ))}
              </select>
            </div>

            {/* =================================================
                WATER SOURCE
            ================================================= */}

            <div>
              <label className={labelClass}>
                Water Source
              </label>

              <select
                className={selectClass}
                name="water_source"
                value={formData.water_source}
                onChange={handleChange}
              >
                {waterSources.map(
                  (source, index) => (
                    <option
                      key={`${source}-${index}`}
                      value={source}
                    >
                      {source}
                    </option>
                  )
                )}
              </select>
            </div>

            {/* =================================================
                IRRIGATION METHOD
            ================================================= */}

            <div>
              <label className={labelClass}>
                Irrigation Method
              </label>

              <select
                className={selectClass}
                name="irrigation_method"
                value={formData.irrigation_method}
                onChange={handleChange}
              >
                {irrigationMethods.map(
                  (method, index) => (
                    <option
                      key={`${method}-${index}`}
                      value={method}
                    >
                      {method}
                    </option>
                  )
                )}
              </select>
            </div>

            {/* =================================================
                SOWING DATE
            ================================================= */}

            <div>
              <label className={labelClass}>
                Sowing Date
              </label>

              <div className="relative">
                <Input
                  type="date"
                  name="sowing_date"
                  value={
                    formData.sowing_date || ""
                  }
                  onChange={handleChange}
                  className="
                    cursor-pointer
                    pr-12
                    border-slate-300
                    bg-white
                    text-slate-900
                    focus:border-emerald-500
                    dark:border-slate-600
                    dark:bg-slate-800
                    dark:text-white
                    dark:focus:border-emerald-400
                    dark:[color-scheme:dark]
                  "
                  onClick={(e) => {
                    if (
                      e.currentTarget.showPicker
                    ) {
                      e.currentTarget.showPicker();
                    }
                  }}
                />

                <button
                  type="button"
                  onClick={(e) => {
                    const input =
                      e.currentTarget
                        .previousElementSibling;

                    if (input?.showPicker) {
                      input.showPicker();
                    }
                  }}
                  className="
                    absolute
                    right-3
                    top-1/2
                    -translate-y-1/2
                    text-slate-500
                    transition
                    hover:text-emerald-600
                    dark:text-slate-400
                    dark:hover:text-emerald-400
                  "
                  aria-label="Open calendar"
                >
                  📅
                </button>
              </div>
            </div>

            {/* =================================================
                MULCHING
            ================================================= */}

            <div>
              <label className={labelClass}>
                Mulching Used
              </label>

              <select
                className={selectClass}
                name="mulching_used"
                value={formData.mulching_used}
                onChange={handleChange}
              >
                <option value="No">
                  No
                </option>

                <option value="Yes">
                  Yes
                </option>
              </select>
            </div>

          </div>
        </div>

        {/* =====================================================
            FOOTER
        ===================================================== */}

        <div
          className="
            flex
            shrink-0
            flex-col-reverse
            gap-3
            border-t
            border-slate-200
            bg-white
            px-5
            py-4
            sm:flex-row
            sm:justify-end
            sm:px-6
            dark:border-slate-700
            dark:bg-slate-900
          "
        >
          <Button
            variant="outline"
            onClick={onClose}
            className="
              w-full
              border-slate-300
              bg-white
              text-slate-700
              hover:bg-slate-100
              dark:border-slate-600
              dark:bg-slate-800
              dark:text-slate-200
              dark:hover:bg-slate-700
              sm:w-auto
            "
          >
            Cancel
          </Button>

          <Button
            onClick={handleSubmit}
            className="
              w-full
              bg-emerald-600
              text-white
              hover:bg-emerald-700
              dark:bg-emerald-600
              dark:hover:bg-emerald-500
              sm:w-auto
            "
          >
            {editField
              ? "Update Field"
              : "Save Field"}
          </Button>
        </div>
      </div>
    </div>
  );
}