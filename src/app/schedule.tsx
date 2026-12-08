import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { scheduleData } from "../data/schedule";

const days = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"];

export default function ScheduleScreen() {
  const router = useRouter();
  const [selectedDay, setSelectedDay] = useState("Senin");

  const filteredSchedule = scheduleData.filter(
    (item) => item.day === selectedDay
  );

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Back Navigation */}
        <Pressable
          onPress={() => router.replace("/home")}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="arrow-back" size={16} color="#C4B5FD" />
          <Text style={styles.backText}>Kembali ke Dashboard</Text>
        </Pressable>

        {/* Header */}
        <View style={styles.headerBlock}>
          <View style={styles.eyebrowBadge}>
            <Ionicons name="calendar-outline" size={13} color="#A78BFA" />
            <Text style={styles.eyebrow}>STUDYMATE • SCHEDULE</Text>
          </View>
          <Text style={styles.heading}>Jadwal Kuliah</Text>
          <Text style={styles.subtitle}>
            Atur waktu belajar dan pantau sesi perkuliahan mingguanmu.
          </Text>
        </View>

        {/* Pilihan Hari */}
        <Text style={styles.sectionTitle}>Pilih Hari</Text>

        <View style={styles.dayContainer}>
          {days.map((day) => {
            const isActive = selectedDay === day;
            return (
              <Pressable
                key={day}
                style={[
                  styles.dayButton,
                  isActive && styles.activeDayButton,
                ]}
                onPress={() => setSelectedDay(day)}
              >
                <Text
                  style={[
                    styles.dayText,
                    isActive && styles.activeDayText,
                  ]}
                >
                  {day.substring(0, 3)}
                </Text>
                {isActive && <View style={styles.activeDot} />}
              </Pressable>
            );
          })}
        </View>

        {/* Daftar Jadwal */}
        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>Jadwal {selectedDay}</Text>
          <View style={styles.countPill}>
            <Text style={styles.countPillText}>
              {filteredSchedule.length} Kelas
            </Text>
          </View>
        </View>

        {filteredSchedule.length > 0 ? (
          filteredSchedule.map((item) => (
            <View key={item.id} style={styles.scheduleCard}>
              <View style={styles.iconBox}>
                <Text style={styles.subjectIcon}>{item.icon}</Text>
              </View>

              <View style={styles.scheduleInfo}>
                <Text style={styles.subjectTitle}>{item.subject}</Text>

                <View style={styles.metaRow}>
                  <Ionicons name="time-outline" size={13} color="#A78BFA" />
                  <Text style={styles.timeText}>
                    {item.startTime} - {item.endTime}
                  </Text>
                </View>

                <View style={styles.metaRow}>
                  <Ionicons
                    name="location-outline"
                    size={13}
                    color="#64748B"
                  />
                  <Text style={styles.roomText}>{item.room}</Text>
                </View>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="sunny-outline" size={24} color="#A78BFA" />
            </View>
            <Text style={styles.emptyTitle}>Hari Bebas Kuliah</Text>
            <Text style={styles.emptyText}>
              Tidak ada jadwal perkuliahan pada hari {selectedDay}.
            </Text>
          </View>
        )}

        {/* Study Tip Card */}
        <View style={styles.infoCard}>
          <View style={styles.infoHeader}>
            <Ionicons name="bulb-outline" size={18} color="#A78BFA" />
            <Text style={styles.infoTitle}>Study Tip</Text>
          </View>
          <Text style={styles.infoText}>
            Persiapkan materi 15 menit sebelum kelas dimulai agar diskusi dan
            catatan kuliah lebih efektif.
          </Text>
        </View>

        <Text style={styles.footer}>
          StudyMate • Your companion in learning
        </Text>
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
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
    padding: 20,
    paddingTop: 28,
    paddingBottom: 48,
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
    marginBottom: 24,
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
  sectionTitle: {
    color: "#F8FAFC",
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 12,
  },
  dayContainer: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 26,
  },
  dayButton: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 14,
    backgroundColor: "#111827",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#1F2937",
    gap: 5,
  },
  activeDayButton: {
    backgroundColor: "#4F46E5",
    borderColor: "#6366F1",
  },
  dayText: {
    color: "#94A3B8",
    fontSize: 13,
    fontWeight: "700",
  },
  activeDayText: {
    color: "#FFFFFF",
  },
  activeDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#FFFFFF",
  },
  listHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  countPill: {
    backgroundColor: "#111827",
    borderWidth: 1,
    borderColor: "#1F2937",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 12,
  },
  countPillText: {
    color: "#94A3B8",
    fontSize: 11,
    fontWeight: "700",
  },
  scheduleCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#111827",
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#1F2937",
  },
  iconBox: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: "#1E1B4B",
    borderWidth: 1,
    borderColor: "rgba(99, 102, 241, 0.3)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  subjectIcon: {
    fontSize: 22,
  },
  scheduleInfo: {
    flex: 1,
    gap: 5,
  },
  subjectTitle: {
    color: "#F8FAFC",
    fontSize: 15,
    fontWeight: "800",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  timeText: {
    color: "#C4B5FD",
    fontSize: 12,
    fontWeight: "700",
  },
  roomText: {
    color: "#94A3B8",
    fontSize: 12,
  },
  emptyCard: {
    backgroundColor: "#111827",
    borderWidth: 1,
    borderColor: "#1F2937",
    padding: 26,
    borderRadius: 20,
    alignItems: "center",
    gap: 6,
  },
  emptyIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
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
  emptyText: {
    color: "#94A3B8",
    fontSize: 12,
    textAlign: "center",
  },
  infoCard: {
    backgroundColor: "rgba(99, 102, 241, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(129, 140, 248, 0.25)",
    padding: 18,
    borderRadius: 18,
    marginTop: 20,
  },
  infoHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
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
  footer: {
    color: "#64748B",
    fontSize: 11,
    textAlign: "center",
    marginTop: 28,
  },
  pressed: {
    opacity: 0.8,
  },
});