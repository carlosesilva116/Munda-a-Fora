import React, { useRef, useState } from "react";
import { Text, Pressable, ScrollView, View } from "react-native";
import CountryPicker from "../components/CountryPicker";
import InputField from "../components/InputField";
import { Button, Icon } from "../components/UI";
import { colors, s } from "../styles/theme";

const types = {
  Trabalho: {
    label: "Emprego",
    organization: "Empresa contratante",
    title: "Cargo",
    titleExample: "Ex.: Analista de logística",
    description: "Atividades e responsabilidades",
    descriptionExample: "Descreva a rotina e as principais responsabilidades.",
    requirements: "Experiência e qualificações",
    benefits: "Benefícios",
    details: [["contract", "Tipo de contrato", "Ex.: Efetivo, temporário"], ["schedule", "Jornada", "Ex.: Tempo integral, 40 h por semana"], ["pay", "Faixa salarial e moeda", "Ex.: € 1.500–€ 1.800 por mês"]],
  },
  Educação: {
    label: "Estudos",
    organization: "Instituição de ensino",
    title: "Curso ou programa",
    titleExample: "Ex.: Mestrado em Engenharia",
    description: "Sobre o curso ou programa",
    descriptionExample: "Descreva o conteúdo, os objetivos e a certificação.",
    requirements: "Requisitos de admissão",
    benefits: "Bolsas e auxílios",
    details: [["level", "Nível de ensino", "Ex.: Graduação, mestrado"], ["duration", "Duração", "Ex.: 2 anos"], ["tuition", "Mensalidade ou custo e moeda", "Ex.: € 350 por mês ou gratuito"]],
  },
};

const formats = ["Presencial", "Híbrido", "Remoto"];

function Choices({ label, options, value, onChange, disabled }) {
  return (
    <View style={{ marginBottom: 14, gap: 8 }}>
      <Text style={s.label}>{label}</Text>
      <View style={[s.row, { flexWrap: "wrap" }]}>
        {options.map(([key, name]) => (
          <Pressable key={key} accessibilityRole="radio" accessibilityState={{ selected: value === key, disabled }}
            disabled={disabled} onPress={() => onChange(key)}
            style={[s.chip, value === key && { backgroundColor: colors.blue }]}>
            <Text style={[s.chipText, value === key && { color: "white" }]}>{name}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export default function AddEmpresaProjetoScreen({ companyName = "", onSave, onCancel }) {
  const [service, setService] = useState("Trabalho");
  const [draft, setDraft] = useState({ company: companyName, vacancies: "1", format: "Presencial" });
  const [details, setDetails] = useState({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const pending = useRef(false);
  const type = types[service];
  const typed = details[service] || {};

  function change(key, value) {
    setDraft((old) => ({ ...old, [key]: value }));
  }

  function field(key, label, placeholder, props) {
    return <InputField label={label} value={draft[key] || ""} onChangeText={(value) => change(key, value)}
      placeholder={placeholder} editable={!saving} {...props} />;
  }

  async function submit() {
    if (pending.current) return;
    const { company, title, description, vacancies, city, state, country, format, contact, deadline } = draft;
    if (![company, title, description, country].every((value) => value?.trim()) || (format !== "Remoto" && !city?.trim())) {
      setError("Preencha instituição ou empresa, título, descrição, país e cidade quando indicada.");
      return;
    }
    if (!/^\d+$/.test(vacancies.trim()) || Number(vacancies) < 1 || Number(vacancies) > 2147483647) {
      setError("Informe uma quantidade inteira e válida de vagas.");
      return;
    }
    const date = deadline?.trim();
    if (date) {
      const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(date);
      const iso = match && `${match[3]}-${match[2]}-${match[1]}`;
      const parsed = iso && new Date(iso + "T00:00:00Z");
      if (!parsed || Number.isNaN(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== iso) {
        setError("Informe um prazo válido no formato DD/MM/AAAA.");
        return;
      }
    }

    const summary = [
      `Modalidade: ${format}`,
      ...type.details.flatMap(([key, label]) => typed[key]?.trim() ? [`${label}: ${typed[key].trim()}`] : []),
      ...(date ? [`Inscrições até: ${date}`] : []),
    ].join("\n");

    pending.current = true;
    setSaving(true);
    setError("");
    try {
      await onSave({
        id: String(Date.now()),
        companyName: company.trim(),
        service,
        title: title.trim(),
        description: `${summary}\n\n${description.trim()}`,
        requirements: typed.requirements?.trim() || "",
        benefits: typed.benefits?.trim() || "",
        contact: contact?.trim() || "",
        vacancies: String(Number(vacancies)),
        city: city?.trim() || "",
        state: state?.trim() || "",
        country,
        createdAt: new Date().toISOString(),
      });
    } catch (e) {
      setError(e.message || "Não foi possível publicar a vaga. Tente novamente.");
    } finally {
      pending.current = false;
      setSaving(false);
    }
  }

  function typeField(key, label, placeholder, multiline = false) {
    return (
      <InputField key={key} label={label} placeholder={placeholder} value={typed[key] || ""}
        multiline={multiline} editable={!saving} onChangeText={(value) => setDetails((old) => ({
          ...old, [service]: { ...old[service], [key]: value },
        }))} />
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} keyboardShouldPersistTaps="handled" contentContainerStyle={s.page}>
      <Pressable accessibilityRole="button" disabled={saving} onPress={onCancel} style={[s.row, { marginBottom: 16 }]}>
        <Icon name="arrow-back" size={20} /><Text style={s.text}>Voltar à área da empresa</Text>
      </Pressable>
      <Text accessibilityRole="header" style={s.title}>Publicar vaga</Text>
      <View style={s.card}>
        <Choices label="Tipo de vaga" options={Object.entries(types).map(([key, item]) => [key, item.label])}
          value={service} disabled={saving} onChange={(value) => { setService(value); setError(""); }} />
        {field("company", type.organization + " *")}
        {field("title", type.title + " *", type.titleExample)}
        {field("description", type.description + " *", type.descriptionExample, { multiline: true })}
        {field("vacancies", "Quantidade de vagas *", "Ex.: 5", { keyboardType: "number-pad" })}
      </View>

      <Text style={s.section}>Detalhes da oportunidade</Text>
      <View style={s.card}>
        <Choices label="Modalidade" options={formats.map((format) => [format, format])} value={draft.format}
          onChange={(value) => change("format", value)} disabled={saving} />
        {type.details.map(([key, label, placeholder]) => typeField(key, label, placeholder))}
        {typeField("requirements", type.requirements, "Informe os critérios para se candidatar.", true)}
        {typeField("benefits", type.benefits, "Informe o que a vaga oferece.", true)}
      </View>

      <Text style={s.section}>Localização</Text>
      <View style={s.card}>
        <CountryPicker label="País da vaga *" value={draft.country} onChange={(value) => change("country", value)} disabled={saving} />
        {field("city", draft.format === "Remoto" ? "Cidade" : "Cidade *")}
        {field("state", "Estado / província")}
      </View>

      <Text style={s.section}>Candidatura</Text>
      <View style={s.card}>
        {field("deadline", "Prazo de inscrição", "DD/MM/AAAA")}
        {field("contact", "Contato ou link de inscrição", "E-mail, telefone ou site", { autoCapitalize: "none" })}
      </View>
      {!!error && <Text accessibilityRole="alert" style={[s.text, { color: "#B42318" }]}>{error}</Text>}
      <Button title={saving ? "Publicando…" : "Publicar vaga"} onPress={submit} disabled={saving} />
      <Button title="Cancelar" onPress={onCancel} disabled={saving} outline />
    </ScrollView>
  );
}
