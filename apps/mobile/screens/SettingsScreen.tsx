import { useEffect, useState, type ReactNode } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { usingTestAds } from "../ads";
import app from "../app.json";
import { creditLabel, readWallet, type Wallet } from "../credits";
import { GUIDELINES, PRIVACY, TERMS, type LegalDoc } from "../legal";
import { color, radius, type } from "../theme";
import { Icon, type IconName } from "../ui";

function Row({ icon, label, detail, onPress, danger }: { icon: IconName; label: string; detail?: string; onPress: () => void; danger?: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [styles.row, pressed && { backgroundColor: color.raised }]}>
      <View style={[styles.rowIcon, danger && { backgroundColor: color.dangerSoft }]}>
        <Icon name={icon} size={18} tint={danger ? color.danger : color.paper} />
      </View>
      <Text style={[styles.rowLabel, danger && { color: color.danger }]}>{label}</Text>
      {detail ? <Text style={styles.rowDetail}>{detail}</Text> : null}
      <Icon name="chevron-forward" size={18} tint={color.dim} />
    </Pressable>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ marginTop: 26 }}>
      <Text style={styles.groupTitle}>{title}</Text>
      <View style={styles.group}>{children}</View>
    </View>
  );
}

export function SettingsScreen({
  clipCount,
  onDoc,
  onProblem,
  onDeleteAll,
  onReplayIntro,
}: {
  clipCount: number;
  onDoc: (doc: LegalDoc) => void;
  onProblem: () => void;
  onDeleteAll: () => void;
  onReplayIntro: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [wallet, setWallet] = useState<Wallet | null>(null);

  useEffect(() => {
    readWallet().then(setWallet);
  }, [clipCount]);

  function confirmDelete() {
    Alert.alert("Delete all clips?", "Every clip in your library will be erased from this device. This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete all", style: "destructive", onPress: onDeleteAll },
    ]);
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingTop: insets.top + 12, paddingBottom: 40 }}>
      <Text style={styles.title}>Settings</Text>

      <View style={styles.plan}>
        <View style={{ flex: 1 }}>
          <Text style={styles.planLabel}>CREDITS</Text>
          <Text style={styles.planValue}>{creditLabel(wallet)}</Text>
          <Text style={styles.planNote}>Credits stay on this phone until you spend them. Watch another ad whenever you want another clip.</Text>
          {usingTestAds ? <Text style={styles.planNote}>This install plays Google’s test ads, so you can try the flow. Swap in your own AdMob unit before publishing.</Text> : null}
        </View>
        <Icon name="flash" size={28} tint={color.lamp} />
      </View>

      <Group title="SUPPORT">
        <Row icon="chatbubble-ellipses-outline" label="Report a problem" onPress={onProblem} />
        <Row icon="book-outline" label="Content guidelines" onPress={() => onDoc(GUIDELINES)} />
        <Row icon="play-circle-outline" label="Replay the intro" onPress={onReplayIntro} />
      </Group>

      <Group title="LEGAL">
        <Row icon="shield-checkmark-outline" label="Privacy Policy" onPress={() => onDoc(PRIVACY)} />
        <Row icon="document-text-outline" label="Terms of Use" onPress={() => onDoc(TERMS)} />
      </Group>

      <Group title="YOUR DATA">
        <Row icon="trash-outline" label="Delete all clips" detail={`${clipCount}`} onPress={confirmDelete} danger />
      </Group>

      <Text style={styles.version}>
        AI Video Generator {app.expo.version} · Videos are made by an AI model
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: { ...type.display, color: color.paper },
  plan: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
    padding: 18,
    borderRadius: radius.lg,
    backgroundColor: color.lampSoft,
    borderWidth: 1,
    borderColor: "rgba(240,180,41,0.3)",
  },
  planLabel: { ...type.label, color: color.lamp },
  planValue: { ...type.heading, color: color.paper, marginTop: 6 },
  planNote: { ...type.small, color: color.mist, marginTop: 2 },
  groupTitle: { ...type.label, color: color.dim, marginBottom: 8, marginLeft: 4 },
  group: { borderRadius: radius.lg, backgroundColor: color.surface, borderWidth: 1, borderColor: color.line, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 56, paddingHorizontal: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.line },
  rowIcon: { width: 32, height: 32, borderRadius: 9, backgroundColor: color.raised, alignItems: "center", justifyContent: "center" },
  rowLabel: { ...type.body, color: color.paper, flex: 1 },
  rowDetail: { ...type.small, color: color.dim },
  version: { ...type.small, color: color.dim, textAlign: "center", marginTop: 32 },
});
