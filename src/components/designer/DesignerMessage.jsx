import React from "react";
import ReactMarkdown from "react-markdown";

export default function DesignerMessage({ message }) {
  const isUser = message.role === "user";
  if (!message.content) return null;
  return (
    <div className={isUser ? "flex justify-end" : "flex justify-start"}>
      <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${isUser ? "bg-pink-500 text-black font-medium" : "bg-white/10 text-white"}`}>
        {isUser ? <p>{message.content}</p> : <ReactMarkdown className="prose prose-sm prose-invert max-w-none">{message.content}</ReactMarkdown>}
      </div>
    </div>
  );
}