export interface Recording {
  id: string;
  file_name: string;
  status: "pending" | "processing" | "completed" | "error";
  created_at: string;
  file_path: string;
  size: number;
}
