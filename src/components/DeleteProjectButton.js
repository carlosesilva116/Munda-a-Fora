import React, { useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { colors } from "../styles/theme";

export default function DeleteProjectButton({ project, onDelete }) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);

  async function confirm() {
    if (pending.current) return;
    pending.current = true;
    setDeleting(true);
    setError("");
    try {
      await onDelete(project.id);
    } catch (e) {
      setError(e.message || "Tente novamente.");
    } finally {
      pending.current = false;
      setDeleting(false);
    }
  }

  const danger = { color: "#B42318", fontWeight: "700" };
  return (
    <View style={{ marginTop: 12, gap: 8 }}>
      {confirming ? (
        <>
          <Text style={{ color: colors.text }}>Excluir esta publicação e as candidaturas vinculadas?</Text>
          {!!error && <Text accessibilityRole="alert" style={danger}>Não foi possível excluir. {error}</Text>}
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 16 }}>
            <Pressable accessibilityRole="button" disabled={deleting} onPress={confirm} style={{ paddingVertical: 8 }}>
              <Text style={danger}>{deleting ? "Excluindo…" : "Confirmar exclusão"}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" disabled={deleting} onPress={() => { setConfirming(false); setError(""); }} style={{ paddingVertical: 8 }}>
              <Text style={{ color: colors.navy }}>Cancelar</Text>
            </Pressable>
          </View>
        </>
      ) : (
        <Pressable accessibilityRole="button" accessibilityLabel={`Excluir vaga ${project.title || ""}`.trim()}
          onPress={() => setConfirming(true)} style={{ alignSelf: "flex-start", paddingVertical: 8 }}>
          <Text style={danger}>Excluir vaga</Text>
        </Pressable>
      )}
    </View>
  );
}
