import React, { useState } from "react";
import { Pressable, Text } from "react-native";
import { Icon } from "./UI";
import { Flag, countryName, ui } from "./ProfileUI";
import LocationChoice from "./LocationChoice";
import { countryOptions } from "../data/countries";

export default function CountryPicker({
  label, value, onChange, valueKey = "name", options = countryOptions, clearLabel, disabled,
}) {
  const [open, setOpen] = useState(false);
  const selected = options.find((item) => item[valueKey] === value);
  const displayValue = selected?.name || (valueKey === "code" ? countryName(value) : value);

  function choose(next) {
    onChange(next);
    setOpen(false);
  }

  return (
    <LocationChoice label={label} value={displayValue} placeholder="Selecione um país"
      disabled={disabled} open={open} toggle={() => setOpen((current) => !current)}>
      {options.map((item) => (
        <Pressable key={item.code} accessibilityRole="button" disabled={disabled}
          accessibilityState={{ selected: item[valueKey] === value }}
          onPress={() => choose(item[valueKey])} style={ui.detail}>
          <Flag code={item.code} size={20} />
          <Text style={[ui.body, { flex: 1 }]}>{item.name}</Text>
          {item[valueKey] === value && <Icon name="checkmark" size={18} />}
        </Pressable>
      ))}
      {clearLabel && (
        <Pressable accessibilityRole="button" disabled={disabled} onPress={() => choose("")} style={ui.detail}>
          <Text style={ui.body}>{clearLabel}</Text>
        </Pressable>
      )}
    </LocationChoice>
  );
}
