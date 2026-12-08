import React, { useState } from "react";
import { View, Text, ScrollView } from "react-native";
import { colors, s } from "../styles/theme";
import { ui } from "../components/ProfileUI";
import DeleteProjectButton from "../components/DeleteProjectButton";
import CountryPicker from "../components/CountryPicker";
import InputField from "../components/InputField";
import { Icon, Button } from "../components/UI";

const fields = [
  ["companyName", "Nome comercial", "Nome público da empresa", true],
  ["companyCountry", "País de registro", "", true],
  ["originCountry", "País de origem", "", true],
  ["companyId", "Identificador empresarial", "CNPJ, NIF ou registro equivalente", true],
  ["industry", "Setor de atuação", "Ex.: Tecnologia"],
  ["website", "Site oficial", "https://"],
  ["companyBio", "Sobre a empresa", "Descreva sua organização"],
];

export default function CompanyProfileScreen({ profile, setProfile, onLogout, projects, onDeleteProject }) {
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");

  function change(key, value) {
    setDraft((old) => ({ ...old, [key]: value }));
  }

  async function save() {
    if (saving) return;
    if (fields.some(([key, , , required]) => required && !draft[key]?.trim())) {
      setFeedback("Preencha os campos marcados com *.");
      return;
    }

    setSaving(true);
    setFeedback("");
    try {
      await setProfile({
        ...profile,
        ...Object.fromEntries(fields.map(([key]) => [key, draft[key]?.trim() || ""])),
      });
      setDraft(null);
      setFeedback("Perfil atualizado.");
    } catch (e) {
      setFeedback(e.message || "Não foi possível salvar o perfil.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
      <Text style={ui.brand}>MUNDO A FORA</Text>
      <Text accessibilityRole="header" style={s.title}>Perfil da empresa</Text>

      <View style={s.card}>
        <View style={s.row}>
          <View style={{ padding: 14, borderRadius: 16, backgroundColor: colors.pale }}>
            <Icon name="business-outline" size={28} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.label}>{profile.companyName || profile.name || "Sua empresa"}</Text>
            {!!profile.industry && <Text style={s.text}>{profile.industry}</Text>}
          </View>
        </View>
        {!draft && (
          <View style={{ marginTop: 12 }}>
            <Button title="Editar perfil" onPress={() => { setDraft({ ...profile }); setFeedback(""); }} />
          </View>
        )}
      </View>

      <Text style={s.section}>Dados da empresa</Text>
      <View style={s.card}>
        {draft ? (
          <>
            {fields.map(([key, label, placeholder, required]) => {
              const fieldLabel = required ? label + " *" : label;
              return key === "companyCountry" || key === "originCountry" ? (
                <CountryPicker key={key} label={fieldLabel} value={draft[key]} disabled={saving}
                  onChange={(value) => change(key, value)} />
              ) : (
                <InputField key={key} label={fieldLabel} value={draft[key] || ""} placeholder={placeholder}
                  editable={!saving} onChangeText={(value) => change(key, value)} multiline={key === "companyBio"}
                  autoCapitalize={key === "website" ? "none" : key === "companyId" ? "characters" : "sentences"} />
              );
            })}
            <Button title={saving ? "Salvando…" : "Salvar perfil"} onPress={save} disabled={saving} />
            <Button title="Cancelar" onPress={() => { setDraft(null); setFeedback(""); }} disabled={saving} outline />
          </>
        ) : fields.filter(([key]) => key !== "companyId" && key !== "companyName").map(([key, label]) => (
          <View key={key} style={{ paddingVertical: 8 }}>
            <Text style={ui.label}>{label}</Text>
            <Text style={s.text}>{profile[key] || "Não informado"}</Text>
          </View>
        ))}
        {!!feedback && <Text accessibilityRole="alert" style={s.text}>{feedback}</Text>}
      </View>

      <Text style={s.section}>Vagas publicadas</Text>
      {projects.length === 0 && <Text style={s.text}>Nenhuma vaga publicada.</Text>}
      {projects.map((project) => (
        <View key={project.id} style={s.card}>
          <Text style={s.label}>{project.title || project.service}</Text>
          <Text style={s.text}>{[project.city, project.country].filter(Boolean).join(", ")}</Text>
          <DeleteProjectButton project={project} onDelete={onDeleteProject} />
        </View>
      ))}
      <View style={{ marginTop: 20 }}>
        <Button title="Sair da conta" onPress={onLogout} disabled={saving} outline />
      </View>
    </ScrollView>
  );
}
