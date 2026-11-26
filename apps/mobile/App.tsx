import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import { Component, useCallback, useEffect, useState, type ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";

import type { LegalDoc } from "./legal";
import { deleteAllClips, deleteClip, listClips, type SavedClip } from "./library";
import { CLIP_REASONS, PROBLEM_REASONS } from "./report";
import { ClipViewer } from "./screens/ClipViewer";
import { CreateScreen } from "./screens/CreateScreen";
import { LibraryScreen } from "./screens/LibraryScreen";
import { Onboarding } from "./screens/Onboarding";
import { SettingsScreen } from "./screens/SettingsScreen";
import { GUIDELINES } from "./legal";
import { color, type } from "./theme";
import { DocScreen, Icon, ReportSheet, type IconName } from "./ui";

const ONBOARD_KEY = "reelmint-onboarded";

type Tab = "create" | "library" | "settings";

const TABS: { id: Tab; label: string; icon: IconName; iconOn: IconName }[] = [
  { id: "create", label: "Create", icon: "add-circle-outline", iconOn: "add-circle" },
  { id: "library", label: "Library", icon: "albums-outline", iconOn: "albums" },
  { id: "settings", label: "Settings", icon: "settings-outline", iconOn: "settings" },
];

type Report = { kind: "clip"; clip: SavedClip } | { kind: "problem" } | null;

function TabBar({ tab, onChange, badge }: { tab: Tab; onChange: (tab: Tab) => void; badge: number }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 10) }]} accessibilityRole="tablist">
      {TABS.map((item) => {
        const on = tab === item.id;
        return (
          <Pressable key={item.id} onPress={() => onChange(item.id)} style={styles.tab} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={item.label}>
            <View style={[styles.tabIcon, on && styles.tabIconOn]}>
              <Icon name={on ? item.iconOn : item.icon} size={22} tint={on ? color.lamp : color.dim} />
              {item.id === "library" && badge > 0 ? <View style={styles.badge} /> : null}
            </View>
            <Text style={[styles.tabText, on && { color: color.paper }]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function Main() {
  const [screen, setScreen] = useState<"boot" | "intro" | "app">("boot");
  const [tab, setTab] = useState<Tab>("create");
  const [clips, setClips] = useState<SavedClip[]>([]);
  const [fresh, setFresh] = useState(0);
  const [open, setOpen] = useState<SavedClip | null>(null);
  const [doc, setDoc] = useState<LegalDoc | null>(null);
  const [report, setReport] = useState<Report>(null);
  const [removedId, setRemovedId] = useState<string | null>(null);

  const refresh = useCallback(() => listClips().then(setClips), []);

  useEffect(() => {
    AsyncStorage.getItem(ONBOARD_KEY).then((saved) => setScreen(saved === "1" ? "app" : "intro"));
    refresh();
  }, [refresh]);

  async function finishIntro() {
    await AsyncStorage.setItem(ONBOARD_KEY, "1");
    setScreen("app");
  }

  function changeTab(next: Tab) {
    if (next === "library") setFresh(0);
    setTab(next);
  }

  async function removeClip(clip: SavedClip) {
    setClips(await deleteClip(clip.id));
    setRemovedId(clip.id);
    setOpen(null);
  }

  const reportClip = report?.kind === "clip" ? report.clip : null;

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      {screen === "intro" ? <Onboarding onDone={finishIntro} onDoc={setDoc} /> : null}
      {screen === "app" ? (
        <>
          <View style={[styles.page, tab !== "create" && styles.hidden]}>
            <CreateScreen
              removedId={removedId}
              onSaved={() => {
                refresh();
                setFresh((count) => count + 1);
              }}
              onReport={(clip) => setReport({ kind: "clip", clip })}
              onOpenLibrary={() => changeTab("library")}
              onOpenGuidelines={() => setDoc(GUIDELINES)}
            />
          </View>
          <View style={[styles.page, tab !== "library" && styles.hidden]}>
            {tab === "library" ? <LibraryScreen clips={clips} onOpen={setOpen} onCreate={() => changeTab("create")} /> : null}
          </View>
          <View style={[styles.page, tab !== "settings" && styles.hidden]}>
            {tab === "settings" ? (
              <SettingsScreen
                clipCount={clips.length}
                onDoc={setDoc}
                onProblem={() => setReport({ kind: "problem" })}
                onDeleteAll={async () => {
                  await deleteAllClips();
                  refresh();
                }}
                onReplayIntro={() => setScreen("intro")}
              />
            ) : null}
          </View>
          <TabBar tab={tab} onChange={changeTab} badge={fresh} />
        </>
      ) : null}

      <ClipViewer clip={open} onClose={() => setOpen(null)} onReport={(clip) => setReport({ kind: "clip", clip })} onDelete={removeClip} />
      <ReportSheet
        visible={report !== null}
        onClose={() => setReport(null)}
        title={report?.kind === "clip" ? "Report this clip" : "Report a problem"}
        reasons={report?.kind === "clip" ? CLIP_REASONS : PROBLEM_REASONS}
        base={reportClip ? { kind: "clip", clipId: reportClip.id, prompt: reportClip.prompt } : { kind: "problem" }}
        onSent={() => {
          if (reportClip) removeClip(reportClip);
        }}
      />
      <DocScreen doc={doc} onClose={() => setDoc(null)} />
    </View>
  );
}

class AppErrorBoundary extends Component<{ children: ReactNode }, { message: string | null }> {
  state = { message: null as string | null };

  static getDerivedStateFromError(error: Error) {
    return { message: error.message || "AI Video Generator could not open this screen." };
  }

  render() {
    if (this.state.message) {
      return (
        <View style={styles.screen}>
          <Text style={styles.crash}>{this.state.message}</Text>
        </View>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <SafeAreaProvider>
        <Main />
      </SafeAreaProvider>
    </AppErrorBoundary>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.ink },
  page: { flex: 1 },
  hidden: { display: "none" },
  tabBar: {
    flexDirection: "row",
    paddingTop: 8,
    backgroundColor: "rgba(15,14,21,0.98)",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: color.lineStrong,
  },
  tab: { flex: 1, alignItems: "center", gap: 3 },
  tabIcon: { width: 56, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  tabIconOn: { backgroundColor: color.lampSoft },
  tabText: { ...type.small, fontSize: 12, color: color.dim, fontWeight: "700" },
  badge: { position: "absolute", top: 3, right: 14, width: 8, height: 8, borderRadius: 4, backgroundColor: color.mint },
  crash: { color: color.paper, padding: 28, paddingTop: 80, fontSize: 16, lineHeight: 24 },
});
