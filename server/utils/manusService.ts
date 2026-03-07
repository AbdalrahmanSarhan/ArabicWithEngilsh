const MANUS_API_BASE = "https://api.manus.ai/v1";

function getApiKey(): string {
  const key = process.env.MANUS_API_KEY;
  if (!key) throw new Error("MANUS_API_KEY is not configured");
  return key;
}

export interface ManusTask {
  task_id: string;
  task_title: string;
  task_url: string;
  share_url?: string;
}

export interface ManusTaskDetail {
  id: string;
  object: string;
  created_at: number;
  updated_at: number;
  status: "pending" | "running" | "completed" | "failed";
  error?: string;
  model?: string;
  metadata?: {
    task_title?: string;
    task_url?: string;
  };
  output?: Array<{
    id: string;
    status: string;
    role: string;
    type: string;
    content: Array<{
      type: string;
      text?: string;
      fileUrl?: string;
      fileName?: string;
      mimeType?: string;
    }>;
  }>;
  locale?: string;
  credit_usage?: number;
}

export interface ManusTaskListResponse {
  object: string;
  data: ManusTaskDetail[];
  first_id?: string;
  last_id?: string;
  has_more: boolean;
}

export async function createManusTask(
  prompt: string,
  options: {
    agentProfile?: "manus-1.6" | "manus-1.6-lite" | "manus-1.6-max";
    taskMode?: "chat" | "adaptive" | "agent";
    locale?: string;
  } = {}
): Promise<ManusTask> {
  const apiKey = getApiKey();

  const body: Record<string, any> = {
    prompt,
    agentProfile: options.agentProfile || "manus-1.6",
    locale: options.locale || "ar",
    hideInTaskList: false,
    createShareableLink: false,
  };

  if (options.taskMode) {
    body.taskMode = options.taskMode;
  }

  const response = await fetch(`${MANUS_API_BASE}/tasks`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "accept": "application/json",
      "API_KEY": apiKey,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "Unknown error");
    throw new Error(`Manus API error (${response.status}): ${errorText}`);
  }

  return response.json();
}

export async function getManusTask(taskId: string): Promise<ManusTaskDetail> {
  const apiKey = getApiKey();

  const response = await fetch(`${MANUS_API_BASE}/tasks/${taskId}`, {
    method: "GET",
    headers: {
      "accept": "application/json",
      "API_KEY": apiKey,
    },
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "Unknown error");
    throw new Error(`Manus API error (${response.status}): ${errorText}`);
  }

  return response.json();
}

export async function listManusTasks(
  options: { limit?: number; status?: string } = {}
): Promise<ManusTaskListResponse> {
  const apiKey = getApiKey();

  const params = new URLSearchParams();
  if (options.limit) params.set("limit", String(options.limit));
  if (options.status) params.set("status", options.status);

  const url = `${MANUS_API_BASE}/tasks${params.toString() ? `?${params}` : ""}`;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      "accept": "application/json",
      "API_KEY": apiKey,
    },
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "Unknown error");
    throw new Error(`Manus API error (${response.status}): ${errorText}`);
  }

  return response.json();
}

export function extractManusTaskOutput(task: ManusTaskDetail): string {
  if (!task.output || task.output.length === 0) return "";

  const assistantOutputs = task.output.filter(o => o.role === "assistant");
  const parts: string[] = [];

  for (const output of assistantOutputs) {
    for (const content of output.content || []) {
      if (content.type === "output_text" && content.text) {
        parts.push(content.text);
      }
      if (content.fileUrl) {
        const fileName = content.fileName || "ملف";
        parts.push(`\n📎 [${fileName}](${content.fileUrl})`);
      }
    }
  }

  return parts.join("\n\n");
}

export function getManusStatusLabel(status: string): string {
  switch (status) {
    case "pending": return "قيد الانتظار";
    case "running": return "قيد التنفيذ";
    case "completed": return "مكتمل";
    case "failed": return "فشل";
    default: return status;
  }
}
