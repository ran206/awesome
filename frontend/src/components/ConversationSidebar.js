import { useState } from "react";
import { Button, Tooltip, Popconfirm, Typography } from "antd";
import {
  PlusOutlined,
  MessageOutlined,
  DeleteOutlined,
} from "@ant-design/icons";

const { Text } = Typography;

function formatTime(dateStr) {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now - date;
  const diffMin = Math.floor(diffMs / 60000);
  const diffHour = Math.floor(diffMs / 3600000);
  const diffDay = Math.floor(diffMs / 86400000);

  if (diffMin < 1) return "刚刚";
  if (diffMin < 60) return `${diffMin}分钟前`;
  if (diffHour < 24) return `${diffHour}小时前`;
  if (diffDay < 7) return `${diffDay}天前`;
  return date.toLocaleDateString("zh-CN");
}

export default function ConversationSidebar({
  conversations,
  activeId,
  onSelect,
  onNew,
  onDelete,
  loading,
}) {
  const [hoverId, setHoverId] = useState(null);

  return (
    <div
      style={{
        width: 260,
        minWidth: 260,
        height: "100vh",
        background: "#fafbfc",
        borderRight: "1px solid #e2e8f0",
        display: "flex",
        flexDirection: "column",
        zIndex: 1,
      }}
    >
      {/* Header */}
      <div style={{ padding: "16px", borderBottom: "1px solid #e2e8f0" }}>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          block
          onClick={onNew}
          style={{ borderRadius: 8, height: 38, fontSize: 14, fontWeight: 500 }}
        >
          新对话
        </Button>
      </div>

      {/* Conversation list */}
      <div style={{ flex: 1, overflowY: "auto", padding: "8px 0" }}>
        {loading ? (
          <div style={{ textAlign: "center", padding: 40, color: "#94a3b8" }}>
            加载中...
          </div>
        ) : conversations.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px 20px", color: "#94a3b8" }}>
            <MessageOutlined style={{ fontSize: 32, marginBottom: 12, color: "#cbd5e1" }} />
            <div style={{ fontSize: 13 }}>暂无对话记录</div>
            <div style={{ fontSize: 12, marginTop: 4 }}>
              点击上方按钮开始新对话
            </div>
          </div>
        ) : (
          conversations.map((conv) => {
            const isActive = conv.id === activeId;
            const isHover = hoverId === conv.id;
            return (
              <div
                key={conv.id}
                onClick={() => onSelect(conv.id)}
                onMouseEnter={() => setHoverId(conv.id)}
                onMouseLeave={() => setHoverId(null)}
                style={{
                  padding: "12px 16px",
                  margin: "2px 8px",
                  borderRadius: 8,
                  cursor: "pointer",
                  background: isActive ? "#eef2ff" : isHover ? "#f1f5f9" : "transparent",
                  borderLeft: isActive ? "2px solid #4f46e5" : "2px solid transparent",
                  transition: "all 0.2s",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: 8,
                  }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Text
                      strong
                      style={{
                        fontSize: 13,
                        color: isActive ? "#4f46e5" : "#334155",
                        display: "block",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {conv.title}
                    </Text>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        marginTop: 4,
                        fontSize: 11,
                        color: "#94a3b8",
                      }}
                    >
                      <span>{formatTime(conv.updated_at)}</span>
                      <span>·</span>
                      <span>{conv.message_count} 条消息</span>
                    </div>
                  </div>

                  {isHover && (
                    <Popconfirm
                      title="确定删除此对话？"
                      onConfirm={(e) => {
                        e.stopPropagation();
                        onDelete(conv.id);
                      }}
                      onCancel={(e) => e.stopPropagation()}
                      okText="删除"
                      cancelText="取消"
                    >
                      <Button
                        type="text"
                        size="small"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={(e) => e.stopPropagation()}
                        style={{ flexShrink: 0, marginTop: 2 }}
                      />
                    </Popconfirm>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer */}
      <div
        style={{
          padding: "12px 16px",
          borderTop: "1px solid #e2e8f0",
          textAlign: "center",
          fontSize: 11,
          color: "#94a3b8",
        }}
      >
        对话记录仅保存在本地浏览器
      </div>
    </div>
  );
}
