import { useState, useEffect } from "react";
import {
  Card, Row, Col, Typography, Button, Tag, Skeleton, Result, Statistic, Table, message, Empty,
} from "antd";
import {
  TrophyOutlined,
  RiseOutlined,
  RadarChartOutlined,
  WarningOutlined,
  BulbOutlined,
  DownloadOutlined,
  BookOutlined,
  FileTextOutlined,
  BugOutlined,
  ClockCircleOutlined,
} from "@ant-design/icons";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Footer from "../components/Footer";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip as ReTooltip,
} from "recharts";
import { getLearningReport, exportLearningReport } from "../api";

const { Title, Text, Paragraph } = Typography;

const PIE_COLORS = ["#4f46e5", "#52c41a", "#fa8c16", "#eb2f96", "#722ed1", "#4338ca"];
const RADAR_COLOR = "#4f46e5";

function getScoreLevel(score) {
  if (score >= 80) return { label: "优秀", color: "#52c41a" };
  if (score >= 60) return { label: "良好", color: "#4f46e5" };
  if (score >= 40) return { label: "提升中", color: "#fa8c16" };
  return { label: "起步", color: "#eb2f96" };
}

export default function LearningReport() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [exporting, setExporting] = useState(false);

  const fetchReport = () => {
    setLoading(true);
    setError(null);
    getLearningReport()
      .then(({ data }) => setData(data))
      .catch((err) => setError(err.response?.data?.detail || "加载失败"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchReport(); }, []);

  const handleExport = async () => {
    setExporting(true);
    try {
      const { data } = await exportLearningReport();
      const blob = new Blob([data], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "学习报告.md";
      a.click();
      URL.revokeObjectURL(url);
      message.success("学习报告已导出");
    } catch (err) {
      message.error("导出失败");
    } finally {
      setExporting(false);
    }
  };

  // Loading
  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: "#f8fafc" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px" }}>
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            {[1, 2, 3, 4].map((i) => (
              <Col xs={12} sm={6} key={i}>
                <Card style={{ borderRadius: 14 }}><Skeleton active paragraph={{ rows: 1 }} /></Card>
              </Col>
            ))}
          </Row>
          <Row gutter={[16, 16]}>
            {[1, 2].map((i) => (
              <Col xs={24} lg={12} key={i}>
                <Card style={{ borderRadius: 14 }}><Skeleton active paragraph={{ rows: 6 }} /></Card>
              </Col>
            ))}
          </Row>
        </div>
      </div>
    );
  }

  // Error
  if (error || !data) {
    return (
      <div style={{ minHeight: "100vh", background: "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Result
          status="error"
          title="加载失败"
          subTitle={error || "未能加载学习报告"}
          extra={<Button type="primary" onClick={fetchReport} style={{ borderRadius: 10 }}>重试</Button>}
        />
      </div>
    );
  }

  // No data
  if (!data.has_data) {
    return (
      <div style={{ minHeight: "100vh", background: "#f8fafc" }}>
        <div style={{ maxWidth: 700, margin: "0 auto", padding: "80px 24px" }}>
          <Card
            className="fade-in-up"
            style={{ borderRadius: 14, textAlign: "center", boxShadow: "0 2px 16px rgba(0,0,0,0.06)" }}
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
              <TrophyOutlined style={{ fontSize: 38, color: "#fff" }} />
            </div>
            <Title level={3} style={{ marginBottom: 12 }}>暂无学习数据</Title>
            <Paragraph type="secondary" style={{ fontSize: 15, marginBottom: 32, lineHeight: 1.8 }}>
              使用以下功能积累学习数据后，系统将自动生成全面的学习报告：
            </Paragraph>
            <Row gutter={[16, 16]} style={{ marginBottom: 32 }}>
              {[
                { icon: <BugOutlined />, label: "错题分析", desc: "分析错题，积累学习数据" },
                { icon: <BookOutlined />, label: "知识资源", desc: "生成学习资源，拓展知识面" },
                { icon: <FileTextOutlined />, label: "学习路径", desc: "完成学习模块，推进进度" },
              ].map((item, i) => (
                <Col xs={24} sm={8} key={i}>
                  <Card style={{ borderRadius: 12, height: "100%" }} styles={{ body: { padding: "20px 16px", textAlign: "center" } }}>
                    <div style={{ fontSize: 28, color: "#4f46e5", marginBottom: 10 }}>{item.icon}</div>
                    <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{item.label}</div>
                    <div style={{ fontSize: 12, color: "#94a3b8" }}>{item.desc}</div>
                  </Card>
                </Col>
              ))}
            </Row>
          </Card>
        </div>
        <Footer text="学习报告基于你的学习数据自动生成" />
      </div>
    );
  }

  const scoreLevel = getScoreLevel(data.overall_score);

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px" }} className="page-container">
        {/* Title */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
          <div>
            <Title level={3} style={{ margin: 0 }}>
              <TrophyOutlined style={{ marginRight: 8, color: "#4f46e5" }} />
              学习报告
            </Title>
            <Text type="secondary">
              生成时间：{new Date(data.generated_at).toLocaleString("zh-CN")}
            </Text>
          </div>
          <Button
            type="primary"
            icon={<DownloadOutlined />}
            onClick={handleExport}
            loading={exporting}
            style={{ borderRadius: 10 }}
          >
            导出报告
          </Button>
        </div>

        {/* Overall Score */}
        <Card
          className="fade-in-up"
          style={{
            borderRadius: 14, marginBottom: 24, textAlign: "center",
            background: "linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)",
            color: "#fff",
          }}
          styles={{ body: { padding: "32px 24px" } }}
        >
          <div style={{ fontSize: 14, opacity: 0.85, marginBottom: 8 }}>
            <RiseOutlined style={{ marginRight: 6 }} />
            综合评分
          </div>
          <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1 }}>{data.overall_score}</div>
          <Tag
            color="default"
            style={{
              marginTop: 12, fontSize: 16, padding: "4px 20px",
              background: "rgba(255,255,255,0.2)", border: "none", color: "#fff",
              fontWeight: 600,
            }}
          >
            {scoreLevel.label}
          </Tag>
        </Card>

        {/* Stats */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          {[
            { icon: <BugOutlined />, label: "错题分析", value: data.stats.total_errors, unit: "次", color: "#fa8c16" },
            { icon: <BookOutlined />, label: "生成资源", value: data.stats.total_resources, unit: "个", color: "#52c41a" },
            { icon: <FileTextOutlined />, label: "完成模块", value: data.stats.completed_modules, unit: "个", color: "#4f46e5" },
            { icon: <ClockCircleOutlined />, label: "学习时长", value: data.stats.total_hours, unit: "小时", color: "#eb2f96" },
          ].map((stat, i) => (
            <Col xs={12} sm={6} key={i}>
              <Card className="fade-in-up" style={{ borderRadius: 14, animationDelay: `${i * 0.08}s` }} styles={{ body: { padding: "20px" } }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{
                    width: 44, height: 44, borderRadius: 12,
                    background: `${stat.color}18`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 20, color: stat.color,
                  }}>
                    {stat.icon}
                  </div>
                  <div>
                    <div style={{ fontSize: 12, color: "#94a3b8" }}>{stat.label}</div>
                    <div style={{ fontSize: 22, fontWeight: 700, color: stat.color }}>
                      {stat.value} <span style={{ fontSize: 13, fontWeight: 400 }}>{stat.unit}</span>
                    </div>
                  </div>
                </div>
              </Card>
            </Col>
          ))}
        </Row>

        {/* Dimension scores + Error trend */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} lg={12}>
            <Card
              className="fade-in-up"
              title={<span style={{ fontWeight: 600 }}><RadarChartOutlined style={{ marginRight: 8 }} />能力维度评分</span>}
              style={{ borderRadius: 14, height: "100%", animationDelay: "0.2s" }}
              styles={{ body: { padding: "16px 8px" } }}
            >
              {data.dimension_scores.length === 0 ? (
                <Empty description="暂无数据" image={Empty.PRESENTED_IMAGE_SIMPLE} />
              ) : (
                <ResponsiveContainer width="100%" height={320}>
                  <RadarChart data={data.dimension_scores}>
                    <PolarGrid stroke="#eee" />
                    <PolarAngleAxis dataKey="name" tick={{ fontSize: 12, fill: "#666" }} />
                    <PolarRadiusAxis
                      angle={30}
                      domain={[0, 100]}
                      tick={{ fontSize: 10, fill: "#94a3b8" }}
                    />
                    <Radar
                      name="得分"
                      dataKey="score"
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
              title={<span style={{ fontWeight: 600 }}><WarningOutlined style={{ marginRight: 8 }} />错题类型分布</span>}
              style={{ borderRadius: 14, height: "100%", animationDelay: "0.28s" }}
              styles={{ body: { padding: "16px 8px" } }}
            >
              {data.error_trend.length === 0 ? (
                <div style={{ height: 320, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Empty description="暂无错题数据" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={320}>
                  <PieChart>
                    <Pie
                      data={data.error_trend}
                      dataKey="count"
                      nameKey="type"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={115}
                      paddingAngle={3}
                      label={({ type, count }) => `${type} ${count}`}
                      labelLine={{ stroke: "#ccc" }}
                    >
                      {data.error_trend.map((_, i) => (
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

        {/* Strengths & Improvements */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} md={12}>
            <Card
              className="fade-in-up"
              title={<span style={{ fontWeight: 600, color: "#52c41a" }}>优势领域</span>}
              style={{ borderRadius: 14, animationDelay: "0.36s" }}
            >
              {data.strengths.length === 0 ? (
                <Empty description="暂无数据，继续加油！" image={Empty.PRESENTED_IMAGE_SIMPLE} />
              ) : (
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {data.strengths.map((s, i) => (
                    <Tag key={i} color="green" style={{ fontSize: 13, padding: "4px 12px" }}>{s}</Tag>
                  ))}
                </div>
              )}
            </Card>
          </Col>
          <Col xs={24} md={12}>
            <Card
              className="fade-in-up"
              title={<span style={{ fontWeight: 600, color: "#fa8c16" }}>待提升领域</span>}
              style={{ borderRadius: 14, animationDelay: "0.44s" }}
            >
              {data.improvements.length === 0 ? (
                <Empty description="暂无数据" image={Empty.PRESENTED_IMAGE_SIMPLE} />
              ) : (
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {data.improvements.map((imp, i) => (
                    <Tag key={i} color="orange" style={{ fontSize: 13, padding: "4px 12px" }}>{imp}</Tag>
                  ))}
                </div>
              )}
            </Card>
          </Col>
        </Row>

        {/* Weaknesses table */}
        {data.weaknesses.length > 0 && (
          <Card
            className="fade-in-up"
            title={<span style={{ fontWeight: 600 }}><WarningOutlined style={{ marginRight: 8, color: "#fa8c16" }} />薄弱知识点</span>}
            style={{ borderRadius: 14, marginBottom: 24, animationDelay: "0.5s" }}
          >
            <Table
              dataSource={data.weaknesses}
              rowKey="point"
              pagination={false}
              columns={[
                {
                  title: "知识点",
                  dataIndex: "point",
                  render: (text) => <Text strong>{text}</Text>,
                },
                {
                  title: "掌握程度",
                  dataIndex: "level",
                  render: (level) => {
                    const colors = { "薄弱": "red", "一般": "orange", "良好": "green" };
                    return <Tag color={colors[level] || "default"}>{level}</Tag>;
                  },
                },
                {
                  title: "提升建议",
                  dataIndex: "suggestion",
                  render: (text) => <Text type="secondary">{text}</Text>,
                },
              ]}
            />
          </Card>
        )}

        {/* Suggestions */}
        <Card
          className="fade-in-up"
          title={<span style={{ fontWeight: 600 }}><BulbOutlined style={{ marginRight: 8, color: "#fa8c16" }} />个性化提升建议</span>}
          style={{ borderRadius: 14, marginBottom: 24, animationDelay: "0.58s" }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {data.suggestions.map((suggestion, i) => (
              <div
                key={i}
                style={{
                  padding: "12px 16px", background: "#f5f7fa", borderRadius: 10,
                  fontSize: 14, lineHeight: 1.7, color: "#333",
                }}
              >
                <span style={{ color: "#4f46e5", fontWeight: 600, marginRight: 8 }}>0{i + 1}</span>
                {suggestion}
              </div>
            ))}
          </div>
        </Card>

        {/* Recent activities */}
        <Card
          className="fade-in-up"
          title={<span style={{ fontWeight: 600 }}><ClockCircleOutlined style={{ marginRight: 8 }} />近期学习动态</span>}
          style={{ borderRadius: 14, marginBottom: 24, animationDelay: "0.66s" }}
        >
          <Row gutter={[16, 16]}>
            {data.recent_activities.map((activity, i) => (
              <Col xs={12} sm={8} key={i}>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 24, fontWeight: 700, color: "#4f46e5" }}>
                    {activity.value.split(" ")[0]}
                  </div>
                  <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 4 }}>
                    {activity.label}
                  </div>
                </div>
              </Col>
            ))}
          </Row>
        </Card>
      </div>

      <Footer text="学习报告由高校学习多智能体系统自动生成 · 数据来自你的学习行为" />
    </div>
  );
}
