import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { LegalDoc } from "./legal";
import { sendReport, type ReportInput } from "./report";
import { color, radius, type } from "./theme";

export type IconName = ComponentProps<typeof Ionicons>["name"];

export function Icon({ name, size = 20, tint = color.paper }: { name: IconName; size?: number; tint?: string }) {
  return <Ionicons name={name} size={size} color={tint} />;
}

type ButtonProps = {
  label: string;
  onPress: () => void;
  icon?: IconName;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({ label, onPress, icon, variant = "primary", disabled, loading, style }: ButtonProps) {
  const off = disabled || loading;
  const tint = variant === "primary" ? "#1a1206" : variant === "danger" ? color.danger : color.paper;
  const content = (
    <View style={styles.buttonInner}>
      {loading ? <ActivityIndicator color={tint} /> : icon ? <Icon name={icon} size={18} tint={tint} /> : null}
      <Text style={[styles.buttonText, { color: tint }]}>{label}</Text>
    </View>
  );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === "secondary" && styles.buttonSecondary,
        variant === "ghost" && styles.buttonGhost,
        variant === "danger" && styles.buttonDanger,
        pressed && { transform: [{ scale: 0.98 }], opacity: 0.92 },
        off && { opacity: 0.55 },
        style,
      ]}
    >
      {variant === "primary" ? (
        <LinearGradient colors={["#ffd166", color.lamp, "#d98d0f"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.buttonFill}>
          {content}
        </LinearGradient>
      ) : (
        <View style={styles.buttonFill}>{content}</View>
      )}
    </Pressable>
  );
}

export function IconButton({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={10} style={({ pressed }) => [styles.iconButton, pressed && { opacity: 0.6 }]}>
      <Icon name={icon} size={22} />
    </Pressable>
  );
}

export function Gate({ spinning, size = 150 }: { spinning: boolean; size?: number }) {
  const spin = useRef(new Animated.Value(0)).current;
  const breathe = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    spin.setValue(0);
    const loop = Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: spinning ? 1600 : 12000, easing: Easing.linear, useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
  }, [spin, spinning]);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breathe, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(breathe, { toValue: 0, duration: 1800, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [breathe]);

  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });
  const scale = breathe.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1.04] });
  const blade = size * 0.11;

  return (
    <Animated.View style={{ width: size, height: size, alignItems: "center", justifyContent: "center", transform: [{ scale }] }}>
      <View style={[styles.halo, { width: size, height: size, borderRadius: size / 2 }]} />
      <Animated.View style={{ width: size * 0.8, height: size * 0.8, transform: [{ rotate }] }}>
        {Array.from({ length: 6 }, (_, index) => (
          <View
            key={index}
            style={{
              position: "absolute",
              width: blade,
              height: size * 0.3,
              left: size * 0.4 - blade / 2,
              top: size * 0.4 - size * 0.15,
              borderRadius: blade / 2,
              backgroundColor: index % 2 ? "rgba(240,180,41,0.75)" : color.lamp,
              transform: [{ rotate: `${index * 60}deg` }, { translateY: -size * 0.17 }],
            }}
          />
        ))}
      </Animated.View>
      <View style={[styles.core, { width: size * 0.18, height: size * 0.18, borderRadius: size * 0.09 }]} />
    </Animated.View>
  );
}

export function Sheet({ visible, onClose, title, children }: { visible: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.sheetWrap}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + 20 }]}>
          <View style={styles.grabber} />
          <View style={styles.sheetHead}>
            <Text style={styles.sheetTitle}>{title}</Text>
            <IconButton icon="close" label="Close" onPress={onClose} />
          </View>
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function ReportSheet({
  visible,
  onClose,
  reasons,
  base,
  title,
  onSent,
}: {
  visible: boolean;
  onClose: () => void;
  reasons: readonly string[];
  base: Omit<ReportInput, "reason" | "note">;
  title: string;
  onSent?: () => void;
}) {
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    if (visible) {
      setReason("");
      setNote("");
      setState("idle");
      setError("");
    }
  }, [visible]);

  async function submit() {
    setState("sending");
    setError("");
    try {
      await sendReport({ ...base, reason, note: note.trim() });
      setState("sent");
      onSent?.();
    } catch (cause) {
      setState("idle");
      setError(cause instanceof Error ? cause.message : "The report did not go through.");
    }
  }

  return (
    <Sheet visible={visible} onClose={onClose} title={state === "sent" ? "Thanks for telling us" : title}>
      {state === "sent" ? (
        <View style={{ gap: 16 }}>
          <View style={styles.sentBadge}>
            <Icon name="checkmark-circle" size={40} tint={color.mint} />
          </View>
          <Text style={styles.sheetBody}>
            {base.kind === "clip"
              ? "We review every report. This clip is now hidden from your library."
              : "Your message reached the team. We read every one."}
          </Text>
          <Button label="Done" onPress={onClose} />
        </View>
      ) : (
        <ScrollView keyboardShouldPersistTaps="handled" style={{ maxHeight: 520 }}>
          <Text style={styles.sheetBody}>
            {base.kind === "clip" ? "What is wrong with this clip?" : "What went wrong?"}
          </Text>
          <View style={{ marginTop: 12, gap: 8 }}>
            {reasons.map((item) => (
              <Pressable
                key={item}
                accessibilityRole="radio"
                accessibilityState={{ checked: reason === item }}
                onPress={() => setReason(item)}
                style={[styles.option, reason === item && styles.optionOn]}
              >
                <Text style={styles.optionText}>{item}</Text>
                <Icon name={reason === item ? "radio-button-on" : "radio-button-off"} size={20} tint={reason === item ? color.lamp : color.dim} />
              </Pressable>
            ))}
          </View>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Add details (optional)"
            placeholderTextColor={color.dim}
            multiline
            maxLength={600}
            style={styles.note}
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Button label="Send report" icon="send" onPress={submit} disabled={!reason} loading={state === "sending"} style={{ marginTop: 16 }} />
        </ScrollView>
      )}
    </Sheet>
  );
}

export function DocScreen({ doc, onClose }: { doc: LegalDoc | null; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={!!doc} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.doc, { paddingTop: insets.top }]}>
        <View style={styles.docBar}>
          <IconButton icon="chevron-back" label="Back" onPress={onClose} />
          <Text style={styles.docBarTitle}>{doc?.title}</Text>
          <View style={{ width: 40 }} />
        </View>
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 40 }}>
          <Text style={styles.docUpdated}>Last updated {doc?.updated}</Text>
          {doc?.sections.map((section) => (
            <View key={section.heading} style={{ marginTop: 22 }}>
              <Text style={styles.docHeading}>{section.heading}</Text>
              <Text style={styles.docBody}>{section.body}</Text>
            </View>
          ))}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  button: { borderRadius: radius.md, overflow: "hidden" },
  buttonFill: { minHeight: 54, paddingHorizontal: 20, alignItems: "center", justifyContent: "center" },
  buttonSecondary: { backgroundColor: color.raised, borderWidth: 1, borderColor: color.lineStrong },
  buttonGhost: { backgroundColor: "transparent" },
  buttonDanger: { backgroundColor: color.dangerSoft, borderWidth: 1, borderColor: "rgba(255,138,122,0.3)" },
  buttonInner: { flexDirection: "row", alignItems: "center", gap: 8 },
  buttonText: { fontSize: 16, fontWeight: "800", letterSpacing: 0.2 },
  iconButton: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.06)" },
  halo: { position: "absolute", backgroundColor: "rgba(240,180,41,0.08)", borderWidth: 1, borderColor: "rgba(240,180,41,0.25)" },
  core: { position: "absolute", backgroundColor: color.ink, borderWidth: 2, borderColor: color.mint },
  sheetWrap: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.6)" },
  sheet: {
    backgroundColor: color.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: 20,
    paddingTop: 10,
    borderWidth: 1,
    borderColor: color.line,
  },
  grabber: { alignSelf: "center", width: 40, height: 4, borderRadius: 2, backgroundColor: color.lineStrong, marginBottom: 10 },
  sheetHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8 },
  sheetTitle: { ...type.title, color: color.paper },
  sheetBody: { ...type.body, color: color.mist },
  sentBadge: { alignItems: "center", paddingVertical: 8 },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 50,
    paddingHorizontal: 16,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.raised,
  },
  optionOn: { borderColor: "rgba(240,180,41,0.6)", backgroundColor: color.lampSoft },
  optionText: { ...type.body, color: color.paper },
  note: {
    marginTop: 12,
    minHeight: 90,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.ink,
    color: color.paper,
    padding: 14,
    textAlignVertical: "top",
    ...type.body,
  },
  error: { ...type.small, color: color.danger, marginTop: 10 },
  doc: { flex: 1, backgroundColor: color.ink },
  docBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: color.line },
  docBarTitle: { ...type.heading, color: color.paper },
  docUpdated: { ...type.small, color: color.dim },
  docHeading: { ...type.heading, color: color.paper },
  docBody: { ...type.body, color: color.mist, marginTop: 6 },
});
