import { useState, useEffect } from "react";
import {
  Input, Button, Card, List, Tag, Skeleton, Result, Typography, Divider, Spin, message, Empty,
} from "antd";
import {
  BugOutlined, BulbOutlined, CheckCircleOutlined, HistoryOutlined,
  ThunderboltOutlined,
} from "@ant-design/icons";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { analyzeError, getErrorAnalyses } from "../api";
import Footer from "../components/Footer";

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

const ERROR_TYPE_COLORS = {
  "概念理解错误": "red",
  "计算错误": "orange",
  "逻辑推理错误": "purple",
  "知识点遗漏": "blue",
  "审题不清": "gold",
  "其他": "default",
};

export default function ErrorAnalysis() {
  const [question, setQuestion] = useState("");
  const [studentAnswer, setStudentAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  const loadHistory = async () => {
    try {
      const { data } = await getErrorAnalyses();
      setHistory(data);
    } catch {} finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleAnalyze = async () => {
    const q = question.trim();
    const a = studentAnswer.trim();
    if (!q || !a || loading) return;

    if (q.length < 5) { message.warning("题目描述太短，请输入至少5个字符"); return; }
    if (a.length < 2) { message.warning("请至少输入你的答题思路"); return; }

    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const { data } = await analyzeError({ question: q, student_answer: a });
      setResult(data);
      loadHistory();
      message.success("错题分析完成，学习画像已同步更新");
    } catch (err) {
      setError(err.response?.data?.detail || "分析失败，请重试");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc" }}>
      <div style={{ maxWidth: 960, margin: "0 auto", padding: "24px" }} className="page-container">
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <Title level={3} style={{ marginBottom: 8 }}>
            <BugOutlined style={{ marginRight: 8, color: "#4f46e5" }} />
            错题分析
          </Title>
          <Text type="secondary">输入题目和你的答案，AI 诊断错因并给出针对性建议</Text>
        </div>

        <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
          {/* Input area */}
          <div style={{ flex: "1 1 400px" }}>
            <Card
              className="fade-in-up"
              style={{ borderRadius: 14, marginBottom: 24 }}
              styles={{ body: { padding: "24px" } }}
            >
              <div style={{ marginBottom: 16 }}>
                <Text strong style={{ marginBottom: 8, display: "block" }}>题目内容</Text>
                <TextArea
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="输入你遇到的具体题目..."
                  autoSize={{ minRows: 3, maxRows: 8 }}
                  style={{ borderRadius: 10, fontSize: 14 }}
                />
              </div>
              <div style={{ marginBottom: 20 }}>
                <Text strong style={{ marginBottom: 8, display: "block" }}>你的答案</Text>
                <TextArea
                  value={studentAnswer}
                  onChange={(e) => setStudentAnswer(e.target.value)}
                  placeholder="输入你在做题时的答案或思路..."
                  autoSize={{ minRows: 3, maxRows: 8 }}
                  style={{ borderRadius: 10, fontSize: 14 }}
                />
              </div>
              <Button
                type="primary"
                block
                size="large"
                icon={<BugOutlined />}
                onClick={handleAnalyze}
                loading={loading}
                disabled={!question.trim() || !studentAnswer.trim()}
                style={{ borderRadius: 10, height: 44, boxShadow: "0 2px 8px rgba(79,70,229,0.2)" }}
              >
                {loading ? "AI 正在分析错题..." : "开始分析"}
              </Button>
            </Card>

            {/* History */}
            <Card
              className="fade-in-up"
              style={{ animationDelay: "0.1s" }}
              title={
                <span>
                  <HistoryOutlined style={{ marginRight: 8 }} />
                  分析历史
                </span>
              }
              style={{ borderRadius: 14 }}
              styles={{ body: { padding: 0 } }}
            >
              {historyLoading ? (
                <div style={{ padding: 24 }}><Skeleton active paragraph={{ rows: 3 }} /></div>
              ) : history.length === 0 ? (
                <div style={{ textAlign: "center", padding: 32, color: "#94a3b8" }}>
                  <BugOutlined style={{ fontSize: 32, marginBottom: 8, color: "#cbd5e1" }} />
                  <div>暂无分析记录</div>
                </div>
              ) : (
                <List
                  dataSource={history}
                  renderItem={(item) => (
                    <List.Item
                      style={{ padding: "12px 20px", cursor: "pointer", transition: "background 0.2s" }}
                      className="history-item"
                      onClick={() => {
                        try {
                          const data = JSON.parse(item.analysis);
                          setResult(data);
                          setQuestion(item.question);
                          setStudentAnswer(item.student_answer);
                        } catch {}
                      }}
                    >
                      <List.Item.Meta
                        title={<Text ellipsis style={{ maxWidth: 400 }}>{item.question}</Text>}
                        description={
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {new Date(item.created_at).toLocaleString("zh-CN")}
                          </Text>
                        }
                      />
                    </List.Item>
                  )}
                />
              )}
            </Card>
          </div>

          {/* Result area */}
          <div style={{ flex: "1 1 400px" }}>
            {loading && (
              <Card className="fade-in" style={{ borderRadius: 14 }}>
                <div style={{ textAlign: "center", padding: "24px 0" }}>
                  <Spin size="large" />
                  <div style={{ marginTop: 16, color: "#94a3b8", fontSize: 14 }}>
                    AI 正在分析你的错题，请稍候...
                  </div>
                </div>
                <Skeleton active paragraph={{ rows: 2 }} style={{ marginTop: 16 }} />
                <Skeleton active paragraph={{ rows: 4 }} style={{ marginTop: 16 }} />
              </Card>
            )}

            {error && (
              <Result
                status="error"
                title="分析失败"
                subTitle={error}
                extra={<Button type="primary" onClick={handleAnalyze} style={{ borderRadius: 10 }}>重试</Button>}
              />
            )}

            {!loading && !error && !result && (
              <Card style={{ borderRadius: 14, textAlign: "center", padding: "60px 0" }}>
                <BulbOutlined style={{ fontSize: 56, color: "#cbd5e1", marginBottom: 16 }} />
                <div style={{ fontSize: 16, color: "#94a3b8", marginBottom: 4 }}>输入题目和答案后开始分析</div>
                <div style={{ fontSize: 13, color: "#ccc" }}>AI 将自动诊断错因、关联知识点、给出提升建议</div>
              </Card>
            )}

            {result && !loading && (
              <div className="fade-in-up">
                {/* Error type */}
                <Card style={{ borderRadius: 14, marginBottom: 16 }}>
                  <div style={{ marginBottom: 12 }}>
                    <Tag color={ERROR_TYPE_COLORS[result.error_type] || "default"} style={{ fontSize: 14, padding: "4px 14px" }}>
                      {result.error_type}
                    </Tag>
                  </div>
                  <Title level={5} style={{ marginTop: 8 }}>错误分析</Title>
                  <Paragraph style={{ lineHeight: 1.8, whiteSpace: "pre-wrap" }}>
                    {result.error_detail}
                  </Paragraph>
                </Card>

                {/* Related knowledge points */}
                {result.related_knowledge_points?.length > 0 && (
                  <Card style={{ borderRadius: 14, marginBottom: 16 }}>
                    <Title level={5}>关联知识薄弱点</Title>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      {result.related_knowledge_points.map((kp, i) => (
                        <Tag key={i} color="blue" style={{ fontSize: 13, padding: "2px 12px" }}>
                          {kp}
                        </Tag>
                      ))}
                    </div>
                  </Card>
                )}

                {/* Correct answer */}
                <Card style={{ borderRadius: 14, marginBottom: 16 }}>
                  <Title level={5}>
                    <CheckCircleOutlined style={{ marginRight: 8, color: "#52c41a" }} />
                    正确答案
                  </Title>
                  <div className="chat-markdown">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{result.correct_answer}</ReactMarkdown>
                  </div>
                </Card>

                {/* Suggestions */}
                <Card style={{ borderRadius: 14, marginBottom: 24 }}>
                  <Title level={5}>
                    <BulbOutlined style={{ marginRight: 8, color: "#fa8c16" }} />
                    提升建议
                  </Title>
                  <div className="chat-markdown">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{result.suggestion}</ReactMarkdown>
                  </div>
                </Card>
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer text="错题分析结果由 AI 生成，分析完成后学习画像将自动更新" />
    </div>
  );
}
