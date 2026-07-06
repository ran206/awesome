import { useState } from "react";
import { Input, Button, Card, Tabs, Skeleton, Result, Typography, Spin, message, Select, Tooltip } from "antd";
import { SearchOutlined, BulbOutlined, BookOutlined, ThunderboltOutlined, DownloadOutlined } from "@ant-design/icons";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { generateKnowledgeResource, exportAllResources } from "../api";
import Footer from "../components/Footer";

const { Title, Text } = Typography;

const DIFFICULTY_OPTIONS = [
  { value: "easy", label: "入门" },
  { value: "medium", label: "基础" },
  { value: "hard", label: "进阶" },
];

export default function KnowledgeResource() {
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("medium");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [exporting, setExporting] = useState(false);

  const handleGenerate = async () => {
    const t = topic.trim();
    if (!t || loading) return;
    if (t.length < 2) { message.warning("学习主题至少需要2个字符"); return; }

    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const { data } = await generateKnowledgeResource({ topic: t, difficulty });
      setResult(data);
      message.success("学习资源已生成，学习画像同步更新");
    } catch (err) {
      setError(err.response?.data?.detail || "资源生成失败，请重试");
    } finally {
      setLoading(false);
    }
  };

  const handleExportAll = async () => {
    setExporting(true);
    try {
      const { data } = await exportAllResources();
      const blob = new Blob([data], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "学习资源合集.md";
      a.click();
      URL.revokeObjectURL(url);
      message.success("资源已导出");
    } catch {
      message.error("导出失败");
    } finally {
      setExporting(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleGenerate();
  };

  const resourceTypes = {
    knowledge_points: { label: "知识点", color: "#4f46e5", icon: "📖" },
    mindmap: { label: "思维导图", color: "#52c41a", icon: "🧠" },
    exercises: { label: "练习题", color: "#fa8c16", icon: "✏️" },
    video_lecture: { label: "多模态讲解", color: "#eb2f96", icon: "🎬" },
    case_study: { label: "案例实验", color: "#722ed1", icon: "🔬" },
    code_practice: { label: "代码实操", color: "#13c2c2", icon: "💻" },
  };

  // Markmap rendering for mindmap content
  const renderMindmap = (content) => {
    // Extract tree structure from markdown code block
    const codeMatch = content.match(/```[\s\S]*?```/);
    if (codeMatch) {
      const treeText = codeMatch[0].replace(/```/g, "").trim();
      return (
        <div style={{ fontFamily: "monospace", whiteSpace: "pre", fontSize: 13, lineHeight: 1.8, background: "#f5f7fa", padding: 20, borderRadius: 10 }}>
          {treeText.split("\n").map((line, i) => (
            <div key={i} style={{ color: line.includes("├") || line.includes("└") ? "#52c41a" : "#333" }}>
              {line}
            </div>
          ))}
        </div>
      );
    }
    return <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>;
  };

  const tabItems = result
    ? result.resources.map((r) => ({
        key: r.type,
        label: (
          <span style={{ color: resourceTypes[r.type]?.color, fontWeight: 500 }}>
            {resourceTypes[r.type]?.label || r.title}
          </span>
        ),
        children: (
          <Card
            style={{ borderRadius: 14 }}
            styles={{ body: { padding: "24px 28px", maxHeight: "60vh", overflowY: "auto" } }}
          >
            <div className="chat-markdown">
              {r.type === "mindmap"
                ? renderMindmap(r.content)
                : <ReactMarkdown remarkPlugins={[remarkGfm]}>{r.content}</ReactMarkdown>
              }
            </div>
          </Card>
        ),
      }))
    : [];

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc" }}>
      <div style={{ maxWidth: 960, margin: "0 auto", padding: "24px" }} className="page-container">
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <Title level={3} style={{ marginBottom: 8 }}>
            <BulbOutlined style={{ marginRight: 8, color: "#4f46e5" }} />
            知识点资源生成
          </Title>
          <Text type="secondary">输入学习主题，AI 自动生成 5 类学习资源</Text>
        </div>

        {/* Input */}
        <div
          className="fade-in-up"
          style={{
            display: "flex", gap: 12, marginBottom: 28,
            background: "#fff", borderRadius: 14,
            padding: "8px 8px 8px 20px",
            border: "1px solid #e2e8f0",
            boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
            transition: "box-shadow 0.3s", flexWrap: "wrap",
          }}
        >
          <Input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="输入学习主题，例如：快速排序、面向对象编程、数据结构"
            variant="borderless"
            size="large"
            style={{ flex: 1, fontSize: 15, minWidth: 200 }}
            disabled={loading}
          />
          <Select
            value={difficulty}
            onChange={setDifficulty}
            options={DIFFICULTY_OPTIONS}
            style={{ width: 100 }}
            size="large"
            disabled={loading}
          />
          <Button
            type="primary"
            icon={<SearchOutlined />}
            onClick={handleGenerate}
            loading={loading}
            disabled={!topic.trim()}
            size="large"
            style={{ borderRadius: 10, height: 44, boxShadow: "0 2px 8px rgba(79,70,229,0.2)" }}
          >
            {loading ? "生成中..." : "生成资源"}
          </Button>
        </div>

        {/* Loading */}
        {loading && (
          <Card className="fade-in" style={{ borderRadius: 14, marginBottom: 24 }}>
            <div style={{ textAlign: "center", padding: "32px 0" }}>
              <Spin size="large" />
              <div style={{ marginTop: 16, color: "#4f46e5", fontSize: 15, fontWeight: 500 }}>
                AI 正在为你生成学习资源...
              </div>
              <div style={{ marginTop: 8, color: "#94a3b8", fontSize: 13 }}>
                正在分析「{topic}」相关知识体系，请稍候
              </div>
            </div>
            <Skeleton active paragraph={{ rows: 2 }} style={{ marginTop: 8 }} />
            <Skeleton active paragraph={{ rows: 4 }} style={{ marginTop: 16 }} />
            <Skeleton active paragraph={{ rows: 3 }} style={{ marginTop: 16 }} />
          </Card>
        )}

        {/* Error */}
        {error && (
          <Result
            status="error"
            title="生成失败"
            subTitle={error}
            extra={
              <Button type="primary" onClick={handleGenerate} style={{ borderRadius: 10 }}>
                重试
              </Button>
            }
          />
        )}

        {/* Empty */}
        {!loading && !error && !result && (
          <Card className="fade-in" style={{ borderRadius: 14, textAlign: "center", padding: "60px 0" }}>
            <BookOutlined style={{ fontSize: 56, color: "#cbd5e1", marginBottom: 16 }} />
            <div style={{ fontSize: 16, color: "#94a3b8", marginBottom: 8 }}>输入学习主题开始生成</div>
            <div style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.8 }}>
              AI 将为你生成以下 5 类学习资源：<br />
              <span style={{ color: "#4f46e5" }}>知识点</span> · <span style={{ color: "#52c41a" }}>思维导图</span> · <span style={{ color: "#fa8c16" }}>练习题</span> · <span style={{ color: "#eb2f96" }}>多模态讲解</span> · <span style={{ color: "#722ed1" }}>案例实验</span>
            </div>
          </Card>
        )}

        {/* Result */}
        {result && !loading && !error && (
          <Card
            className="fade-in-up"
            style={{ borderRadius: 14 }}
            title={
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                <span style={{ fontSize: 16 }}>「{result.topic}」学习资源</span>
                <Tooltip title="导出全部资源为 Markdown">
                  <Button
                    icon={<DownloadOutlined />}
                    onClick={handleExportAll}
                    loading={exporting}
                    style={{ borderRadius: 10 }}
                  >
                    导出全部
                  </Button>
                </Tooltip>
              </div>
            }
            styles={{ body: { padding: "4px 0 0" } }}
          >
            <Tabs
              items={tabItems}
              tabBarStyle={{ padding: "0 20px", borderBottom: "1px solid #f0f0f0" }}
            />
          </Card>
        )}
      </div>
      <Footer text="知识点资源由 AI 生成，生成后学习画像将自动同步更新" />
    </div>
  );
}
