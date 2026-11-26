"use client";

import { createContext, useContext, useState } from "react";

const FieldContext = createContext();

export function FieldProvider({ children }) {
  const [selectedField, setSelectedField] = useState(null);

  return (
    <FieldContext.Provider
      value={{
        selectedField,
        setSelectedField,
      }}
    >
      {children}
    </FieldContext.Provider>
  );
}

export function useField() {
  return useContext(FieldContext);
}