import React from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Avatar } from "../components/ProfileUI";
import { Icon } from "../components/UI";
import { colors } from "../styles/theme";

export default function ChatListScreen({
  profile, chats, count, query, onSearch, loading, openProfile, findResidents, openChat,
}) {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.heading}>
        <Text accessibilityRole="header" style={styles.title}>Conversas</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Abrir meu perfil" onPress={openProfile}>
          <Avatar uri={profile.avatarUrl} name={profile.name} size={46} />
        </Pressable>
      </View>

      <View style={styles.search}>
        <Icon name="search-outline" size={21} />
        <TextInput
          accessibilityLabel="Buscar conversas"
          placeholder="Buscar conversas"
          placeholderTextColor={colors.text}
          value={query}
          onChangeText={onSearch}
          style={styles.input}
        />
        {!!query && (
          <Pressable accessibilityRole="button" accessibilityLabel="Limpar busca" onPress={() => onSearch("")} style={styles.clear}>
            <Icon name="close-circle-outline" size={21} />
          </Pressable>
        )}
      </View>

      <Pressable accessibilityRole="button" onPress={findResidents} style={styles.discovery}>
        <View style={styles.discoveryIcon}><Icon name="people-outline" color="white" size={23} /></View>
        <View style={styles.fill}>
          <Text style={styles.discoveryTitle}>Encontrar residentes</Text>
          <Text style={styles.discoveryText}>Converse com brasileiros pelo mundo</Text>
        </View>
        <Icon name="arrow-forward" color="white" size={20} />
      </Pressable>

      <View style={styles.heading}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>Suas conversas · {count}</Text>
        {loading && <ActivityIndicator accessibilityLabel="Atualizando conversas" color={colors.blue} />}
      </View>

      {!chats.length && !loading && (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}><Icon name="chatbubbles-outline" size={28} /></View>
          <Text style={styles.emptyTitle}>{query ? "Nenhuma conversa encontrada" : "Você ainda não tem conversas"}</Text>
          <Text style={styles.emptyText}>{query ? "Tente buscar por outro nome." : "Encontre um residente para começar uma conversa."}</Text>
        </View>
      )}

      {!!chats.length && (
        <View style={styles.list}>
          {chats.map((chat, index) => {
            const title = chat.displayTitle || chat.title || "Conversa";
            return (
              <Pressable key={chat.id} accessibilityRole="button" onPress={() => openChat(chat)} style={[styles.row, index > 0 && styles.separator]}>
                <Avatar uri={chat.avatarUrl} name={title} size={48} />
                <View style={styles.fill}>
                  <Text style={styles.name} numberOfLines={1}>{title}</Text>
                  {!!chat.city && <Text style={styles.location} numberOfLines={1}>{chat.city}</Text>}
                </View>
                <Icon name="chevron-forward" size={17} />
              </Pressable>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { width: "100%", maxWidth: 760, alignSelf: "center", padding: 20, gap: 16 },
  heading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  title: { color: colors.navy, fontSize: 32, fontWeight: "800" },
  search: { flexDirection: "row", alignItems: "center", paddingLeft: 14, gap: 10, borderRadius: 15, backgroundColor: "white", borderWidth: 1, borderColor: colors.line },
  input: { flex: 1, minHeight: 50, paddingVertical: 10, paddingRight: 10, fontSize: 15, color: colors.navy },
  clear: { minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center" },
  discovery: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 19, backgroundColor: "#1647AE" },
  discoveryIcon: { width: 42, height: 42, borderRadius: 13, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.18)" },
  fill: { flex: 1, minWidth: 0 },
  discoveryTitle: { color: "white", fontSize: 16, fontWeight: "700" },
  discoveryText: { color: "#E0EBFF", fontSize: 13, marginTop: 3 },
  sectionTitle: { color: colors.navy, fontSize: 17, fontWeight: "700" },
  empty: { alignItems: "center", padding: 24, gap: 8, borderRadius: 18, backgroundColor: "white" },
  emptyIcon: { width: 54, height: 54, borderRadius: 17, alignItems: "center", justifyContent: "center", backgroundColor: colors.pale },
  emptyTitle: { color: colors.navy, fontSize: 16, fontWeight: "700", textAlign: "center" },
  emptyText: { color: colors.text, fontSize: 14, lineHeight: 20, textAlign: "center" },
  list: { backgroundColor: "white", borderRadius: 18, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
  separator: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  name: { color: colors.navy, fontWeight: "700", fontSize: 16, flexShrink: 1 },
  location: { color: colors.text, fontSize: 13, marginTop: 4 },
});
