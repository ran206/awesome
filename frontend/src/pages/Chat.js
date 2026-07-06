import { useState, useRef, useEffect, useCallback } from "react";
import { Input, Button, Typography, message } from "antd";
import {
  SendOutlined,
  RobotOutlined,
  UserOutlined,
  ThunderboltOutlined,
  PictureOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import ConversationSidebar from "../components/ConversationSidebar";
import { getConversations, getConversation, deleteConversation, getAgentActivities } from "../api";
import "./Chat.css";

const { Text } = Typography;

const BASE_URL = "http://localhost:8000";

const SUGGESTIONS = [
  "什么是机器学习？",
  "如何理解傅里叶变换？",
  "Python 和 Java 的区别",
  "什么是深度学习？",
  "如何高效学习编程？",
  "介绍一下数据库索引",
];

function TypingIndicator() {
  return (
    <div className="chat-bubble-ai" style={{ display: "flex", justifyContent: "flex-start", marginBottom: 20 }}>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 10 }}>
        <div
          style={{
            width: 32, height: 32, borderRadius: 8,
            background: "#eef2ff",
            display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <RobotOutlined style={{ fontSize: 15, color: "#4f46e5" }} />
        </div>
        <div
          style={{
            padding: "14px 18px", borderRadius: "14px 14px 14px 4px",
            background: "#fff", boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
            display: "flex", gap: 5, alignItems: "center",
          }}
        >
          <span className="typing-dot" style={{ animationDelay: "0s" }} />
          <span className="typing-dot" style={{ animationDelay: "0.2s" }} />
          <span className="typing-dot" style={{ animationDelay: "0.4s" }} />
        </div>
      </div>
    </div>
  );
}

export default function Chat() {
  const [conversations, setConversations] = useState([]);
  const [convsLoading, setConvsLoading] = useState(true);
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [msgLoading, setMsgLoading] = useState(false);
  const [hoveredSuggestion, setHoveredSuggestion] = useState(null);
  const [streamingMsgId, setStreamingMsgId] = useState(null);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [agentActivities, setAgentActivities] = useState([]);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const fileRef = useRef(null);
  const abortRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => { scrollToBottom(); }, [messages]);
  useEffect(() => { inputRef.current?.focus(); }, []);

  const loadConversations = useCallback(async () => {
    try {
      const { data } = await getConversations();
      setConversations(data);
      return data;
    } catch { return []; }
  }, []);

  const loadMessages = useCallback(async (convId) => {
    setMsgLoading(true);
    try {
      const { data } = await getConversation(convId);
      setMessages(
        data.messages.map((m) => ({
          key: `${m.id || m.created_at}-${m.role}`,
          role: m.role,
          content: m.content,
          time: new Date(m.created_at).toLocaleTimeString("zh-CN", {
            hour: "2-digit", minute: "2-digit",
          }),
        }))
      );
    } catch { setMessages([]); }
    finally { setMsgLoading(false); }
  }, []);

  useEffect(() => {
    loadConversations().then((data) => {
      setConvsLoading(false);
      if (data && data.length > 0) {
        setActiveConvId(data[0].id);
        loadMessages(data[0].id);
      }
    });
  }, []);

  const handleSelectConv = (convId) => {
    setActiveConvId(convId);
    setInput("");
    loadMessages(convId);
  };

  const handleNewConv = () => {
    setActiveConvId(null);
    setMessages([]);
    setInput("");
    inputRef.current?.focus();
  };

  const handleDeleteConv = async (convId) => {
    try {
      await deleteConversation(convId);
      const data = await loadConversations();
      if (convId === activeConvId) {
        if (data && data.length > 0) {
          setActiveConvId(data[0].id);
          loadMessages(data[0].id);
        } else { handleNewConv(); }
      }
    } catch {}
  };

  const handleSend = async (text) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;

    const now = new Date().toLocaleTimeString("zh-CN", {
      hour: "2-digit", minute: "2-digit",
    });

    const userKey = Date.now();
    const userMsg = { key: `user-${userKey}`, role: "user", content: msg, time: now };
    const aiKey = userKey + 1;
    const aiMsg = { key: `ai-${aiKey}`, role: "assistant", content: "", time: "" };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    // Show typing indicator after a brief delay
    setTimeout(() => {
      setMessages((prev) => {
        // Guard: don't add duplicate ai message if already added
        if (prev.some(m => m.key === aiMsg.key)) return prev;
        return [...prev, aiMsg];
      });
      setStreamingMsgId(aiMsg.key);
    }, 200);

    try {
      const token = localStorage.getItem("token");
      const body = { message: msg };
      if (activeConvId) body.conversation_id = activeConvId;
      if (uploadedImage) body.image = uploadedImage;

      const controller = new AbortController();
      abortRef.current = controller;

      const response = await fetch(`${BASE_URL}/api/chat/stream`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.detail || "请求失败");
      }

      const convId = response.headers.get("X-Conversation-Id");
      if (convId && !activeConvId) {
        setActiveConvId(parseInt(convId, 10));
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let decodedSoFar = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        // Decode with {stream: true} to handle split multi-byte chars,
        // but track accumulated text to only append the NEW portion
        const accumulated = decoder.decode(value, { stream: true });
        const incremental = accumulated.slice(decodedSoFar.length);
        decodedSoFar = accumulated;

        if (incremental) {
          setMessages((prev) => {
            const updated = [...prev];
            const last = updated[updated.length - 1];
            if (last && last.role === "assistant") {
              last.content += incremental;
            }
            return [...updated];
          });
        }
      }

      // Flush any remaining text
      const remaining = decoder.decode();
      if (remaining.length > decodedSoFar.length) {
        const final = remaining.slice(decodedSoFar.length);
        if (final) {
          setMessages((prev) => {
            const updated = [...prev];
            const last = updated[updated.length - 1];
            if (last && last.role === "assistant") {
              last.content += final;
            }
            return [...updated];
          });
        }
      }

      const endTime = new Date().toLocaleTimeString("zh-CN", {
        hour: "2-digit", minute: "2-digit",
      });
      setMessages((prev) => {
        const updated = [...prev];
        const last = updated[updated.length - 1];
        if (last && last.role === "assistant") {
          last.time = endTime;
          // Remove trailing cursor class
        }
        return [...updated];
      });
      setStreamingMsgId(null);
      setUploadedImage(null);
      loadConversations();
      try {
        const { data } = await getAgentActivities(0);
        setAgentActivities(data.activities || []);
      } catch {}
    } catch (err) {
      if (err.name === "AbortError") return;
      setMessages((prev) => {
        const updated = [...prev];
        const last = updated[updated.length - 1];
        if (last && last.role === "assistant") {
          last.content = `抱歉，请求失败：${err.message}`;
          last.time = new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
        }
        return [...updated];
      });
      setStreamingMsgId(null);
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      message.error("请选择图片文件");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      message.error("图片不能超过 5MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setUploadedImage(reader.result);
    reader.readAsDataURL(file);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div style={{ display: "flex", height: "100vh", background: "#f8fafc" }}>
      <ConversationSidebar
        conversations={conversations}
        activeId={activeConvId}
        onSelect={handleSelectConv}
        onNew={handleNewConv}
        onDelete={handleDeleteConv}
        loading={convsLoading}
      />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        {/* Header */}
        <div
          style={{
            padding: "14px 24px", background: "#fff",
            borderBottom: "1px solid #e2e8f0",
            display: "flex", alignItems: "center", gap: 12,
            zIndex: 2,
          }}
        >
          <div
            style={{
              width: 36, height: 36, borderRadius: 8,
              background: "#eef2ff",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >
            <RobotOutlined style={{ fontSize: 18, color: "#4f46e5" }} />
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 600, color: "#1e293b" }}>AI 学习助手</div>
            <div style={{ fontSize: 12, color: "#94a3b8" }}>基于大模型的智能辅导</div>
          </div>
          {agentActivities.length > 0 && (
            <div style={{ display: "flex", gap: 8, marginLeft: "auto", flexWrap: "wrap" }}>
              {[...new Set(agentActivities.slice(-4).map(a => a.agent))].map((agent, i) => (
                <span
                  key={i}
                  style={{
                    padding: "2px 10px", borderRadius: 6, fontSize: 11,
                    background: "#eef2ff",
                    color: "#4f46e5", fontWeight: 500,
                  }}
                >
                  {agent}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Messages */}
        <div
          style={{
            flex: 1, overflowY: "auto", padding: "24px 20px",
            background: "#fafbfc",
          }}
        >
          {msgLoading ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "#94a3b8", fontSize: 14 }}>
              加载对话...
            </div>
          ) : messages.length === 0 ? (
            <div
              style={{
                display: "flex", flexDirection: "column", alignItems: "center",
                justifyContent: "center", height: "100%", maxWidth: 560,
                margin: "0 auto", textAlign: "center",
              }}
            >
              <div
                style={{
                  width: 64, height: 64, borderRadius: 16,
                  background: "#eef2ff",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  marginBottom: 20,
                }}
              >
                <RobotOutlined style={{ fontSize: 30, color: "#4f46e5" }} />
              </div>
              <div style={{ fontSize: 20, fontWeight: 600, color: "#1e293b", marginBottom: 8 }}>
                AI 学习助手
              </div>
              <div style={{ fontSize: 14, color: "#94a3b8", marginBottom: 32, lineHeight: 1.6 }}>
                随时向我提问，我会为你详细解答学习中的疑惑
              </div>
              <div style={{ width: "100%" }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", textTransform: "uppercase", letterSpacing: 1, marginBottom: 14 }}>
                  试试这些问题
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
                  {SUGGESTIONS.map((q) => {
                    const isHovered = hoveredSuggestion === q;
                    return (
                      <span
                        key={q}
                        onClick={() => handleSend(q)}
                        onMouseEnter={() => setHoveredSuggestion(q)}
                        onMouseLeave={() => setHoveredSuggestion(null)}
                        style={{
                          padding: "8px 16px", background: isHovered ? "#eef2ff" : "#fff",
                          borderRadius: 8, fontSize: 13,
                          color: isHovered ? "#4f46e5" : "#475569",
                          cursor: "pointer",
                          border: `1px solid ${isHovered ? "#c7d2fe" : "#e2e8f0"}`,
                          transition: "all 0.2s",
                        }}
                      >
                        {q}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div style={{ maxWidth: 860, margin: "0 auto", width: "100%" }}>
              {messages.map((msg, index) => {
                const isUser = msg.role === "user";
                const isStreaming = msg.key === streamingMsgId;
                const isEmptyContent = !msg.content || msg.content.trim() === "";
                return (
                  <div
                    key={msg.key || index}
                    className={isUser ? "chat-bubble-user" : "chat-bubble-ai"}
                    style={{
                      display: "flex",
                      justifyContent: isUser ? "flex-end" : "flex-start",
                      marginBottom: 20,
                    }}
                  >
                    <div
                      style={{
                        display: "flex", alignItems: "flex-end", gap: 10,
                        maxWidth: isUser ? "70%" : "92%",
                        flexDirection: isUser ? "row-reverse" : "row",
                        width: isUser ? "auto" : "100%",
                      }}
                    >
                      <div
                        style={{
                          width: 32, height: 32, borderRadius: 8,
                          background: isUser ? "#4f46e5" : "#eef2ff",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        {isUser ? (
                          <UserOutlined style={{ fontSize: 15, color: "#fff" }} />
                        ) : (
                          <RobotOutlined style={{ fontSize: 15, color: "#4f46e5" }} />
                        )}
                      </div>
                      <div
                        className={!isUser && !isEmptyContent ? "chat-bubble-content" : ""}
                        style={{
                          padding: isUser ? "10px 16px" : "14px 20px",
                          borderRadius: isUser ? "14px 14px 4px 14px" : "14px 14px 14px 4px",
                          background: isUser ? "#4f46e5" : "#fff",
                          color: isUser ? "#fff" : "#334155",
                          lineHeight: 1.8, fontSize: 14,
                          boxShadow: isUser
                            ? "0 2px 8px rgba(79,70,229,0.15)"
                            : "0 1px 2px rgba(0,0,0,0.04)",
                          overflowWrap: "break-word",
                          wordBreak: "break-word",
                          minWidth: isUser ? 0 : 0,
                        }}
                      >
                        {isUser ? (
                          <span style={{ whiteSpace: "pre-wrap" }}>{msg.content}</span>
                        ) : isEmptyContent ? (
                          <div style={{ display: "flex", gap: 4, padding: "6px 0" }}>
                            <span className="typing-dot" style={{ animationDelay: "0s" }} />
                            <span className="typing-dot" style={{ animationDelay: "0.2s" }} />
                            <span className="typing-dot" style={{ animationDelay: "0.4s" }} />
                          </div>
                        ) : (
                          <div className={isStreaming ? "chat-markdown streaming" : "chat-markdown"}>
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                              {msg.content}
                            </ReactMarkdown>
                          </div>
                        )}
                        {msg.time && (
                          <div
                            style={{
                              fontSize: 11,
                              color: isUser ? "rgba(255,255,255,0.6)" : "#94a3b8",
                              marginTop: 8, textAlign: "right",
                            }}
                          >
                            {msg.time}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input */}
        <div
          style={{
            padding: "14px 24px 18px", background: "#fff",
            borderTop: "1px solid #e2e8f0",
          }}
        >
          <div style={{ maxWidth: 860, margin: "0 auto" }}>
            {uploadedImage && (
              <div
                style={{
                  marginBottom: 8, display: "inline-flex",
                  position: "relative", borderRadius: 10, overflow: "hidden",
                }}
              >
                <img
                  src={uploadedImage}
                  alt="uploaded"
                  style={{ maxHeight: 100, maxWidth: 200, objectFit: "cover" }}
                />
                <Button
                  type="text"
                  size="small"
                  icon={<CloseOutlined />}
                  onClick={() => setUploadedImage(null)}
                  style={{
                    position: "absolute", top: 2, right: 2,
                    background: "rgba(0,0,0,0.5)", color: "#fff",
                    borderRadius: "50%", width: 22, height: 22,
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}
                />
              </div>
            )}
            <div
              style={{
                display: "flex", gap: 12, alignItems: "flex-end",
                background: "#f8fafc", borderRadius: 12,
                padding: "8px 8px 8px 18px", border: "1px solid #e2e8f0",
                transition: "border-color 0.2s",
              }}
            >
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={handleImageUpload}
              />
              <Button
                type="text"
                icon={<PictureOutlined />}
                onClick={() => fileRef.current?.click()}
                disabled={loading}
                style={{
                  color: uploadedImage ? "#4f46e5" : "#94a3b8",
                  flexShrink: 0, width: 36, height: 36,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  borderRadius: 8,
                }}
              />
              <Input.TextArea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={uploadedImage ? "描述图片中的问题（可选）..." : "输入你的问题，Enter 发送，Shift+Enter 换行..."}
                autoSize={{ minRows: 1, maxRows: 5 }}
                disabled={loading}
                variant="borderless"
                style={{
                  flex: 1, fontSize: 14, background: "transparent",
                  resize: "none", padding: "4px 0",
                }}
              />
              <Button
                type="primary"
                icon={<SendOutlined />}
                onClick={() => handleSend()}
                loading={loading}
                disabled={!input.trim() && !uploadedImage}
                style={{
                  borderRadius: 8, height: 38, width: 38,
                  flexShrink: 0,
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}
              />
            </div>
            <div style={{ textAlign: "center", fontSize: 11, color: "#94a3b8", marginTop: 8 }}>
              AI 学习助手可能产生不准确信息，请结合教材内容辩证学习
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
