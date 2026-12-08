import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { deleteTask, updateTaskCompleted } from "../services/tasksApi";

export default function TaskDetailScreen() {
  const router = useRouter();

  const { id, title, subject, deadline, completed, username } =
    useLocalSearchParams<{
      id?: string;
      title?: string;
      subject?: string;
      deadline?: string;
      completed?: string;
      username?: string;
    }>();

  const [isCompleted, setIsCompleted] = useState(completed === "true");
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const goBackHome = () => {
    router.replace({
      pathname: "/home",
      params: {
        username: username || "",
      },
    });
  };

  const handleToggleStatus = async () => {
    if (isUpdating) return;
    const nextStatus = !isCompleted;
    setIsCompleted(nextStatus);

    if (!id) return;

    try {
      setIsUpdating(true);
      await updateTaskCompleted(id, nextStatus);
    } catch {
      setIsCompleted(!nextStatus);
    } finally {
      setIsUpdating(false);
    }
  };

  const executeDelete = async () => {
    if (!id || isDeleting) return;
    try {
      setIsDeleting(true);
      await deleteTask(id);
      goBackHome();
    } catch {
      setIsDeleting(false);
    }
  };

  const handleDeletePress = () => {
    if (!id) return;

    if (Platform.OS === "web") {
      const confirmed = window.confirm(
        "Yakin ingin menghapus tugas ini secara permanen?"
      );
      if (confirmed) {
        executeDelete();
      }
    } else {
      Alert.alert(
        "Hapus Tugas",
        "Yakin ingin menghapus tugas ini secara permanen?",
        [
          { text: "Batal", style: "cancel" },
          { text: "Hapus", style: "destructive", onPress: executeDelete },
        ]
      );
    }
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Back Button */}
        <Pressable
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.pressed,
          ]}
          onPress={goBackHome}
        >
          <Ionicons name="arrow-back" size={16} color="#C4B5FD" />
          <Text style={styles.backText}>Kembali ke Dashboard</Text>
        </Pressable>

        {/* Header */}
        <View style={styles.headerBlock}>
          <View style={styles.eyebrowBadge}>
            <Ionicons name="document-text-outline" size={13} color="#A78BFA" />
            <Text style={styles.eyebrow}>STUDYMATE • TASK DETAIL</Text>
          </View>
          <Text style={styles.heading}>Detail Tugas</Text>
          <Text style={styles.subtitle}>
            Kelola status pengerjaan dan informasi lengkap tugas kuliahmu.
          </Text>
        </View>

        {/* Detail Card */}
        <View style={styles.detailCard}>
          <Text style={styles.cardLabel}>NAMA TUGAS</Text>
          <Text style={styles.taskTitle}>
            {title || "Tugas tidak ditemukan"}
          </Text>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <View style={styles.infoIconBox}>
              <Ionicons name="book-outline" size={18} color="#818CF8" />
            </View>
            <View style={styles.infoTextCol}>
              <Text style={styles.cardLabel}>MATA KULIAH</Text>
              <Text style={styles.detailText}>{subject || "-"}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <View style={styles.infoIconBox}>
              <Ionicons name="calendar-outline" size={18} color="#38BDF8" />
            </View>
            <View style={styles.infoTextCol}>
              <Text style={styles.cardLabel}>DEADLINE</Text>
              <Text style={styles.detailText}>{deadline || "-"}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <Text style={styles.cardLabel}>STATUS TUGAS</Text>
          <View
            style={[
              styles.statusBadge,
              isCompleted && styles.completedBadge,
            ]}
          >
            <Ionicons
              name={isCompleted ? "checkmark-circle" : "time"}
              size={15}
              color={isCompleted ? "#34D399" : "#FBBF24"}
            />
            <Text
              style={[
                styles.statusText,
                isCompleted && styles.completedText,
              ]}
            >
              {isCompleted ? "Selesai" : "Belum Selesai"}
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <Pressable
          onPress={handleToggleStatus}
          disabled={isUpdating}
          style={({ pressed }) => [
            styles.primaryActionWrapper,
            pressed && styles.pressed,
          ]}
        >
          <LinearGradient
            colors={
              isCompleted ? ["#334155", "#1E293B"] : ["#6366F1", "#8B5CF6"]
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.primaryActionBtn}
          >
            <Ionicons
              name={
                isCompleted
                  ? "refresh-outline"
                  : "checkmark-done-circle-outline"
              }
              size={19}
              color="#FFFFFF"
            />
            <Text style={styles.primaryActionText}>
              {isCompleted
                ? "Tandai Belum Selesai"
                : "Tandai Tugas Selesai"}
            </Text>
          </LinearGradient>
        </Pressable>

        {id && (
          <Pressable
            onPress={handleDeletePress}
            disabled={isDeleting}
            style={({ pressed }) => [
              styles.deleteButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="trash-outline" size={18} color="#F87171" />
            <Text style={styles.deleteButtonText}>
              {isDeleting ? "Menghapus..." : "Hapus Tugas"}
            </Text>
          </Pressable>
        )}

        {/* Study Tip */}
        <View style={styles.infoCard}>
          <View style={styles.tipHeader}>
            <Ionicons name="sparkles-outline" size={16} color="#A78BFA" />
            <Text style={styles.infoTitle}>Tips Belajar</Text>
          </View>
          <Text style={styles.infoText}>
            Pecah tugas besar menjadi bagian-bagian kecil agar lebih ringan
            dikerjakan dan selesai sebelum tenggat waktu.
          </Text>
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
  content: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 28,
    paddingBottom: 48,
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 8,
    backgroundColor: "#111827",
    borderWidth: 1,
    borderColor: "#1F2937",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    marginBottom: 24,
  },
  backText: {
    color: "#E2E8F0",
    fontSize: 13,
    fontWeight: "700",
  },
  headerBlock: {
    marginBottom: 22,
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
  detailCard: {
    backgroundColor: "#111827",
    borderRadius: 22,
    padding: 22,
    borderWidth: 1,
    borderColor: "#1F2937",
  },
  cardLabel: {
    color: "#64748B",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.1,
    marginBottom: 6,
  },
  taskTitle: {
    color: "#F8FAFC",
    fontSize: 21,
    fontWeight: "800",
    lineHeight: 28,
  },
  divider: {
    height: 1,
    backgroundColor: "#1F2937",
    marginVertical: 18,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  infoIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#1E293B",
    borderWidth: 1,
    borderColor: "#334155",
    alignItems: "center",
    justifyContent: "center",
  },
  infoTextCol: {
    flex: 1,
  },
  detailText: {
    color: "#E2E8F0",
    fontSize: 15,
    fontWeight: "700",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    backgroundColor: "rgba(245, 158, 11, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(251, 191, 36, 0.3)",
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 10,
    marginTop: 4,
  },
  completedBadge: {
    backgroundColor: "rgba(16, 185, 129, 0.14)",
    borderColor: "rgba(52, 211, 153, 0.3)",
  },
  statusText: {
    color: "#FBBF24",
    fontSize: 12,
    fontWeight: "800",
  },
  completedText: {
    color: "#34D399",
  },
  primaryActionWrapper: {
    borderRadius: 14,
    overflow: "hidden",
    marginTop: 18,
  },
  primaryActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 15,
    borderRadius: 14,
  },
  primaryActionText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  deleteButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#111827",
    borderWidth: 1,
    borderColor: "rgba(248, 113, 113, 0.3)",
    borderRadius: 14,
    paddingVertical: 14,
    marginTop: 10,
  },
  deleteButtonText: {
    color: "#F87171",
    fontSize: 14,
    fontWeight: "700",
  },
  infoCard: {
    backgroundColor: "rgba(99, 102, 241, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(129, 140, 248, 0.25)",
    borderRadius: 18,
    padding: 18,
    marginTop: 20,
  },
  tipHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  infoTitle: {
    color: "#C4B5FD",
    fontSize: 14,
    fontWeight: "800",
  },
  infoText: {
    color: "#CBD5E1",
    fontSize: 12,
    lineHeight: 19,
  },
  pressed: {
    opacity: 0.8,
  },
});