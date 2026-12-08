import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const GUIDE_ITEMS = [
  {
    id: "sync",
    icon: "cloud-done-outline" as const,
    color: "#34D399",
    title: "Sinkronisasi Firebase Cloud",
    body: "Semua akun dan daftar tugasmu tersimpan aman di Firebase Authentication serta Cloud Firestore, sehingga data tetap sinkron saat dibuka di Web maupun Android.",
  },
  {
    id: "session",
    icon: "shield-checkmark-outline" as const,
    color: "#818CF8",
    title: "Sesi Login Otomatis",
    body: "Kamu tidak perlu login berulang kali setiap membuka aplikasi. Sesi login akan tetap aktif sampai kamu menekan tombol Keluar dari Akun.",
  },
  {
    id: "tasks",
    icon: "checkbox-outline" as const,
    color: "#38BDF8",
    title: "Manajemen Tugas & Deadline",
    body: "Tambahkan tugas baru, saring berdasarkan status Aktif atau Selesai, dan ketuk kartu tugas untuk membuka detail maupun menghapus tugas.",
  },
  {
    id: "schedule",
    icon: "calendar-outline" as const,
    color: "#FBBF24",
    title: "Jadwal Kuliah Mingguan",
    body: "Pantau jam masuk kuliah dan lokasi ruang kelas dari hari Senin hingga Jumat melalui menu Jadwal Kuliah.",
  },
];

export default function ExploreScreen() {
  const router = useRouter();
  const safeAreaInsets = useSafeAreaInsets();
  const [openId, setOpenId] = useState<string | null>("sync");

  const bottomPadding =
    Platform.OS === "web"
      ? Spacing.six
      : safeAreaInsets.bottom + BottomTabInset + Spacing.four;

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        contentContainerStyle={[
          styles.contentContainer,
          {
            paddingTop:
              Platform.OS === "web" ? 32 : Math.max(safeAreaInsets.top, 24),
            paddingBottom: bottomPadding,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.headerBlock}>
            <View style={styles.eyebrowBadge}>
              <Ionicons name="compass-outline" size={13} color="#A78BFA" />
              <Text style={styles.eyebrow}>STUDYMATE • EXPLORE</Text>
            </View>
            <Text style={styles.heading}>Panduan Workspace</Text>
            <Text style={styles.subtitle}>
              Pelajari fitur utama yang membantu mengatur kuliah dan tugasmu
              setiap hari.
            </Text>
          </View>

          {/* Highlight Card */}
          <LinearGradient
            colors={["#171E36", "#1E1B4B", "#2E1065"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.bannerCard}
          >
            <View style={styles.bannerIconBox}>
              <Ionicons name="rocket-outline" size={22} color="#FFFFFF" />
            </View>
            <View style={styles.bannerTextCol}>
              <Text style={styles.bannerTitle}>Multi-Platform Ready</Text>
              <Text style={styles.bannerSub}>
                Berjalan mulus di Android & Web dengan satu akun yang sama.
              </Text>
            </View>
          </LinearGradient>

          {/* Accordion Guides */}
          <Text style={styles.sectionTitle}>Fitur & Cara Kerja</Text>

          <View style={styles.accordionList}>
            {GUIDE_ITEMS.map((item) => {
              const expanded = openId === item.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => setOpenId(expanded ? null : item.id)}
                  style={styles.accordionCard}
                >
                  <View style={styles.accordionHeader}>
                    <View
                      style={[
                        styles.itemIconBox,
                        { backgroundColor: "rgba(99, 102, 241, 0.14)" },
                      ]}
                    >
                      <Ionicons name={item.icon} size={18} color={item.color} />
                    </View>
                    <Text style={styles.accordionTitle}>{item.title}</Text>
                    <Ionicons
                      name={expanded ? "chevron-up" : "chevron-down"}
                      size={18}
                      color="#94A3B8"
                    />
                  </View>

                  {expanded && (
                    <Text style={styles.accordionBody}>{item.body}</Text>
                  )}
                </Pressable>
              );
            })}
          </View>

          {/* Quick Jump Button */}
          <Pressable
            onPress={() => router.replace("/home")}
            style={({ pressed }) => [
              styles.ctaButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.ctaText}>Buka Dashboard Tugas</Text>
            <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#090D16",
  },
  contentContainer: {
    paddingHorizontal: 20,
    alignItems: "center",
  },
  container: {
    width: "100%",
    maxWidth: MaxContentWidth,
  },
  headerBlock: {
    marginBottom: 20,
  },
  eyebrowBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    backgroundColor: "rgba(139, 92, 246, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(167, 139, 250, 0.28)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 10,
  },
  eyebrow: {
    color: "#C4B5FD",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
  heading: {
    color: "#F8FAFC",
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  subtitle: {
    color: "#94A3B8",
    fontSize: 13,
    lineHeight: 20,
    marginTop: 6,
  },
  bannerCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 18,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(139, 92, 246, 0.28)",
    marginBottom: 24,
  },
  bannerIconBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  bannerTextCol: {
    flex: 1,
  },
  bannerTitle: {
    color: "#F8FAFC",
    fontSize: 15,
    fontWeight: "800",
    marginBottom: 3,
  },
  bannerSub: {
    color: "#CBD5E1",
    fontSize: 12,
    lineHeight: 18,
  },
  sectionTitle: {
    color: "#F8FAFC",
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 12,
  },
  accordionList: {
    gap: 10,
  },
  accordionCard: {
    backgroundColor: "#111827",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#1F2937",
  },
  accordionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  itemIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  accordionTitle: {
    flex: 1,
    color: "#F8FAFC",
    fontSize: 14,
    fontWeight: "700",
  },
  accordionBody: {
    color: "#94A3B8",
    fontSize: 13,
    lineHeight: 20,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#1F2937",
  },
  ctaButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#4F46E5",
    paddingVertical: 15,
    borderRadius: 14,
    marginTop: 22,
  },
  ctaText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.85,
  },
});