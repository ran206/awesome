import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Card, Row, Col, Typography, Tag } from "antd";
import {
  RobotOutlined,
  UserOutlined,
  BookOutlined,
  CompassOutlined,
  BugOutlined,
  TrophyOutlined,
  IdcardOutlined,
} from "@ant-design/icons";
import Footer from "../components/Footer";
import { getRecommendResources } from "../api";

const { Title, Text, Paragraph } = Typography;

const features = [
  {
    icon: <RobotOutlined />,
    title: "AI 学习助手",
    desc: "基于大模型的智能辅导答疑，流式输出，深度解析",
  },
  {
    icon: <BookOutlined />,
    title: "资源生成",
    desc: "自动生成知识点、思维导图、练习题等多类学习资源",
  },
  {
    icon: <CompassOutlined />,
    title: "路径规划",
    desc: "根据画像定制学习路径，追踪进度，里程碑提醒",
  },
  {
    icon: <BugOutlined />,
    title: "错题诊断",
    desc: "智能分析错因，关联薄弱点，给出针对性提升建议",
  },
  {
    icon: <TrophyOutlined />,
    title: "学习报告",
    desc: "多维评估与数据可视化，全面掌握学习状况",
  },
  {
    icon: <IdcardOutlined />,
    title: "学习画像",
    desc: "六大维度动态分析，精准刻画你的知识掌握情况",
  },
];

const quickLinks = [
  { icon: <RobotOutlined />, title: "AI 学习助手", desc: "智能问答", path: "/chat" },
  { icon: <BookOutlined />, title: "知识资源", desc: "资源生成", path: "/knowledge-resource" },
  { icon: <BugOutlined />, title: "错题分析", desc: "错因诊断", path: "/error-analysis" },
  { icon: <TrophyOutlined />, title: "学习报告", desc: "多维评估", path: "/learning-report" },
  { icon: <CompassOutlined />, title: "学习路径", desc: "路径规划", path: "/learning-path" },
  { icon: <IdcardOutlined />, title: "学习画像", desc: "数据画像", path: "/learning-profile" },
  { icon: <UserOutlined />, title: "个人中心", desc: "账户设置", path: "/profile" },
];

export default function Home() {
  const navigate = useNavigate();
  const [recommends, setRecommends] = useState([]);

  useEffect(() => {
    getRecommendResources()
      .then(({ data }) => setRecommends(data.suggestions || []))
      .catch(() => {});
  }, []);

  return (
    <div style={{ background: "#f8fafc" }}>
      <div style={{ maxWidth: 960, margin: "0 auto", padding: "40px 24px" }} className="page-container">
        {/* Hero */}
        <div className="fade-in-up" style={{ textAlign: "center", marginBottom: 48 }}>
          <Title level={2} style={{ marginBottom: 8, fontWeight: 700, color: "#1e293b", fontSize: 28 }}>
            高校学习多智能体系统
          </Title>
          <Text style={{ fontSize: 15, color: "#94a3b8", lineHeight: 1.6 }}>
            基于大模型的个性化学习平台，让每个学生都有专属 AI 导师
          </Text>
        </div>

        {/* Quick links */}
        <div className="fade-in-up" style={{ animationDelay: "0.05s", marginBottom: 40 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#94a3b8", textTransform: "uppercase", letterSpacing: 1, marginBottom: 16 }}>
            快捷入口
          </div>
          <Row gutter={[12, 12]}>
            {quickLinks.map((link, i) => (
              <Col xs={12} sm={8} md={Math.floor(24 / 7)} key={i}>
                <Card
                  hoverable
                  onClick={() => navigate(link.path)}
                  style={{
                    borderRadius: 12, textAlign: "center",
                    cursor: "pointer", height: "100%",
                  }}
                  styles={{ body: { padding: "20px 12px" } }}
                >
                  <div style={{
                    fontSize: 22, color: "#4f46e5", marginBottom: 8,
                    opacity: 0.85,
                  }}>
                    {link.icon}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#334155", marginBottom: 2 }}>
                    {link.title}
                  </div>
                  <div style={{ fontSize: 11, color: "#94a3b8" }}>{link.desc}</div>
                </Card>
              </Col>
            ))}
          </Row>
        </div>

        {/* Recommended */}
        {recommends.length > 0 && (
          <div className="fade-in-up" style={{ animationDelay: "0.1s", marginBottom: 40 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#94a3b8", textTransform: "uppercase", letterSpacing: 1, marginBottom: 16 }}>
              为你推荐
            </div>
            <Row gutter={[12, 12]}>
              {recommends.map((rec, i) => (
                <Col xs={12} sm={8} md={4} key={i}>
                  <Card
                    hoverable
                    onClick={() => navigate(`/knowledge-resource?topic=${encodeURIComponent(rec.topic)}`)}
                    style={{ borderRadius: 12, height: "100%", borderTop: "2px solid #4f46e5" }}
                    styles={{ body: { padding: "20px 16px", textAlign: "center" } }}
                  >
                    <div style={{ fontSize: 18, marginBottom: 6 }}>
                      {rec.type === "weakness_fix" ? "🎯" : rec.type === "error_review" ? "🔄" : "📚"}
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6, color: "#334155" }}>{rec.topic}</div>
                    <Tag color={rec.type === "weakness_fix" ? "red" : rec.type === "error_review" ? "orange" : "blue"} style={{ fontSize: 11, borderRadius: 6 }}>
                      {rec.reason}
                    </Tag>
                  </Card>
                </Col>
              ))}
            </Row>
          </div>
        )}

        {/* Features */}
        <div className="fade-in-up" style={{ animationDelay: "0.15s" }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#94a3b8", textTransform: "uppercase", letterSpacing: 1, marginBottom: 16 }}>
            核心功能
          </div>
          <Row gutter={[12, 12]} style={{ marginBottom: 32 }}>
            {features.map((f, i) => (
              <Col xs={24} sm={12} md={8} key={i}>
                <Card
                  hoverable
                  style={{ borderRadius: 12, height: "100%" }}
                  styles={{ body: { padding: "24px" } }}
                >
                  <div style={{
                    width: 36, height: 36, borderRadius: 8,
                    background: "#eef2ff",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    marginBottom: 14, fontSize: 16, color: "#4f46e5",
                  }}>
                    {f.icon}
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "#1e293b", marginBottom: 4 }}>
                    {f.title}
                  </div>
                  <Paragraph type="secondary" style={{ fontSize: 13, marginBottom: 0, lineHeight: 1.6, color: "#94a3b8" }}>
                    {f.desc}
                  </Paragraph>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      </div>
      <Footer text="基于大模型的个性化学习平台 · 多智能体协同驱动" />
    </div>
  );
}
