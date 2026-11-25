import { useVideoPlayer, VideoView } from "expo-video";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { SavedClip } from "../library";
import { color, radius, type } from "../theme";
import { Button, Gate, Icon } from "../ui";

function Tile({ clip, onPress }: { clip: SavedClip; onPress: () => void }) {
  const player = useVideoPlayer(clip.uri, (item) => {
    item.muted = true;
  });
  const day = new Date(clip.createdAt).toLocaleDateString(undefined, { day: "numeric", month: "short" });
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.tile, pressed && { opacity: 0.8 }]} accessibilityLabel={`Open clip: ${clip.prompt}`}>
      <View style={styles.thumb}>
        <VideoView player={player} style={StyleSheet.absoluteFill} nativeControls={false} contentFit="cover" pointerEvents="none" />
        <View style={styles.play}>
          <Icon name="play" size={16} tint={color.ink} />
        </View>
      </View>
      <Text style={styles.tilePrompt} numberOfLines={2}>
        {clip.prompt}
      </Text>
      <Text style={styles.tileDate}>{day}</Text>
    </Pressable>
  );
}

export function LibraryScreen({ clips, onOpen, onCreate }: { clips: SavedClip[]; onOpen: (clip: SavedClip) => void; onCreate: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, paddingTop: insets.top + 12 }}>
      <View style={styles.head}>
        <Text style={styles.title}>Library</Text>
        <Text style={styles.count}>{clips.length === 1 ? "1 clip" : `${clips.length} clips`}</Text>
      </View>
      {clips.length === 0 ? (
        <View style={styles.empty}>
          <Gate spinning={false} size={120} />
          <Text style={styles.emptyTitle}>No clips yet</Text>
          <Text style={styles.emptyBody}>Every video you generate is saved here, on this device, so you can watch and share it later.</Text>
          <Button label="Create your first clip" icon="add" onPress={onCreate} style={{ alignSelf: "stretch", marginTop: 24 }} />
        </View>
      ) : (
        <FlatList
          data={clips}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={{ gap: 12 }}
          contentContainerStyle={{ padding: 20, gap: 18 }}
          renderItem={({ item }) => <Tile clip={item} onPress={() => onOpen(item)} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", paddingHorizontal: 20 },
  title: { ...type.display, color: color.paper },
  count: { ...type.small, color: color.dim },
  tile: { flex: 1, maxWidth: "50%" },
  thumb: { aspectRatio: 9 / 14, borderRadius: radius.md, overflow: "hidden", backgroundColor: color.surface, borderWidth: 1, borderColor: color.line },
  play: { position: "absolute", left: 10, bottom: 10, width: 30, height: 30, borderRadius: 15, backgroundColor: "rgba(246,241,231,0.92)", alignItems: "center", justifyContent: "center" },
  tilePrompt: { ...type.small, color: color.paper, marginTop: 8 },
  tileDate: { ...type.small, color: color.dim, fontSize: 12, marginTop: 2 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 32, paddingBottom: 60 },
  emptyTitle: { ...type.title, color: color.paper, marginTop: 24 },
  emptyBody: { ...type.body, color: color.mist, textAlign: "center", marginTop: 8 },
});
