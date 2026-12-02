export type Op = {
  status: "idle" | "loading" | "success" | "error";
  message: string;
};

export const IDLE: Op = { status: "idle", message: "" };
