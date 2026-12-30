import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Check, ChevronDown, Loader2, X } from "lucide-react";

const PENDING = ["pending", "running", "in_progress"];

function parseMaybeJson(value) {
  if (value == null) return null;
  if (typeof value !== "string") return value;
  try { return JSON.parse(value); } catch { return value; }
}

function statusOf(toolCall) {
  if (["failed", "error"].includes(toolCall.status)) return "failed";
  const parsed = parseMaybeJson(toolCall.results);
  if (parsed && typeof parsed === "object" && parsed.success === false) return "failed";
  if (PENDING.includes(toolCall.status)) return "running";
  return "done";
}

function ToolCall({ toolCall }) {
  const [open, setOpen] = useState(false);
  const state = statusOf(toolCall);
  const projection = toolCall.display_projection || {};
  const hideDetails = projection.hide_details && projection.details_redacted;
  const label = projection.label || String(toolCall.name || "action").replace(/_/g, " ");
  const text = state === "failed"
    ? (projection.error_label || `${label} failed`)
    : state === "running"
      ? (projection.active_label || `${label}…`)
      : label;

  if (hideDetails) {
    return (
      <p className={`mt-2 flex items-center gap-1.5 text-[11px] ${state === "failed" ? "text-rose-300" : "text-white/45"}`}>
        {state === "running" ? <Loader2 className="h-3 w-3 animate-spin" /> : state === "failed" ? <X className="h-3 w-3" /> : <Check className="h-3 w-3 text-emerald-400" />}
        {text}
      </p>
    );
  }

  const args = parseMaybeJson(toolCall.arguments_string);
  const results = parseMaybeJson(toolCall.results);

  return (
    <div className="mt-2 rounded-lg border border-white/10 bg-black/20">
      <button type="button" onClick={() => setOpen((v) => !v)} className="flex w-full items-center gap-1.5 px-2.5 py-1.5 text-left text-[11px]">
        {state === "running" ? <Loader2 className="h-3 w-3 animate-spin text-fuchsia-400" /> : state === "failed" ? <X className="h-3 w-3 text-rose-400" /> : <Check className="h-3 w-3 text-emerald-400" />}
        <span className={state === "failed" ? "text-rose-300" : "text-white/60"}>{text}</span>
        <ChevronDown className={`ml-auto h-3 w-3 text-white/30 transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="space-y-1 border-t border-white/5 px-2.5 py-2 font-mono text-[10px] text-white/45">
          {args != null && <p className="whitespace-pre-wrap break-words">Parameters: {typeof args === "string" ? args : JSON.stringify(args, null, 1)}</p>}
          {results != null && <p className="whitespace-pre-wrap break-words">Result: {typeof results === "string" ? results : JSON.stringify(results, null, 1)}</p>}
        </div>
      )}
    </div>
  );
}

export default function AdminAgentMessage({ message }) {
  const isUser = message.role === "user";
  return (
    <div className={isUser ? "text-right" : ""}>
      {message.content && (
        isUser ? (
          <p className="inline-block whitespace-pre-wrap rounded-xl bg-fuchsia-500/20 px-3 py-2 text-left text-sm text-fuchsia-50">{message.content}</p>
        ) : (
          <div className="space-y-1.5 text-sm text-white/75 [&_a]:text-fuchsia-300 [&_a]:underline [&_code]:rounded [&_code]:bg-white/10 [&_code]:px-1 [&_li]:ml-4 [&_li]:list-disc [&_p]:leading-relaxed [&_strong]:text-white">
            <ReactMarkdown>{message.content}</ReactMarkdown>
          </div>
        )
      )}
      {message.tool_calls?.map((toolCall, i) => <ToolCall key={i} toolCall={toolCall} />)}
    </div>
  );
}