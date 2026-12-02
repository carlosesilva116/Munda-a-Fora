import React, { useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from "react-native";
import { Icon } from "../components/UI";
import { colors } from "../styles/theme";
import { Avatar } from "../components/ProfileUI";

function messageTime(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function messageDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function ChatScreen({
  resident,
  messages = [],
  send,
  back,
}) {
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const scroll = useRef(null);

  const city = resident?.city || resident?.location;

  async function submit() {
    if (!draft.trim() || sending) return;

    setSending(true);
    setError("");

    try {
      await send(resident.id, draft.trim());
      setDraft("");
    } catch {
      setError(
        "Mensagem não enviada. Toque em enviar para tentar novamente."
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={st.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={st.header}>
        <Pressable
          onPress={back}
          accessibilityRole="button"
          accessibilityLabel="Voltar para conversas"
          style={st.back}
        >
          <Icon name="arrow-back" color="#102653" />
        </Pressable>

        <Avatar
          uri={resident?.avatarUrl}
          name={resident?.name || ""}
          size={44}
        />

        <View style={{ flex: 1 }}>
          <Text accessibilityRole="header" style={st.name} numberOfLines={1}>
            {resident?.name || "Conversa"}
          </Text>

          {!!city && (
            <View style={st.location}>
              <Icon name="location-outline" size={14} />
              <Text style={st.subtitle} numberOfLines={1}>{city}</Text>
            </View>
          )}
        </View>
      </View>

      <ScrollView
        ref={scroll}
        style={{ flex: 1 }}
        contentContainerStyle={st.messages}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() =>
          scroll.current?.scrollToEnd({ animated: true })
        }
      >
        {!messages.length && (
          <View style={st.empty}>
            <View style={st.emptyIcon}>
              <Icon name="chatbubbles-outline" size={30} />
            </View>

            <Text style={st.emptyTitle}>
              Comece a conversa
            </Text>

            <Text style={st.emptyText}>
              Apresente-se ou envie uma pergunta.
            </Text>
          </View>
        )}

        {messages.map((message, index) => {
          const previous = messages[index - 1];
          const date = messageDate(message.createdAt);
          const time = messageTime(message.createdAt);
          const newDate = date !== messageDate(previous?.createdAt);
          const grouped = previous && !newDate && message.mine === previous.mine;

          return (
            <React.Fragment key={message.id}>
              {!!date && newDate && (
                <Text accessibilityRole="header" style={st.date}>{date}</Text>
              )}
              <View style={[st.messageRow, grouped && st.groupedRow, message.mine && st.myMessageRow]}>
                {!message.mine && (
                  <View style={st.messageAvatar}>
                    {!grouped && <Avatar uri={resident?.avatarUrl} name={resident?.name || ""} size={30} />}
                  </View>
                )}
                <View style={[st.bubble, message.mine ? st.myBubble : st.theirBubble]}>
                  <Text style={[st.messageText, message.mine && st.myMessageText]}>{message.text}</Text>
                  {!!time && <Text style={[st.time, message.mine && st.myTime]}>{time}</Text>}
                </View>
              </View>
            </React.Fragment>
          );
        })}
      </ScrollView>

      {!!error && (
        <Text
          accessibilityRole="alert"
          style={st.error}
        >
          {error}
        </Text>
      )}

      <View style={st.composer}>
        <TextInput
          accessibilityLabel="Mensagem"
          style={st.input}
          placeholder="Escreva uma mensagem..."
          placeholderTextColor={colors.text}
          multiline
          maxLength={5000}
          editable={!sending}
          value={draft}
          onChangeText={setDraft}
        />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Enviar mensagem"
          disabled={!draft.trim() || sending}
          onPress={submit}
          style={[
            st.send,
            (!draft.trim() || sending) && {
              opacity: 0.45,
            },
          ]}
        >
          <Icon
            name={
              sending
                ? "ellipsis-horizontal"
                : "send"
            }
            color="white"
            size={23}
          />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 14, paddingVertical: 12, backgroundColor: "white", borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  back: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.pale, alignItems: "center", justifyContent: "center" },
  name: { color: colors.navy, fontSize: 17, fontWeight: "800", flexShrink: 1 },
  location: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 2 },
  subtitle: { color: colors.text, fontSize: 13, flexShrink: 1 },
  messages: { width: "100%", maxWidth: 760, alignSelf: "center", padding: 16, paddingBottom: 24, flexGrow: 1 },
  date: { alignSelf: "center", color: colors.text, backgroundColor: colors.pale, paddingVertical: 5, paddingHorizontal: 12, borderRadius: 20, fontSize: 12, fontWeight: "600", marginTop: 12, marginBottom: 8 },
  messageRow: { flexDirection: "row", alignItems: "flex-end", gap: 8, marginTop: 12 },
  groupedRow: { marginTop: 4 },
  myMessageRow: { justifyContent: "flex-end" },
  messageAvatar: { width: 30 },
  bubble: { flexShrink: 1, maxWidth: "82%", paddingHorizontal: 13, paddingTop: 10, paddingBottom: 7, borderRadius: 17, borderWidth: 1 },
  myBubble: { backgroundColor: "#1647AE", borderColor: "#1647AE", borderBottomRightRadius: 5 },
  theirBubble: { backgroundColor: "white", borderColor: colors.line, borderBottomLeftRadius: 5 },
  messageText: { color: colors.navy, fontSize: 15, lineHeight: 22 },
  myMessageText: { color: "white" },
  time: { color: colors.text, fontSize: 11, textAlign: "right", marginTop: 3 },
  myTime: { color: "#E0EBFF" },
  composer: { flexDirection: "row", alignItems: "flex-end", gap: 10, padding: 12, backgroundColor: "white", borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  input: { flex: 1, borderWidth: 1, borderColor: colors.line, borderRadius: 18, paddingHorizontal: 14, paddingVertical: 12, minHeight: 48, maxHeight: 130, color: colors.navy, fontSize: 15, backgroundColor: colors.bg },
  send: { width: 48, height: 48, borderRadius: 16, backgroundColor: "#1647AE", alignItems: "center", justifyContent: "center" },
  error: { color: "#B42318", paddingHorizontal: 16, paddingVertical: 8 },
  empty: { alignItems: "center", marginTop: 40, gap: 9 },
  emptyIcon: { width: 56, height: 56, borderRadius: 18, alignItems: "center", justifyContent: "center", backgroundColor: colors.pale },
  emptyTitle: { textAlign: "center", color: colors.navy, fontWeight: "700", fontSize: 17 },
  emptyText: { color: colors.text, textAlign: "center" },
});
