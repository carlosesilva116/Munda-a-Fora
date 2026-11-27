import React, { useState } from "react";
import {
  Image,
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon } from "../components/UI";
import { countries } from "../data/countries";

const navy = "#0B1641";
const blue = "#0055FF";
const background = "#F2F5FB";
const featuredCountries = countries.filter(({ id }) =>
  ["portugal", "japan"].includes(id),
);

export default function HomeScreen({ navigate, openCountry }) {
  const { top } = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const search = query.trim().toLowerCase();
  const destinations = search
    ? countries.filter(({ name }) => name.toLowerCase().includes(search))
    : featuredCountries;

  return (
    <ScrollView style={styles.screen} keyboardShouldPersistTaps="handled">
      <ImageBackground
        source={require("../../assets/world-map-background.png")}
        style={[styles.hero, { paddingTop: top }]}
      >
        <Image
          accessibilityLabel="Mundo a Fora"
          source={require("../../assets/logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />
      </ImageBackground>

      <View style={styles.content}>
        <Text accessibilityRole="header" style={styles.title}>
          {"Seu próximo destino\ncomeça aqui"}
        </Text>

        <View style={styles.search}>
          <Icon name="search-outline" size={22} color="#354868" />
          <TextInput
            accessibilityLabel="Buscar um país"
            style={styles.input}
            placeholder="Buscar um país"
            placeholderTextColor="#354868"
            value={query}
            onChangeText={setQuery}
          />
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Encontrar residentes"
          onPress={() => navigate("residentes")}
          style={styles.residents}
        >
          <View style={styles.residentIcon} accessible={false} importantForAccessibility="no-hide-descendants">
            <Icon name="chatbubble-ellipses" size={30} color={blue} />
            <View style={styles.peopleIcon}>
              <Icon name="person" size={26} color={blue} />
              <Icon name="person" size={24} color={blue} />
            </View>
          </View>
          <View style={styles.residentCopy}>
            <Text style={styles.residentTitle}>Converse com quem já mora lá</Text>
            <Text style={styles.residentDescription}>
              Tire suas dúvidas com residentes e tenha orientações reais.
            </Text>
            <View style={styles.residentAction}>
              <Text style={styles.linkText}>Encontrar residentes</Text>
              <Icon name="arrow-forward" size={17} color={blue} />
            </View>
          </View>
        </Pressable>

        <View style={styles.sectionHeader}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            {search ? "Resultados" : "Destinos em destaque"}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ver todos os países"
            onPress={() => navigate("países")}
            style={styles.allLink}
          >
            <Text style={styles.linkText}>Ver todos</Text>
            <Icon name="chevron-forward" size={15} color={blue} />
          </Pressable>
        </View>

        {destinations.map((country) => (
          <Pressable
            key={country.id}
            accessibilityRole="button"
            accessibilityLabel={`${country.name}, ${country.continent}`}
            onPress={() => openCountry(country)}
            style={styles.destination}
          >
            <Image source={country.image} style={styles.destinationPhoto} resizeMode="cover" />
            <Image
              source={require("../../assets/destination-gradient.png")}
              style={styles.gradient}
              resizeMode="stretch"
              accessible={false}
            />
            <View style={styles.destinationDetails}>
              <View style={styles.destinationCopy}>
                <Text style={styles.destinationName}>{country.name}</Text>
                <Text style={styles.destinationContinent}>{country.continent}</Text>
              </View>
              <View style={styles.arrow}>
                <Icon name="chevron-forward" size={20} color={navy} />
              </View>
            </View>
          </Pressable>
        ))}
        {!destinations.length && (
          <Text style={styles.residentDescription}>Nenhum país encontrado.</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: background },
  hero: { alignItems: "center", justifyContent: "center", backgroundColor: "#00182F", paddingBottom: 12 },
  logo: { width: 178, height: 148 },
  content: {
    marginTop: -14,
    paddingHorizontal: 15,
    paddingTop: 20,
    paddingBottom: 16,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    backgroundColor: background,
  },
  title: { color: navy, textAlign: "center", fontSize: 25, fontWeight: "800", lineHeight: 28, marginBottom: 18 },
  search: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    minHeight: 46,
    borderRadius: 15,
    backgroundColor: "#DCE7F6",
    marginBottom: 24,
  },
  input: { flex: 1, minWidth: 0, paddingVertical: 10, fontSize: 16, color: navy },
  residents: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    padding: 12,
    backgroundColor: "#DDEBFC",
    borderRadius: 16,
  },
  residentIcon: { alignItems: "center", width: 66 },
  peopleIcon: { flexDirection: "row", alignItems: "flex-end", marginTop: -5 },
  residentCopy: { flex: 1 },
  residentTitle: { color: navy, fontSize: 16, fontWeight: "800" },
  residentDescription: { color: "#365C92", fontSize: 14, lineHeight: 17 },
  residentAction: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 3, flexWrap: "wrap" },
  linkText: { color: blue, fontSize: 14, fontWeight: "700" },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 14, marginBottom: 5 },
  sectionTitle: { flex: 1, color: navy, fontSize: 20, fontWeight: "800" },
  allLink: { flexDirection: "row", alignItems: "center", minHeight: 44, gap: 2 },
  destination: {
    aspectRatio: 1.8,
    minHeight: 156,
    borderRadius: 15,
    overflow: "hidden",
    justifyContent: "flex-end",
    backgroundColor: navy,
    marginBottom: 13,
  },
  destinationPhoto: { ...StyleSheet.absoluteFillObject, width: "100%", height: "100%" },
  gradient: { position: "absolute", bottom: 0, width: "100%", height: "65%" },
  destinationDetails: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 15, paddingVertical: 11 },
  destinationCopy: { flex: 1 },
  destinationName: { color: "white", fontSize: 23, fontWeight: "800" },
  destinationContinent: { color: "white", fontSize: 15 },
  arrow: { width: 32, height: 32, borderRadius: 16, backgroundColor: "white", alignItems: "center", justifyContent: "center" },
});
