import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { auth, db } from "../config/firebase";

// Format tugas aplikasi (tetap kompatibel dengan tipe Task di data/tasks.ts)
export type RemoteTask = {
  id: string;
  title: string;
  subject: string;
  deadline: string;
  completed: boolean;
};

const TASKS_COLLECTION = "tasks";

// GET: mengambil semua tugas milik user yang sedang login
export async function getTasks(): Promise<RemoteTask[]> {
  const user = auth.currentUser;
  if (!user) return [];

  const q = query(
    collection(db, TASKS_COLLECTION),
    where("userId", "==", user.uid)
  );

  const snapshot = await getDocs(q);
  const records = snapshot.docs.map((item) => {
    const data = item.data();
    return {
      id: item.id,
      title: data.title ?? "",
      subject: data.subject ?? "",
      deadline: data.deadline ?? "",
      completed: Boolean(data.completed),
      createdAtMs: typeof data.createdAtMs === "number" ? data.createdAtMs : 0,
    };
  });

  records.sort((a, b) => a.createdAtMs - b.createdAtMs);
  return records.map(({ createdAtMs, ...task }) => task);
}

// POST: menambahkan tugas baru ke Firestore
export async function createTask(
  task: Omit<RemoteTask, "id">
): Promise<RemoteTask> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error("Sesi login tidak ditemukan. Silakan login ulang.");
  }

  const docRef = await addDoc(collection(db, TASKS_COLLECTION), {
    title: task.title,
    subject: task.subject,
    deadline: task.deadline,
    completed: task.completed,
    userId: user.uid,
    createdAtMs: Date.now(),
  });

  return {
    id: docRef.id,
    ...task,
  };
}

// UPDATE: menyimpan perubahan status centang tugas ke Firestore
export async function updateTaskCompleted(
  taskId: string | number,
  completed: boolean
): Promise<void> {
  await updateDoc(doc(db, TASKS_COLLECTION, String(taskId)), {
    completed,
  });
}

// DELETE: menghapus tugas dari Firestore (opsional untuk halaman task-detail)
export async function deleteTask(taskId: string | number): Promise<void> {
  await deleteDoc(doc(db, TASKS_COLLECTION, String(taskId)));
}