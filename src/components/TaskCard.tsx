import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Task } from "../data/tasks";

type TaskCardProps = {
  task: Task;
  onToggle: (id: string | number) => void;
  onPressDetail?: () => void;
};

export default function TaskCard({
  task,
  onToggle,
  onPressDetail,
}: TaskCardProps) {
  const isUrgent =
    task.deadline.toLowerCase().includes("hari ini") ||
    task.deadline.toLowerCase().includes("besok");

  return (
    <Pressable
      onPress={onPressDetail}
      style={({ pressed }) => [
        styles.card,
        task.completed && styles.cardCompleted,
        pressed && styles.pressed,
      ]}
    >
      <Pressable
        onPress={() => onToggle(task.id)}
        hitSlop={10}
        style={[styles.checkbox, task.completed && styles.checkboxChecked]}
      >
        {task.completed && (
          <Ionicons name="checkmark" size={15} color="#FFFFFF" />
        )}
      </Pressable>

      <View style={styles.info}>
        <Text
          style={[styles.title, task.completed && styles.titleCompleted]}
          numberOfLines={2}
        >
          {task.title}
        </Text>
        <Text style={styles.subject}>{task.subject}</Text>
      </View>

      <View
        style={[
          styles.badge,
          isUrgent && !task.completed && styles.urgentBadge,
        ]}
      >
        <Text
          style={[
            styles.badgeText,
            isUrgent && !task.completed && styles.urgentBadgeText,
          ]}
        >
          {task.deadline}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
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
  cardCompleted: {
    backgroundColor: "#0D1320",
    borderColor: "#172033",
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: "#475569",
    backgroundColor: "#1E293B",
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: {
    backgroundColor: "#7C3AED",
    borderColor: "#8B5CF6",
  },
  info: {
    flex: 1,
  },
  title: {
    color: "#F8FAFC",
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20,
  },
  titleCompleted: {
    color: "#64748B",
    textDecorationLine: "line-through",
  },
  subject: {
    color: "#94A3B8",
    fontSize: 12,
    marginTop: 3,
  },
  badge: {
    backgroundColor: "rgba(139, 92, 246, 0.16)",
    borderWidth: 1,
    borderColor: "rgba(167, 139, 250, 0.25)",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  badgeText: {
    color: "#C4B5FD",
    fontSize: 11,
    fontWeight: "700",
  },
  urgentBadge: {
    backgroundColor: "rgba(239, 68, 68, 0.15)",
    borderColor: "rgba(248, 113, 113, 0.3)",
  },
  urgentBadgeText: {
    color: "#FCA5A5",
  },
  pressed: {
    opacity: 0.8,
  },
});