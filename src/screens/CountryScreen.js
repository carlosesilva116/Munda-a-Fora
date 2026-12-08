import React, { useState } from "react";
import {
  Alert,
  Image,
  ImageBackground,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { Button, Icon } from "../components/UI";
import { countryGuides, guideReviewedOn } from "../data/countryGuides";
import { colors, s } from "../styles/theme";

const sections = [
  { id: "culture", label: "Cultura", title: "Cultura e costumes", icon: "earth-outline" },
  { id: "entry", label: "Entrada", title: "Como entrar no país", icon: "airplane-outline" },
  { id: "visas", label: "Vistos", title: "Vistos e residência", icon: "document-text-outline" },
  { id: "citizenship", label: "Cidadania", title: "Como obter a cidadania", icon: "shield-checkmark-outline" },
];

const heroGradient = require("../../assets/destination-gradient.png");

async function openSource(url) {
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert("Fonte indisponível", "Tente abrir o link novamente.");
  }
}

export default function CountryScreen({
  country,
  back,
  findResidents,
  favorites,
  toggleFavorite,
}) {
  const [selected, setSelected] = useState(sections[0]);
  const { width } = useWindowDimensions();
  const guide = countryGuides[country.id];
  const isFavorite = favorites.includes(country.id);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ImageBackground source={country.image} style={styles.hero} resizeMode="cover">
        <Image source={heroGradient} style={styles.heroGradient} resizeMode="stretch" accessible={false} />
        <View style={styles.heroActions}>
          <Pressable accessibilityRole="button" accessibilityLabel="Voltar para países" style={styles.heroButton} onPress={back}>
            <Icon name="arrow-back" color="white" size={22} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}
            style={styles.heroButton}
            onPress={() => toggleFavorite(country.id)}
          >
            <Icon name={isFavorite ? "heart" : "heart-outline"} color="white" size={22} />
          </Pressable>
        </View>
        <View style={styles.heroCopy}>
          <Text style={styles.continent}>{country.continent}</Text>
          <Text accessibilityRole="header" style={styles.countryName}>{country.name}</Text>
        </View>
      </ImageBackground>

      <Text style={s.text}>{country.summary}</Text>

      <View style={styles.facts}>
        <View style={styles.fact}>
          <Icon name="chatbubble-ellipses-outline" size={19} />
          <Text style={styles.caption}>Idioma</Text>
          <Text style={styles.factValue}>{country.language}</Text>
        </View>
        <View style={styles.fact}>
          <Icon name="wallet-outline" size={19} />
          <Text style={styles.caption}>Moeda{guide ? ` · ${guide.currencyCode}` : ""}</Text>
          <Text style={styles.factValue}>{country.currency}</Text>
        </View>
      </View>

      {guide && (
        <>
          <View style={styles.entry}>
            <Icon name="airplane-outline" size={22} />
            <View style={styles.flex}>
              <Text style={styles.caption}>Turismo para brasileiros</Text>
              <Text style={styles.factValue}>{guide.entrySummary}</Text>
            </View>
          </View>

          <View accessibilityRole="tablist" style={styles.tabs}>
            {sections.map((section) => {
              const active = selected.id === section.id;
              return (
                <Pressable
                  key={section.id}
                  accessibilityRole="tab"
                  accessibilityLabel={section.label}
                  accessibilityState={{ selected: active }}
                  onPress={() => setSelected(section)}
                  style={[
                    styles.tab,
                    { flexBasis: width < 560 ? "45%" : "20%" },
                    active && styles.activeTab,
                  ]}
                >
                  <Icon name={section.icon} size={18} color={active ? "white" : colors.blue} />
                  <Text style={[styles.tabText, active && styles.activeText]}>{section.label}</Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.panel}>
            <Text accessibilityRole="header" style={styles.panelTitle}>{selected.title}</Text>
            <Text style={s.text}>{guide[selected.id]}</Text>
            {selected.id === "culture" && (
              <Text style={s.text}>
                Converse com residentes sobre idioma, costumes e adaptação.
                A experiência de cada pessoa pode ser diferente.
              </Text>
            )}
            {selected.id === "visas" && (
              <Text style={s.text}>
                Confirme requisitos, documentos e prazos com o consulado ou órgão oficial do país.
              </Text>
            )}
            <View style={styles.sources}>
              <Text style={styles.caption}>Fontes oficiais</Text>
              {guide.sources[selected.id].map(([label, url]) => (
                <Pressable key={url} accessibilityRole="link" accessibilityLabel={label} onPress={() => openSource(url)} style={styles.sourceLink}>
                  <Text style={[styles.flex, styles.sourceText]}>{label}</Text>
                  <Icon name="open-outline" size={16} />
                </Pressable>
              ))}
            </View>
          </View>
          <Text style={styles.caption}>Informações verificadas em {guideReviewedOn}.</Text>
        </>
      )}

      <View style={styles.panel}>
        <Text accessibilityRole="header" style={styles.panelTitle}>Economia e custos</Text>
        <Text style={s.text}>
          Compare moradia, alimentação e transporte na cidade de interesse.
          Os valores dependem da região e do seu estilo de vida.
        </Text>
      </View>
      <View style={styles.residents}>
        <Button title="Conversar com residentes" onPress={() => findResidents(country.id)} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    width: "100%",
    maxWidth: 820,
    alignSelf: "center",
    padding: 16,
    paddingBottom: 32,
    gap: 12,
  },
  hero: {
    minHeight: 248,
    justifyContent: "space-between",
    padding: 16,
    backgroundColor: colors.navy,
    borderRadius: 24,
    overflow: "hidden",
  },
  heroGradient: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    height: "75%",
  },
  heroActions: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  heroButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(20, 43, 74, 0.92)",
  },
  heroCopy: {
    paddingTop: 32,
    paddingBottom: 4,
  },
  continent: {
    color: "#EAF1FF",
    fontSize: 13,
    fontWeight: "700",
  },
  countryName: {
    color: "white",
    fontSize: 34,
    fontWeight: "800",
  },
  facts: {
    flexDirection: "row",
    gap: 10,
  },
  fact: {
    flex: 1,
    padding: 14,
    gap: 5,
    backgroundColor: "white",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
  },
  caption: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
  },
  factValue: {
    color: colors.navy,
    fontSize: 16,
    fontWeight: "700",
  },
  entry: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 16,
    padding: 14,
    backgroundColor: colors.pale,
  },
  flex: {
    flex: 1,
  },
  tabs: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tab: {
    flexGrow: 1,
    minHeight: 46,
    padding: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 12,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: colors.line,
  },
  activeTab: {
    backgroundColor: colors.blue,
    borderColor: colors.blue,
  },
  tabText: {
    color: colors.navy,
    fontSize: 14,
    fontWeight: "700",
  },
  activeText: {
    color: "white",
  },
  panel: {
    backgroundColor: "white",
    padding: 16,
    gap: 10,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.line,
  },
  panelTitle: {
    color: colors.navy,
    fontSize: 21,
    fontWeight: "800",
  },
  sources: {
    borderTopWidth: 1,
    borderTopColor: colors.line,
    marginTop: 4,
    paddingTop: 12,
  },
  sourceLink: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    minHeight: 44,
    paddingVertical: 8,
  },
  sourceText: {
    color: colors.blue,
    fontSize: 14,
    fontWeight: "600",
  },
  residents: {
    marginTop: 4,
  },
});
