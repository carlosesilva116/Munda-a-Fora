import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Icon } from "../components/UI";
import { countries } from "../data/countries";
import {
  Avatar,
  Flag,
  countryName,
  ui,
} from "../components/ProfileUI";

const countryCodes = { usa: "US", portugal: "PT", paraguay: "PY", uk: "GB", japan: "JP" };
const destinations = countries.map(({ id, name }) => ({ code: countryCodes[id], name }));
const residenceOptions = [{ code: "BR", name: "Brasil" }, ...destinations];
const profileTypes = [
  { value: "Planejando a mudança", label: "Quero morar fora" },
  { value: "Residente no exterior", label: "Já moro no exterior" },
];

const suggestedCities = {
  BR: ["Aracaju", "Belém", "Belo Horizonte", "Boa Vista", "Brasília", "Campo Grande", "Cuiabá", "Curitiba", "Florianópolis", "Fortaleza", "Goiânia", "João Pessoa", "Macapá", "Maceió", "Manaus", "Natal", "Palmas", "Porto Alegre", "Porto Velho", "Recife", "Rio Branco", "Rio de Janeiro", "Salvador", "São Luís", "São Paulo", "Teresina", "Vitória"],
  US: ["Boston", "Chicago", "Houston", "Los Angeles", "Miami", "Nova York", "Orlando", "San Francisco", "Washington, D.C."],
  PT: ["Aveiro", "Braga", "Coimbra", "Faro", "Funchal", "Lisboa", "Porto", "Setúbal", "Vila Nova de Gaia"],
  PY: ["Assunção", "Ciudad del Este", "Encarnación", "Fernando de la Mora", "Luque", "Pedro Juan Caballero", "San Lorenzo"],
  GB: ["Belfast", "Birmingham", "Bristol", "Cardiff", "Edimburgo", "Glasgow", "Liverpool", "Londres", "Manchester"],
  JP: ["Fukuoka", "Hamamatsu", "Hiroshima", "Kobe", "Nagoya", "Osaka", "Quioto", "Sapporo", "Tóquio", "Yokohama"],
};

const choiceStyle = [ui.input, { flexDirection: "row", alignItems: "center", gap: 10 }];

function LocationChoice({ label, value, placeholder, disabled, open, toggle, children }) {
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


export default function ProfileScreen({
  profile,
  setProfile,
  onLogout,
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ ...profile });
  const [saving, setSaving] = useState(false);
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState("");
  const [openPicker, setOpenPicker] = useState("");
  const current = editing ? draft : profile;
  const cities = suggestedCities[draft.residenceCountry] || [];

  function togglePicker(picker) {
    setOpenPicker((old) => old === picker ? "" : picker);
  }

  function selectResidence(code) {
    setDraft((old) => ({
      ...old,
      residenceCountry: code,
      location: old.residenceCountry === code ? old.location : "",
    }));
    setOpenPicker("");
  }

  function selectCity(city) {
    change("location", city);
    setOpenPicker("");
  }

  function startEditing() {
    setDraft({ ...profile });
    setError("");
    setOpenPicker("");
    setEditing(true);
  }

  function change(field, value) {
    setDraft((old) => ({
      ...old,
      [field]: value,
    }));
  }

  async function choosePhoto() {
    if (picking || saving) return;

    setPicking(true);
    setError("");

    try {
      if (Platform.OS !== "web") {
        const permission =
          await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permission.granted) {
          setError(
            "Permita o acesso às fotos nas configurações do aparelho."
          );
          return;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.45,
        base64: true,
      });

      if (result.canceled) return;

      const asset = result.assets[0];

      if (!asset?.base64 || asset.base64.length > 2800000) {
        setError("Escolha uma foto menor, de até 2 MB.");
        return;
      }

      change(
        "avatarUrl",
        `data:${asset.mimeType || "image/jpeg"};base64,${asset.base64}`
      );
    } catch {
      setError("Não foi possível abrir a foto. Tente novamente.");
    } finally {
      setPicking(false);
    }
  }

  async function save() {
    if (!draft.name?.trim()) {
      setError("Informe seu nome.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      await setProfile({
        ...draft,
        name: draft.name.trim(),
        location: (draft.location || "").trim(),
      });

      setEditing(false);
      setOpenPicker("");
    } catch {
      setError(
        "Não foi possível salvar. Suas alterações continuam aqui para tentar novamente."
      );
    } finally {
      setSaving(false);
    }
  }

  function cancel() {
    setDraft({ ...profile });
    setError("");
    setOpenPicker("");
    setEditing(false);
  }

  const details = [
    [
      "location-outline",
      "País onde moro",
      countryName(profile.residenceCountry) || "Não informado",
    ],
    [
      "business-outline",
      "Cidade",
      profile.location || "Não informada",
    ],
    [
      "language-outline",
      "Idiomas",
      profile.languages || "Não informados",
    ],
    [
      "airplane-outline",
      "País de interesse",
      profile.destination || "Não informado",
    ],
  ];

  return (
    <KeyboardAvoidingView
      style={ui.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={ui.page}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={ui.brand}>MUNDO A FORA</Text>
        <Text style={ui.title}>Meu perfil</Text>

        <View style={ui.cover}>
          <Image
            source={require("../../assets/portugal.jpg")}
            style={ui.coverImage}
            resizeMode="cover"
          />

          <View style={ui.coverOverlay} />

          <View
            style={{
              position: "absolute",
              top: 20,
              left: 24,
            }}
          >
            <Icon name="airplane" color="white" size={30} />
          </View>
        </View>

        <View style={ui.identity}>
          <View style={ui.photoRing}>
            <Avatar
              uri={current.avatarUrl}
              name={current.name}
              size={126}
            />
          </View>

          <Text style={ui.name}>
            {current.name || "Seu nome"}
          </Text>

          <Text style={[ui.muted, { marginTop: 4 }]}>
            {profileTypes.find(({ value }) => value === current.kind)?.label || current.kind}
          </Text>

          <View style={ui.location}>
            <Flag code={current.residenceCountry} />

            <Text style={ui.locationText}>
              {[
                current.location,
                countryName(current.residenceCountry),
              ]
                .filter(Boolean)
                .join(", ") || "Localização não informada"}
            </Text>
          </View>

          {!editing ? (
            <Pressable
              accessibilityRole="button"
              onPress={startEditing}
              style={[
                ui.primary,
                {
                  alignSelf: "stretch",
                  marginTop: 20,
                },
              ]}
            >
              <Icon
                name="create-outline"
                color="white"
                size={21}
              />

              <Text style={ui.primaryText}>
                Editar perfil
              </Text>
            </Pressable>
          ) : (
            <View
              style={{
                flexDirection: "row",
                gap: 16,
                marginTop: 15,
                alignItems: "center",
              }}
            >
              <Pressable
                disabled={saving || picking}
                onPress={choosePhoto}
                style={ui.centeredButton}
              >
                <Text style={ui.link}>
                  {picking ? "Abrindo..." : "Alterar foto"}
                </Text>
              </Pressable>

              {!!draft.avatarUrl && (
                <Pressable
                  disabled={saving || picking}
                  onPress={() => change("avatarUrl", "")}
                  style={ui.centeredButton}
                >
                  <Text style={ui.muted}>
                    Remover foto
                  </Text>
                </Pressable>
              )}
            </View>
          )}
        </View>

        {editing ? (
          <View style={ui.card}>
            <Text style={ui.section}>
              Editar perfil
            </Text>

            <Text style={ui.label}>Nome</Text>

            <TextInput
              accessibilityLabel="Nome"
              style={ui.input}
              editable={!saving}
              value={draft.name || ""}
              onChangeText={(value) => change("name", value)}
              maxLength={120}
            />

            <LocationChoice
              label="Tipo de perfil"
              value={profileTypes.find(({ value }) => value === draft.kind)?.label || draft.kind}
              placeholder="Escolha seu tipo de perfil"
              disabled={saving}
              open={openPicker === "profileType"}
              toggle={() => togglePicker("profileType")}
            >
              {profileTypes.map(({ value, label }) => (
                <Pressable
                  key={value}
                  accessibilityRole="button"
                  disabled={saving}
                  style={ui.detail}
                  onPress={() => {
                    change("kind", value);
                    setOpenPicker("");
                  }}
                >
                  <Text style={ui.body}>{label}</Text>
                </Pressable>
              ))}
            </LocationChoice>

            <LocationChoice
              label="País onde moro"
              value={countryName(draft.residenceCountry)}
              placeholder="Selecione seu país"
              disabled={saving}
              open={openPicker === "residence"}
              toggle={() => togglePicker("residence")}
            >
              {residenceOptions.map(({ code, name }) => (
                <Pressable key={code} accessibilityRole="button" disabled={saving} onPress={() => selectResidence(code)} style={ui.detail}>
                  <Flag code={code} size={20} />
                  <Text style={ui.body}>{name}</Text>
                </Pressable>
              ))}
              <Pressable accessibilityRole="button" disabled={saving} onPress={() => selectResidence("")} style={ui.detail}>
                <Text style={ui.body}>Prefiro não informar o país</Text>
              </Pressable>
            </LocationChoice>

            <LocationChoice
              label="Cidade onde moro"
              value={draft.location}
              placeholder={draft.residenceCountry ? "Selecione sua cidade" : "Escolha primeiro o país"}
              disabled={saving || !draft.residenceCountry}
              open={openPicker === "city"}
              toggle={() => togglePicker("city")}
            >
              {cities.map((city) => (
                <Pressable key={city} accessibilityRole="button" disabled={saving} onPress={() => selectCity(city)} style={ui.detail}>
                  <Text style={ui.body}>{city}</Text>
                </Pressable>
              ))}
              {!cities.length && <Text style={ui.body}>Selecione um dos países do app para ver as cidades.</Text>}
              {!!draft.location && (
                <Pressable accessibilityRole="button" disabled={saving} onPress={() => selectCity("")} style={ui.detail}>
                  <Text style={ui.body}>Limpar cidade</Text>
                </Pressable>
              )}
            </LocationChoice>

            <LocationChoice
              label="País de interesse"
              value={draft.destination}
              placeholder="Selecione seu destino"
              disabled={saving}
              open={openPicker === "destination"}
              toggle={() => togglePicker("destination")}
            >
              {[...destinations, { code: "", name: "" }].map(({ code, name }) => (
                <Pressable
                  key={code}
                  accessibilityRole="button"
                  disabled={saving}
                  style={ui.detail}
                  onPress={() => {
                    change("destination", name);
                    setOpenPicker("");
                  }}
                >
                  <Flag code={code} size={20} />
                  <Text style={ui.body}>{name || "Prefiro não informar um destino"}</Text>
                </Pressable>
              ))}
            </LocationChoice>

            {[
              [
                "Idiomas",
                "languages",
                "Ex.: Português e inglês",
              ],
              [
                "Sobre mim",
                "bio",
                "Conte um pouco sobre você...",
              ],
            ].map(([label, key, placeholder]) => (
              <View key={key}>
                <Text style={ui.label}>{label}</Text>

                <TextInput
                  accessibilityLabel={label}
                  editable={!saving}
                  style={[
                    ui.input,
                    key === "bio" && {
                      minHeight: 110,
                      textAlignVertical: "top",
                    },
                  ]}
                  placeholder={placeholder}
                  placeholderTextColor="#8A97AD"
                  multiline={key === "bio"}
                  maxLength={key === "bio" ? 600 : 120}
                  value={draft[key] || ""}
                  onChangeText={(value) =>
                    change(key, value)
                  }
                />
              </View>
            ))}

            {!!error && (
              <Text
                accessibilityRole="alert"
                style={ui.error}
              >
                {error}
              </Text>
            )}

            <Pressable
              disabled={saving || picking}
              onPress={save}
              style={[
                ui.primary,
                {
                  marginTop: 20,
                  opacity: saving || picking ? 0.5 : 1,
                },
              ]}
            >
              <Text style={ui.primaryText}>
                {saving ? "Salvando..." : "Salvar alterações"}
              </Text>
            </Pressable>

            <Pressable
              disabled={saving || picking}
              onPress={cancel}
              style={ui.centeredButton}
            >
              <Text style={ui.link}>
                Cancelar
              </Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View style={ui.card}>
              <Text style={ui.section}>
                Sobre mim
              </Text>

              <Text style={ui.body}>
                {profile.bio ||
                  "Conte sua história e compartilhe suas experiências."}
              </Text>
            </View>

            <View style={ui.card}>
              <Text style={ui.section}>
                Minha conexão com o mundo
              </Text>

              {details.map(([icon, label, value]) => (
                <View key={label} style={ui.detail}>
                  <Icon
                    name={icon}
                    size={21}
                    color="#243C66"
                  />

                  <Text style={ui.detailLabel}>
                    {label}
                  </Text>

                  <Text style={ui.detailValue}>
                    {value}
                  </Text>

                  {label === "País onde moro" && (
                    <Flag
                      code={profile.residenceCountry}
                      size={20}
                    />
                  )}
                </View>
              ))}
            </View>

            <Pressable
              onPress={onLogout}
              style={[
                ui.centeredButton,
                { marginTop: 12 },
              ]}
            >
              <Text
                style={{
                  color: "#B23C4B",
                  fontWeight: "600",
                }}
              >
                Sair da conta
              </Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}