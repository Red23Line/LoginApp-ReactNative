import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import TaskCard from "../components/TaskCard";
import { auth, db } from "../config/firebase";
import { Task } from "../data/tasks";
import { logoutUser, subscribeAuthState } from "../services/authService";
import {
  createTask,
  getTasks,
  updateTaskCompleted,
} from "../services/tasksApi";

type TaskFilter = "all" | "pending" | "completed";

const QUICK_DEADLINES = ["Hari ini", "Besok", "3 Hari Lagi", "Minggu Depan"];

export default function HomeScreen() {
  const router = useRouter();
  const { username: paramUsername } = useLocalSearchParams<{
    username?: string;
  }>();

  const [displayName, setDisplayName] = useState(
    paramUsername || auth.currentUser?.displayName || ""
  );

  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<TaskFilter>("all");
  const [isLoadingTasks, setIsLoadingTasks] = useState(true);
  const [taskLoadError, setTaskLoadError] = useState("");

  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newSubject, setNewSubject] = useState("");
  const [newDeadline, setNewDeadline] = useState("");
  const [addTaskError, setAddTaskError] = useState("");
  const [isSavingTask, setIsSavingTask] = useState(false);

  useEffect(() => {
    let isActive = true;

    const unsubscribe = subscribeAuthState(async (currentUser) => {
      if (!currentUser) {
        if (isActive) {
          setTasks([]);
          setIsLoadingTasks(false);
        }
        return;
      }

      if (currentUser.displayName) {
        setDisplayName(currentUser.displayName);
      } else if (!paramUsername) {
        try {
          const userSnap = await getDoc(doc(db, "users", currentUser.uid));
          if (userSnap.exists() && userSnap.data().name) {
            setDisplayName(userSnap.data().name);
          } else if (currentUser.email) {
            setDisplayName(currentUser.email.split("@")[0]);
          }
        } catch {
          if (currentUser.email) {
            setDisplayName(currentUser.email.split("@")[0]);
          }
        }
      }

      try {
        setIsLoadingTasks(true);
        setTaskLoadError("");
        const remoteTasks = await getTasks();
        if (isActive) {
          setTasks(remoteTasks);
        }
      } catch (error) {
        if (isActive) {
          setTaskLoadError(
            error instanceof Error
              ? error.message
              : "Gagal mengambil data tugas"
          );
        }
      } finally {
        if (isActive) {
          setIsLoadingTasks(false);
        }
      }
    });

    return () => {
      isActive = false;
      unsubscribe();
    };
  }, [paramUsername]);

  const completedTasks = tasks.filter((task) => task.completed).length;
  const pendingTasks = tasks.length - completedTasks;
  const progress =
    tasks.length === 0
      ? 0
      : Math.round((completedTasks / tasks.length) * 100);

  const filteredTasks = tasks.filter((task) => {
    if (filter === "pending") return !task.completed;
    if (filter === "completed") return task.completed;
    return true;
  });

  const toggleTask = async (id: string | number) => {
    const targetTask = tasks.find((t) => t.id === id);
    if (!targetTask) return;

    const nextCompleted = !targetTask.completed;

    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === id ? { ...task, completed: nextCompleted } : task
      )
    );

    try {
      await updateTaskCompleted(id, nextCompleted);
    } catch {
      setTasks((currentTasks) =>
        currentTasks.map((task) =>
          task.id === id ? { ...task, completed: !nextCompleted } : task
        )
      );
    }
  };

  const addTask = async () => {
    if (!newTitle.trim() || !newSubject.trim() || !newDeadline.trim()) {
      setAddTaskError("Semua kolom wajib diisi.");
      return;
    }

    try {
      setIsSavingTask(true);
      setAddTaskError("");

      const createdTask = await createTask({
        title: newTitle.trim(),
        subject: newSubject.trim(),
        deadline: newDeadline.trim(),
        completed: false,
      });

      setTasks((currentTasks) => [...currentTasks, createdTask]);

      setNewTitle("");
      setNewSubject("");
      setNewDeadline("");
      setAddTaskError("");
      setShowAddModal(false);
    } catch (error) {
      setAddTaskError(
        error instanceof Error ? error.message : "Gagal menyimpan tugas"
      );
    } finally {
      setIsSavingTask(false);
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    router.replace("/");
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Navigation Bar */}
        <View style={styles.topBar}>
          <View style={styles.brandRow}>
            <LinearGradient
              colors={["#6366F1", "#8B5CF6"]}
              style={styles.brandIcon}
            >
              <Ionicons name="layers" size={20} color="#FFFFFF" />
            </LinearGradient>
            <View>
              <Text style={styles.brandName}>StudyMate</Text>
              <Text style={styles.brandTag}>● Cloud Sync Active</Text>
            </View>
          </View>

          <View style={styles.topActions}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {(displayName?.trim().charAt(0) || "S").toUpperCase()}
              </Text>
            </View>
            <Pressable
              onPress={handleLogout}
              style={({ pressed }) => [
                styles.iconLogoutBtn,
                pressed && styles.pressed,
              ]}
              accessibilityLabel="Logout"
            >
              <Ionicons name="log-out-outline" size={20} color="#F87171" />
            </Pressable>
          </View>
        </View>

        {/* Hero Banner + Embedded Progress */}
        <LinearGradient
          colors={["#171E36", "#1E1B4B", "#2E1065"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <View style={styles.heroTopRow}>
            <View style={styles.heroTextCol}>
              <Text style={styles.heroEyebrow}>DASHBOARD BELAJAR</Text>
              <Text style={styles.heroGreeting}>
                Halo, {displayName || "Mahasiswa"}
              </Text>
              <Text style={styles.heroSubtext}>
                {pendingTasks === 0 && tasks.length > 0
                  ? "Semua tugasmu sudah tuntas hari ini."
                  : `Kamu punya ${pendingTasks} tugas aktif yang perlu diselesaikan.`}
              </Text>
            </View>

            <View style={styles.percentRing}>
              <Text style={styles.percentRingValue}>{progress}%</Text>
              <Text style={styles.percentRingLabel}>Done</Text>
            </View>
          </View>

          <View style={styles.heroProgressTrack}>
            <LinearGradient
              colors={["#38BDF8", "#A78BFA"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.heroProgressFill, { width: `${progress}%` }]}
            />
          </View>

          <View style={styles.heroFooterRow}>
            <Text style={styles.heroFooterText}>
              {completedTasks} dari {tasks.length} tugas selesai
            </Text>
            <Pressable
              onPress={() => {
                setAddTaskError("");
                setShowAddModal(true);
              }}
              style={({ pressed }) => [
                styles.heroQuickAdd,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons name="add" size={16} color="#FFFFFF" />
              <Text style={styles.heroQuickAddText}>Tugas Baru</Text>
            </Pressable>
          </View>
        </LinearGradient>

        {/* Bento Stats Row */}
        <View style={styles.bentoRow}>
          <View style={styles.bentoCard}>
            <View
              style={[
                styles.bentoIconWrap,
                { backgroundColor: "rgba(99, 102, 241, 0.16)" },
              ]}
            >
              <Ionicons name="albums-outline" size={18} color="#818CF8" />
            </View>
            <Text style={styles.bentoValue}>{tasks.length}</Text>
            <Text style={styles.bentoLabel}>Total Tugas</Text>
          </View>

          <View style={styles.bentoCard}>
            <View
              style={[
                styles.bentoIconWrap,
                { backgroundColor: "rgba(245, 158, 11, 0.16)" },
              ]}
            >
              <Ionicons name="time-outline" size={18} color="#FBBF24" />
            </View>
            <Text style={styles.bentoValue}>{pendingTasks}</Text>
            <Text style={styles.bentoLabel}>Berjalan</Text>
          </View>

          <View style={styles.bentoCard}>
            <View
              style={[
                styles.bentoIconWrap,
                { backgroundColor: "rgba(16, 185, 129, 0.16)" },
              ]}
            >
              <Ionicons
                name="checkmark-done-outline"
                size={18}
                color="#34D399"
              />
            </View>
            <Text style={styles.bentoValue}>{completedTasks}</Text>
            <Text style={styles.bentoLabel}>Selesai</Text>
          </View>
        </View>

        {/* Tasks Section Header */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Daftar Tugas</Text>
            <Text style={styles.sectionSubtitle}>
              Ketuk kotak untuk menandai selesai
            </Text>
          </View>

          <Pressable
            onPress={() => {
              setAddTaskError("");
              setShowAddModal(true);
            }}
            style={({ pressed }) => [
              styles.addPillBtn,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="add-circle" size={18} color="#FFFFFF" />
            <Text style={styles.addPillText}>Tambah</Text>
          </Pressable>
        </View>

        {/* Filter Tabs */}
        <View style={styles.filterRow}>
          {(
            [
              { key: "all", label: `Semua (${tasks.length})` },
              { key: "pending", label: `Aktif (${pendingTasks})` },
              { key: "completed", label: `Selesai (${completedTasks})` },
            ] as const
          ).map((tab) => {
            const active = filter === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setFilter(tab.key)}
                style={[styles.filterPill, active && styles.filterPillActive]}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    active && styles.filterPillTextActive,
                  ]}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Task List States */}
        {isLoadingTasks && (
          <View style={styles.emptyCard}>
            <ActivityIndicator size="small" color="#818CF8" />
            <Text style={styles.emptySubtitle}>Menyinkronkan tugas...</Text>
          </View>
        )}

        {taskLoadError !== "" && (
          <View style={styles.errorBanner}>
            <Ionicons name="warning-outline" size={18} color="#F87171" />
            <Text style={styles.errorBannerText}>{taskLoadError}</Text>
          </View>
        )}

        {!isLoadingTasks &&
          taskLoadError === "" &&
          filteredTasks.length === 0 && (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIconCircle}>
                <Ionicons
                  name="clipboard-outline"
                  size={26}
                  color="#A78BFA"
                />
              </View>
              <Text style={styles.emptyTitle}>
                {filter === "all"
                  ? "Belum ada tugas"
                  : "Tidak ada tugas di kategori ini"}
              </Text>
              <Text style={styles.emptySubtitle}>
                {filter === "all"
                  ? "Tekan tombol Tambah untuk mencatat tugas kuliah pertamamu."
                  : "Coba pindah tab filter untuk melihat tugas lainnya."}
              </Text>
            </View>
          )}

        {filteredTasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onToggle={toggleTask}
            onPressDetail={() =>
              router.push({
                pathname: "/task-detail",
                params: {
                  id: String(task.id),
                  title: task.title,
                  subject: task.subject,
                  deadline: task.deadline,
                  completed: String(task.completed),
                  username: displayName || "",
                },
              })
            }
          />
        ))}

        {/* Schedule Section */}
        <View style={[styles.sectionHeader, { marginTop: 22 }]}>
          <View>
            <Text style={styles.sectionTitle}>Jadwal Kuliah</Text>
            <Text style={styles.sectionSubtitle}>Ringkasan sesi hari ini</Text>
          </View>

          <Pressable
            onPress={() => router.push("/schedule")}
            style={({ pressed }) => [
              styles.linkButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.linkButtonText}>Semua Jadwal</Text>
            <Ionicons name="chevron-forward" size={15} color="#A78BFA" />
          </Pressable>
        </View>

        <View style={styles.scheduleCard}>
          <View style={styles.timePill}>
            <Text style={styles.timeStart}>08:00</Text>
            <Text style={styles.timeEnd}>09:40</Text>
          </View>
          <View style={styles.scheduleAccent} />
          <View style={styles.scheduleBody}>
            <Text style={styles.scheduleTitle}>Mobile Programming</Text>
            <View style={styles.scheduleMetaRow}>
              <Ionicons name="location-outline" size={13} color="#64748B" />
              <Text style={styles.scheduleMeta}>Ruang Kelas • Sesi Pagi</Text>
            </View>
          </View>
          <View style={styles.scheduleTag}>
            <Text style={styles.scheduleTagText}>Wajib</Text>
          </View>
        </View>

        <View style={styles.scheduleCard}>
          <View style={styles.timePill}>
            <Text style={styles.timeStart}>10:00</Text>
            <Text style={styles.timeEnd}>11:40</Text>
          </View>
          <View
            style={[styles.scheduleAccent, { backgroundColor: "#38BDF8" }]}
          />
          <View style={styles.scheduleBody}>
            <Text style={styles.scheduleTitle}>Basis Data</Text>
            <View style={styles.scheduleMetaRow}>
              <Ionicons name="location-outline" size={13} color="#64748B" />
              <Text style={styles.scheduleMeta}>Lab Komputer • Praktikum</Text>
            </View>
          </View>
          <View
            style={[
              styles.scheduleTag,
              {
                backgroundColor: "rgba(56, 189, 248, 0.14)",
                borderColor: "rgba(56, 189, 248, 0.28)",
              },
            ]}
          >
            <Text style={[styles.scheduleTagText, { color: "#38BDF8" }]}>
              Lab
            </Text>
          </View>
        </View>

        {/* Bottom Sign Out Card */}
        <Pressable
          onPress={handleLogout}
          style={({ pressed }) => [
            styles.logoutFooterBtn,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="log-out-outline" size={18} color="#F87171" />
          <Text style={styles.logoutFooterText}>Keluar dari Akun</Text>
        </Pressable>
      </ScrollView>

      {/* Bottom Sheet Modal: Tambah Tugas */}
      <Modal
        visible={showAddModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable
            style={styles.modalOverlayDismiss}
            onPress={() => setShowAddModal(false)}
          />
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />

            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Tambah Tugas Baru</Text>
                <Text style={styles.modalSubtitle}>
                  Tersimpan otomatis ke akunmu
                </Text>
              </View>
              <Pressable
                onPress={() => setShowAddModal(false)}
                style={styles.modalCloseBtn}
              >
                <Ionicons name="close" size={20} color="#94A3B8" />
              </Pressable>
            </View>

            <Text style={styles.inputLabel}>Judul Tugas</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Misal: Membuat Prototype UI"
              placeholderTextColor="#64748B"
              value={newTitle}
              onChangeText={setNewTitle}
            />

            <Text style={styles.inputLabel}>Mata Kuliah</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Misal: Mobile Programming"
              placeholderTextColor="#64748B"
              value={newSubject}
              onChangeText={setNewSubject}
            />

            <Text style={styles.inputLabel}>Tenggat Waktu (Deadline)</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Misal: 16 Des 2026"
              placeholderTextColor="#64748B"
              value={newDeadline}
              onChangeText={setNewDeadline}
            />

            {/* Quick Deadline Chips */}
            <View style={styles.quickChipRow}>
              {QUICK_DEADLINES.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setNewDeadline(item)}
                  style={[
                    styles.quickChip,
                    newDeadline === item && styles.quickChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.quickChipText,
                      newDeadline === item && styles.quickChipTextActive,
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              ))}
            </View>

            {addTaskError !== "" && (
              <Text style={styles.modalError}>{addTaskError}</Text>
            )}

            <Pressable
              onPress={addTask}
              disabled={isSavingTask}
              style={({ pressed }) => [
                styles.modalSaveWrapper,
                pressed && styles.pressed,
              ]}
            >
              <LinearGradient
                colors={["#6366F1", "#8B5CF6"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.modalSaveBtn}
              >
                <Ionicons name="checkmark-circle" size={18} color="#FFFFFF" />
                <Text style={styles.modalSaveText}>
                  {isSavingTask ? "Menyimpan..." : "Simpan Tugas"}
                </Text>
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      </Modal>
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
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 48,
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  brandIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: {
    color: "#F8FAFC",
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  brandTag: {
    color: "#34D399",
    fontSize: 11,
    fontWeight: "600",
    marginTop: 1,
  },
  topActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#1E1B4B",
    borderWidth: 1.5,
    borderColor: "#4F46E5",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#C4B5FD",
    fontSize: 16,
    fontWeight: "800",
  },
  iconLogoutBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(239, 68, 68, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(248, 113, 113, 0.28)",
    alignItems: "center",
    justifyContent: "center",
  },
  heroCard: {
    borderRadius: 24,
    padding: 22,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "rgba(139, 92, 246, 0.28)",
  },
  heroTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 18,
  },
  heroTextCol: {
    flex: 1,
  },
  heroEyebrow: {
    color: "#A5B4FC",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.2,
    marginBottom: 6,
  },
  heroGreeting: {
    color: "#F8FAFC",
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.4,
    marginBottom: 6,
  },
  heroSubtext: {
    color: "#CBD5E1",
    fontSize: 13,
    lineHeight: 19,
  },
  percentRing: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    borderWidth: 2,
    borderColor: "#818CF8",
    alignItems: "center",
    justifyContent: "center",
  },
  percentRingValue: {
    color: "#F8FAFC",
    fontSize: 16,
    fontWeight: "800",
  },
  percentRingLabel: {
    color: "#A5B4FC",
    fontSize: 10,
    fontWeight: "600",
  },
  heroProgressTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    overflow: "hidden",
    marginBottom: 14,
  },
  heroProgressFill: {
    height: "100%",
    borderRadius: 999,
  },
  heroFooterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heroFooterText: {
    color: "#94A3B8",
    fontSize: 12,
    fontWeight: "600",
  },
  heroQuickAdd: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255, 255, 255, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  heroQuickAddText: {
    color: "#F8FAFC",
    fontSize: 12,
    fontWeight: "700",
  },
  bentoRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 24,
  },
  bentoCard: {
    flex: 1,
    backgroundColor: "#111827",
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: "#1F2937",
  },
  bentoIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  bentoValue: {
    color: "#F8FAFC",
    fontSize: 22,
    fontWeight: "800",
  },
  bentoLabel: {
    color: "#94A3B8",
    fontSize: 11,
    fontWeight: "600",
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  sectionTitle: {
    color: "#F8FAFC",
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  sectionSubtitle: {
    color: "#64748B",
    fontSize: 12,
    marginTop: 2,
  },
  addPillBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#6366F1",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
  },
  addPillText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  filterRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#111827",
    borderWidth: 1,
    borderColor: "#1F2937",
  },
  filterPillActive: {
    backgroundColor: "#4F46E5",
    borderColor: "#6366F1",
  },
  filterPillText: {
    color: "#94A3B8",
    fontSize: 12,
    fontWeight: "600",
  },
  filterPillTextActive: {
    color: "#FFFFFF",
  },
  emptyCard: {
    backgroundColor: "#111827",
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#1F2937",
    marginBottom: 12,
    gap: 8,
  },
  emptyIconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(139, 92, 246, 0.14)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  emptyTitle: {
    color: "#F8FAFC",
    fontSize: 15,
    fontWeight: "700",
  },
  emptySubtitle: {
    color: "#94A3B8",
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(239, 68, 68, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(248, 113, 113, 0.3)",
    padding: 12,
    borderRadius: 14,
    marginBottom: 12,
  },
  errorBannerText: {
    flex: 1,
    color: "#FCA5A5",
    fontSize: 12,
    fontWeight: "600",
  },
  linkButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: "rgba(139, 92, 246, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(167, 139, 250, 0.25)",
  },
  linkButtonText: {
    color: "#C4B5FD",
    fontSize: 12,
    fontWeight: "700",
  },
  scheduleCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#111827",
    borderRadius: 18,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#1F2937",
    gap: 12,
  },
  timePill: {
    alignItems: "center",
    minWidth: 48,
  },
  timeStart: {
    color: "#F8FAFC",
    fontSize: 13,
    fontWeight: "800",
  },
  timeEnd: {
    color: "#64748B",
    fontSize: 11,
    fontWeight: "600",
    marginTop: 2,
  },
  scheduleAccent: {
    width: 4,
    height: 36,
    borderRadius: 4,
    backgroundColor: "#8B5CF6",
  },
  scheduleBody: {
    flex: 1,
  },
  scheduleTitle: {
    color: "#F8FAFC",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 4,
  },
  scheduleMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  scheduleMeta: {
    color: "#94A3B8",
    fontSize: 12,
  },
  scheduleTag: {
    backgroundColor: "rgba(139, 92, 246, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(167, 139, 250, 0.25)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  scheduleTagText: {
    color: "#C4B5FD",
    fontSize: 11,
    fontWeight: "700",
  },
  logoutFooterBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#111827",
    borderWidth: 1,
    borderColor: "rgba(248, 113, 113, 0.28)",
    borderRadius: 16,
    paddingVertical: 14,
    marginTop: 20,
  },
  logoutFooterText: {
    color: "#F87171",
    fontSize: 13,
    fontWeight: "700",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(3, 7, 18, 0.78)",
    justifyContent: "flex-end",
  },
  modalOverlayDismiss: {
    flex: 1,
  },
  modalSheet: {
    backgroundColor: "#111827",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderColor: "#1F2937",
    padding: 24,
    paddingBottom: 34,
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 4,
    backgroundColor: "#334155",
    alignSelf: "center",
    marginBottom: 18,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  modalTitle: {
    color: "#F8FAFC",
    fontSize: 19,
    fontWeight: "800",
  },
  modalSubtitle: {
    color: "#94A3B8",
    fontSize: 12,
    marginTop: 2,
  },
  modalCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#1E293B",
    alignItems: "center",
    justifyContent: "center",
  },
  inputLabel: {
    color: "#CBD5E1",
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 6,
  },
  modalInput: {
    backgroundColor: "#1E293B",
    borderWidth: 1,
    borderColor: "#334155",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: "#F8FAFC",
    marginBottom: 14,
  },
  quickChipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 16,
  },
  quickChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#1E293B",
    borderWidth: 1,
    borderColor: "#334155",
  },
  quickChipActive: {
    backgroundColor: "rgba(99, 102, 241, 0.22)",
    borderColor: "#818CF8",
  },
  quickChipText: {
    color: "#94A3B8",
    fontSize: 12,
    fontWeight: "600",
  },
  quickChipTextActive: {
    color: "#C4B5FD",
  },
  modalError: {
    color: "#FCA5A5",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 12,
  },
  modalSaveWrapper: {
    borderRadius: 14,
    overflow: "hidden",
    marginTop: 4,
  },
  modalSaveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 15,
    borderRadius: 14,
  },
  modalSaveText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.8,
  },
});