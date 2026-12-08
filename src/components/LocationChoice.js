import React from "react";
import { Pressable, Text, View } from "react-native";
import { ui } from "./ProfileUI";
import { Icon } from "./UI";

const choiceStyle = [ui.input, { flexDirection: "row", alignItems: "center", gap: 10 }];

export default function LocationChoice({ label, value, placeholder, disabled, open, toggle, children }) {
  return (
    <View>
      <Text style={ui.label}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ expanded: open, disabled }}
        disabled={disabled}
        onPress={toggle}
        style={choiceStyle}
      >
        <Text style={[ui.body, { flex: 1 }]}>{value || placeholder}</Text>
        <Icon name={open ? "chevron-up" : "chevron-down"} size={18} />
      </Pressable>
      {open && children}
    </View>
  );
}
