import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, Pressable, ActivityIndicator } from "react-native";
import { countries, residents } from "../data/countries";
import { s, colors } from "../styles/theme";
import { Button, Icon } from "../components/UI";
import { Avatar } from "../components/ProfileUI";

const tabs = [
  { id: "residents", label: "Residentes" },
  { id: "planning", label: "Mesmo destino" },
];

export default function ResidentsScreen({
  filter, clearFilter, openChat, residents: savedResidents, destination, userId, loadPlanning, openProfile,
}) {
  const [tab, setTab] = useState("residents");
  const [planning, setPlanning] = useState({ status: "idle", people: [] });
  const planningTab = tab === "planning";
  const match = countries.find(({ name }) =>
    name.toLocaleLowerCase("pt-BR") === (destination || "").trim().toLocaleLowerCase("pt-BR")
  );

  useEffect(() => {
    if (!planningTab || !match || !userId || !loadPlanning) return;
    let cancelled = false;
    setPlanning({ status: "loading", people: [] });
    loadPlanning(match.name, userId).then(
      (people) => {
        if (!cancelled) setPlanning({ status: "ready", people });
      },
      () => {
        if (!cancelled) setPlanning({ status: "error", people: [] });
      }
    );
    return () => { cancelled = true; };
  }, [planningTab, match, userId, loadPlanning]);

  const sourceResidents = savedResidents ?? residents;
  const list = planningTab
    ? planning.people
    : sourceResidents.filter((person) => person.id !== userId && (!filter || person.countryId === filter));

  return (
    <ScrollView contentContainerStyle={s.page}>
      <Text accessibilityRole="header" style={s.title}>Encontrar pessoas</Text>
      <View accessibilityRole="tablist" style={[s.row, { flexWrap: "wrap", marginBottom: 16 }]}>
        {tabs.map(({ id, label }) => (
          <Pressable
            key={id}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected: tab === id }}
            onPress={() => setTab(id)}
            style={[s.chip, tab === id && { backgroundColor: colors.blue }]}
          >
            <Text style={[s.chipText, tab === id && { color: "white" }]}>{label}</Text>
          </Pressable>
        ))}
      </View>

      {!planningTab && filter && (
        <Button title="Mostrar todos os países" onPress={clearFilter} outline />
      )}
      {planningTab && (
        <Text style={s.subtitle}>{match ? `Pessoas que planejam ir para ${match.name}` : "Escolha um país de interesse no seu perfil para encontrar pessoas com o mesmo plano."}</Text>
      )}
      {planningTab && !match && <Button title="Abrir meu perfil" onPress={openProfile} outline />}
      {planningTab && match && planning.status === "loading" && (
        <ActivityIndicator color={colors.blue} accessibilityLabel="Buscando pessoas" />
      )}
      {planningTab && match && planning.status === "error" && (
        <Text accessibilityRole="alert" style={s.text}>Não foi possível buscar pessoas. Troque de aba e tente novamente.</Text>
      )}
      {planningTab && match && planning.status === "idle" && !loadPlanning && (
        <Text style={s.text}>A busca por pessoas com o mesmo destino precisa de conexão com o serviço do app.</Text>
      )}
      {!list.length && (!planningTab || planning.status === "ready") && (
        <View style={s.card}>
          <Text style={s.label}>{planningTab ? "Ninguém com esse destino por enquanto" : "Nenhum residente encontrado"}</Text>
        </View>
      )}
      {list.map((person) => (
        <View key={person.id} style={s.card}>
          <View style={s.row}>
            {planningTab ? (
              <Avatar uri={person.avatarUrl} name={person.name} size={44} />
            ) : (
              <View style={{ padding: 14, backgroundColor: colors.pale, borderRadius: 30 }}>
                <Icon name="person" />
              </View>
            )}
            <View style={{ flex: 1 }}>
              <Text style={s.label}>{person.name}</Text>
              <Text style={s.text}>
                {planningTab
                  ? `Planeja ir para ${match?.name || person.destination}`
                  : [person.city, countries.find((country) => country.id === person.countryId)?.name].filter(Boolean).join(", ") || "Localização não informada"}
              </Text>
            </View>
          </View>
          {!!person.bio && <Text style={[s.text, { marginTop: 12 }]}>{person.bio}</Text>}
          <Button title="Iniciar conversa" onPress={() => openChat(person)} />
        </View>
      ))}
    </ScrollView>
  );
}
