import * as Sharing from "expo-sharing";
import { useVideoPlayer, VideoView } from "expo-video";
import { Alert, Modal, ScrollView, Share, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { SavedClip } from "../library";
import { ASPECTS, color, radius, type } from "../theme";
import { Button, Icon, IconButton } from "../ui";

export async function shareClip(clip: SavedClip) {
  try {
    if (clip.uri.startsWith("file:") && (await Sharing.isAvailableAsync())) {
      await Sharing.shareAsync(clip.uri, { mimeType: "video/mp4", dialogTitle: "Share your clip" });
      return;
    }
    await Share.share({ message: `${clip.prompt}\n\n${clip.sourceUrl}` });
  } catch {
    Alert.alert("Could not share", "Try again in a moment.");
  }
}

export function ClipPlayer({ clip, autoPlay = true }: { clip: SavedClip; autoPlay?: boolean }) {
  const player = useVideoPlayer(clip.uri, (item) => {
    item.loop = true;
    if (autoPlay) item.play();
  });
  const ratio = ASPECTS.find((item) => item.id === clip.aspect)?.ratio ?? 9 / 16;
  return (
    <View style={styles.frame}>
      <VideoView player={player} style={{ width: "100%", aspectRatio: ratio, maxHeight: 520 }} nativeControls contentFit="contain" />
      <View style={styles.badge} pointerEvents="none">
        <Icon name="sparkles" size={12} tint={color.ink} />
        <Text style={styles.badgeText}>AI-generated</Text>
      </View>
    </View>
  );
}

export function ClipViewer({
  clip,
  onClose,
  onReport,
  onDelete,
}: {
  clip: SavedClip | null;
  onClose: () => void;
  onReport: (clip: SavedClip) => void;
  onDelete: (clip: SavedClip) => void;
}) {
  const insets = useSafeAreaInsets();
  if (!clip) return null;
  const when = new Date(clip.createdAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

  function confirmDelete() {
    if (!clip) return;
    Alert.alert("Delete this clip?", "It will be removed from this device. This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => onDelete(clip) },
    ]);
  }

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <View style={[styles.screen, { paddingTop: insets.top }]}>
        <View style={styles.bar}>
          <IconButton icon="chevron-down" label="Close" onPress={onClose} />
          <Text style={styles.barTitle}>Clip</Text>
          <IconButton icon="trash-outline" label="Delete clip" onPress={confirmDelete} />
        </View>
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 32 }}>
          <ClipPlayer clip={clip} />
          <Text style={styles.meta}>
            {when} · {clip.aspect}
          </Text>
          <Text style={styles.prompt}>{clip.prompt}</Text>
          <View style={styles.row}>
            <Button label="Share" icon="share-social" onPress={() => shareClip(clip)} style={{ flex: 1 }} />
            <Button label="Report" icon="flag-outline" variant="secondary" onPress={() => onReport(clip)} style={{ flex: 1 }} />
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.ink },
  bar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 12, paddingVertical: 8 },
  barTitle: { ...type.heading, color: color.paper },
  frame: { borderRadius: radius.lg, overflow: "hidden", backgroundColor: "#000", borderWidth: 1, borderColor: color.line, alignItems: "center" },
  badge: {
    position: "absolute",
    top: 12,
    left: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    height: 24,
    borderRadius: radius.pill,
    backgroundColor: "rgba(126,240,216,0.92)",
  },
  badgeText: { fontSize: 11, fontWeight: "800", color: color.ink },
  meta: { ...type.small, color: color.dim, marginTop: 16 },
  prompt: { ...type.body, color: color.paper, marginTop: 6 },
  row: { flexDirection: "row", gap: 10, marginTop: 22 },
});
