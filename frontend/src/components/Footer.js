export default function Footer({ text }) {
  return (
    <div
      style={{
        textAlign: "center",
        padding: "20px 16px",
        background: "transparent",
        borderTop: "1px solid #e2e8f0",
      }}
    >
      <div style={{ fontSize: 13, color: "#64748b", fontWeight: 500, marginBottom: 4 }}>
        高校学习多智能体系统
      </div>
      <div style={{ fontSize: 11, color: "#94a3b8", lineHeight: 1.6 }}>
        {text || "基于大模型的个性化资源生成与学习多智能体平台"} &nbsp;·&nbsp; &copy; {new Date().getFullYear()} College AI Learning System
      </div>
    </div>
  );
}
