import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card, Row, Col, Typography, Button, Table, Tag, Skeleton, Result, Empty, message, Tooltip,
} from "antd";
import {
  ClockCircleOutlined,
  BookOutlined,
  FileTextOutlined,
  TrophyOutlined,
  WarningOutlined,
  BulbOutlined,
  RobotOutlined,
  ThunderboltOutlined,
  ExperimentOutlined,
  FormOutlined,
} from "@ant-design/icons";
import Footer from "../components/Footer";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  PieChart, Pie, Cell,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as ReTooltip, Legend,
  ResponsiveContainer,
} from "recharts";
import { getLearningProfile, generateDemoData, startProfileCollection } from "../api";

const { Title, Text, Paragraph } = Typography;

const RADAR_COLOR = "#4f46e5";
const PIE_COLORS = ["#4f46e5", "#52c41a", "#fa8c16", "#eb2f96", "#4338ca", "#722ed1"];
const LINE_COLORS = { hours: "#4f46e5", tasks: "#52c41a" };

const WEAKNESS_LEVEL_COLORS = {
  "薄弱": "red",
  "一般": "orange",
  "良好": "green",
};

export default function LearningProfile() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [demoLoading, setDemoLoading] = useState(false);
  const [collecting, setCollecting] = useState(false);
  const navigate = useNavigate();

  const fetchData = () => {
    setLoading(true);
    setError(null);
    getLearningProfile()
      .then(({ data }) => setData(data))
      .catch((err) => setError(err.response?.data?.detail || "加载失败"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const handleProfileCollect = async () => {
    setCollecting(true);
    try {
      const { data } = await startProfileCollection();
      if (data.question) {
        navigate(`/chat?q=${encodeURIComponent(data.question)}`);
        message.info("请在 AI 学习助手中回答画像采集问题");
      }
    } catch {
      message.error("启动画像采集失败");
    } finally {
      setCollecting(false);
    }
  };

  const handleDemoData = async () => {
    setDemoLoading(true);
    try {
      const { data: result } = await generateDemoData();
      if (result.ok) {
        message.success("演示数据已生成！页面即将刷新");
        setTimeout(() => fetchData(), 500);
      } else {
        message.info(result.detail || "已有数据，无需生成演示数据");
      }
    } catch (err) {
      message.error(err.response?.data?.detail || "生成失败");
    } finally {
      setDemoLoading(false);
    }
  };

  // ── Loading ──
  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: "#f8fafc" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px" }}>
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            {[1, 2, 3, 4].map((i) => (
              <Col xs={24} sm={12} md={6} key={i}>
                <Card style={{ borderRadius: 14 }}><Skeleton active paragraph={{ rows: 1 }} /></Card>
              </Col>
            ))}
          </Row>
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            {[1, 2].map((i) => (
              <Col xs={24} lg={12} key={i}>
                <Card style={{ borderRadius: 14 }}><Skeleton active paragraph={{ rows: 6 }} /></Card>
              </Col>
            ))}
          </Row>
          <Card style={{ borderRadius: 14, marginBottom: 24 }}><Skeleton active paragraph={{ rows: 4 }} /></Card>
          <Card style={{ borderRadius: 14 }}><Skeleton active paragraph={{ rows: 5 }} /></Card>
        </div>
      </div>
    );
  }

  // ── Error ──
  if (error || !data) {
    return (
      <div style={{ minHeight: "100vh", background: "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Result
          status="error"
          title="加载失败"
          subTitle={error || "未能加载学习画像数据"}
          extra={
            <Button type="primary" onClick={fetchData} style={{ borderRadius: 10 }}>
              重试
            </Button>
          }
        />
      </div>
    );
  }

  // ── Empty state ──
  if (!data.has_data) {
    return (
      <div style={{ minHeight: "100vh", background: "#f8fafc" }}>
        <div style={{ maxWidth: 700, margin: "0 auto", padding: "80px 24px" }}>
          <Card
            className="fade-in-up"
            style={{
              borderRadius: 14, textAlign: "center",
              boxShadow: "0 2px 16px rgba(0,0,0,0.06)",
            }}
            styles={{ body: { padding: "60px 40px" } }}
          >
            <div
              style={{
                width: 80, height: 80, borderRadius: 24,
                background: "linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)",
                display: "flex", alignItems: "center", justifyContent: "center",
                margin: "0 auto 24px",
                boxShadow: "0 8px 24px rgba(79,70,229,0.12)",
              }}
            >
              <BulbOutlined style={{ fontSize: 38, color: "#fff" }} />
            </div>
            <Title level={3} style={{ marginBottom: 12 }}>暂无学习数据</Title>
            <Paragraph type="secondary" style={{ fontSize: 15, marginBottom: 32, lineHeight: 1.8 }}>
              你还没有任何学习记录，快去开始你的学习之旅吧！<br />
              使用以下功能可以积累你的专属学习画像：
            </Paragraph>

            <Row gutter={[16, 16]} style={{ marginBottom: 32 }}>
              {[
                { icon: <RobotOutlined />, title: "AI 学习助手", desc: "向 AI 提问，获取个性化辅导", path: "/chat" },
                { icon: <BookOutlined />, title: "知识资源", desc: "生成知识点、思维导图等学习资源", path: "/knowledge-resource" },
                { icon: <ThunderboltOutlined />, title: "错题分析", desc: "分析错题原因，找出知识薄弱点", path: "/error-analysis" },
              ].map((item, i) => (
                <Col xs={24} sm={8} key={i}>
                  <Card
                    hoverable
                    onClick={() => navigate(item.path)}
                    style={{ borderRadius: 12, height: "100%" }}
                    styles={{ body: { padding: "20px 16px" } }}
                  >
                    <div style={{ fontSize: 28, color: "#4f46e5", marginBottom: 10 }}>{item.icon}</div>
                    <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{item.title}</div>
                    <div style={{ fontSize: 12, color: "#94a3b8" }}>{item.desc}</div>
                  </Card>
                </Col>
              ))}
            </Row>

            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <Button
                type="primary"
                size="large"
                onClick={() => navigate("/chat")}
                style={{ borderRadius: 10, height: 44, boxShadow: "0 2px 8px rgba(79,70,229,0.2)" }}
              >
                去 AI 学习助手提问
              </Button>
              <Button
                size="large"
                icon={<FormOutlined />}
                onClick={handleProfileCollect}
                loading={collecting}
                style={{
                  borderRadius: 10, height: 44,
                  borderColor: "#52c41a", color: "#52c41a",
                  fontWeight: 500,
                }}
              >
                对话式画像采集
              </Button>
              <Tooltip title="比赛演示专用：一键生成完整的学习数据，展示系统全部功能">
                <Button
                  size="large"
                  icon={<ExperimentOutlined />}
                  onClick={handleDemoData}
                  loading={demoLoading}
                  className="demo-btn-glow"
                  style={{
                    borderRadius: 10, height: 44,
                    borderColor: "#4f46e5", color: "#4f46e5",
                    fontWeight: 500,
                  }}
                >
                  一键演示数据
                </Button>
              </Tooltip>
            </div>
          </Card>
        </div>
        <Footer text="学习画像数据基于你的真实学习行为生成" />
      </div>
    );
  }

  // ── Has data — render full dashboard ──
  const { stats, knowledge_mastery, error_distribution, learning_progress, weaknesses } = data;

  const statCards = [
    { icon: <ClockCircleOutlined />, label: "学习总时长", value: `${stats.total_hours}h`, color: "#4f46e5" },
    { icon: <BookOutlined />, label: "已完成课程", value: `${stats.completed_courses} 门`, color: "#52c41a" },
    { icon: <FileTextOutlined />, label: "练习题目", value: `${stats.exercises_done} 道`, color: "#fa8c16" },
    {
      icon: <TrophyOutlined />,
      label: "综合正确率",
      value: `${Math.round(stats.accuracy_rate * 100)}%`,
      color: "#eb2f96",
    },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px" }} className="page-container">

        {/* ── Stat cards ── */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          {statCards.map((s, i) => (
            <Col xs={24} sm={12} md={6} key={i}>
              <Card
                className="fade-in-up"
                style={{ borderRadius: 14, animationDelay: `${i * 0.08}s` }}
                styles={{ body: { padding: "20px 20px" } }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div
                    style={{
                      width: 48, height: 48, borderRadius: 12,
                      background: `${s.color}18`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 22, color: s.color,
                    }}
                  >
                    {s.icon}
                  </div>
                  <div>
                    <div style={{ fontSize: 13, color: "#94a3b8" }}>{s.label}</div>
                    <div style={{ fontSize: 24, fontWeight: 700, color: s.color }}>{s.value}</div>
                  </div>
                </div>
              </Card>
            </Col>
          ))}
        </Row>

        {/* ── Charts row ── */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} lg={12}>
            <Card
              className="fade-in-up"
              title={<span style={{ fontWeight: 600 }}>知识点掌握度</span>}
              style={{ borderRadius: 14, height: "100%", animationDelay: "0.2s" }}
              styles={{ body: { padding: "16px 8px" } }}
            >
              {knowledge_mastery.length === 0 ? (
                <div style={{ height: 340, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Empty description="暂无知识点数据，生成学习资源后将展示掌握度" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={340}>
                  <RadarChart data={knowledge_mastery}>
                    <PolarGrid stroke="#eee" />
                    <PolarAngleAxis dataKey="name" tick={{ fontSize: 12, fill: "#666" }} />
                    <PolarRadiusAxis
                      angle={30}
                      domain={[0, 1]}
                      tick={{ fontSize: 10, fill: "#94a3b8" }}
                      tickFormatter={(v) => `${(v * 100).toFixed(0)}%`}
                    />
                    <Radar
                      name="掌握度"
                      dataKey="value"
                      stroke={RADAR_COLOR}
                      fill={RADAR_COLOR}
                      fillOpacity={0.25}
                      strokeWidth={2}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              )}
            </Card>
          </Col>

          <Col xs={24} lg={12}>
            <Card
              className="fade-in-up"
              title={<span style={{ fontWeight: 600 }}>错题分布</span>}
              style={{ borderRadius: 14, height: "100%", animationDelay: "0.28s" }}
              styles={{ body: { padding: "16px 8px" } }}
            >
              {error_distribution.length === 0 ? (
                <div style={{ height: 340, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Empty description="暂无错题数据，完成错题分析后将展示分布" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={340}>
                  <PieChart>
                    <Pie
                      data={error_distribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={120}
                      paddingAngle={3}
                      label={({ name, value }) => `${name} ${value}`}
                      labelLine={{ stroke: "#ccc" }}
                      animationBegin={200}
                      animationDuration={1000}
                    >
                      {error_distribution.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <ReTooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </Card>
          </Col>
        </Row>

        {/* ── Weekly progress ── */}
        <Card
          className="fade-in-up"
          title={<span style={{ fontWeight: 600 }}>本周学习趋势</span>}
          style={{ borderRadius: 14, marginBottom: 24, animationDelay: "0.36s" }}
          styles={{ body: { padding: "16px 8px" } }}
        >
          {learning_progress.length === 0 || learning_progress.every((d) => d.tasks === 0) ? (
            <div style={{ height: 320, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Empty description="本周暂无学习活动，开始学习后将展示趋势图" image={Empty.PRESENTED_IMAGE_SIMPLE} />
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={learning_progress}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="day" tick={{ fill: "#666" }} />
                <YAxis
                  yAxisId="left"
                  tick={{ fill: "#666" }}
                  label={{ value: "学习时长(h)", angle: -90, position: "insideLeft", style: { fill: "#94a3b8" } }}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fill: "#666" }}
                  label={{ value: "任务数", angle: 90, position: "insideRight", style: { fill: "#94a3b8" } }}
                />
                <ReTooltip />
                <Legend />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="hours"
                  name="学习时长(h)"
                  stroke={LINE_COLORS.hours}
                  strokeWidth={3}
                  dot={{ r: 5, fill: LINE_COLORS.hours }}
                  activeDot={{ r: 7 }}
                  animationDuration={1500}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="tasks"
                  name="完成任务数"
                  stroke={LINE_COLORS.tasks}
                  strokeWidth={2}
                  strokeDasharray="6 4"
                  dot={{ r: 4, fill: LINE_COLORS.tasks }}
                  animationDuration={1500}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </Card>

        {/* ── Weakness table ── */}
        <Card
          className="fade-in-up"
          title={
            <span style={{ fontWeight: 600 }}>
              <WarningOutlined style={{ marginRight: 8, color: "#fa8c16" }} />
              薄弱点分析
            </span>
          }
          style={{ borderRadius: 14, marginBottom: 24, animationDelay: "0.44s" }}
        >
          {weaknesses.length === 0 ? (
            <div style={{ padding: "30px 0" }}>
              <Empty description="暂无薄弱点数据，完成错题分析后将自动识别薄弱知识点" image={Empty.PRESENTED_IMAGE_SIMPLE} />
            </div>
          ) : (
            <Table
              dataSource={weaknesses}
              rowKey="point"
              pagination={false}
              columns={[
                {
                  title: "知识点",
                  dataIndex: "point",
                  key: "point",
                  render: (text) => <Text strong>{text}</Text>,
                },
                {
                  title: "掌握程度",
                  dataIndex: "level",
                  key: "level",
                  render: (level) => (
                    <Tag color={WEAKNESS_LEVEL_COLORS[level] || "default"}>{level}</Tag>
                  ),
                },
                {
                  title: "提升建议",
                  dataIndex: "suggestion",
                  key: "suggestion",
                  render: (text) => <Text type="secondary">{text}</Text>,
                },
              ]}
            />
          )}
        </Card>

        {/* Demo data button (floating) */}
        <div style={{ textAlign: "center", paddingBottom: 24 }}>
          <Tooltip title="比赛演示：重新生成完整的演示学习数据">
            <Button
              icon={<ExperimentOutlined />}
              onClick={handleDemoData}
              loading={demoLoading}
              style={{ borderRadius: 10, height: 38 }}
            >
              重新生成演示数据
            </Button>
          </Tooltip>
        </div>
      </div>

      <Footer text="学习画像数据基于你的真实学习行为生成，由多智能体协同分析" />
    </div>
  );
}
