import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card, Row, Col, Typography, Spin, Button, Steps, Progress, Tag, Tooltip, Skeleton, Result, message, Empty,
} from "antd";
import Footer from "../components/Footer";
import {
  CompassOutlined,
  CheckCircleFilled,
  ClockCircleFilled,
  LockFilled,
  PlayCircleFilled,
  BookOutlined,
  BranchesOutlined,
  ExperimentOutlined,
  VideoCameraOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import { getLearningPath, completePathModule } from "../api";

const { Title, Text, Paragraph } = Typography;

const TYPE_CONFIG = {
  knowledge: { icon: <BookOutlined />, color: "#4f46e5", bg: "#4f46e514" },
  mindmap: { icon: <BranchesOutlined />, color: "#52c41a", bg: "#52c41a14" },
  exercise: { icon: <FileTextOutlined />, color: "#fa8c16", bg: "#fa8c1614" },
  video: { icon: <VideoCameraOutlined />, color: "#eb2f96", bg: "#eb2f9614" },
  case: { icon: <ExperimentOutlined />, color: "#1890ff", bg: "#1890ff14" },
};

const STATUS_CONFIG = {
  completed: { label: "已完成", color: "#52c41a", icon: <CheckCircleFilled /> },
  in_progress: { label: "进行中", color: "#4f46e5", icon: <PlayCircleFilled /> },
  locked: { label: "待解锁", color: "#ccc", icon: <LockFilled /> },
};

export default function LearningPath() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activePhase, setActivePhase] = useState(0);
  const [completingId, setCompletingId] = useState(null);
  const navigate = useNavigate();

  const fetchData = () => {
    setLoading(true);
    setError(null);
    getLearningPath()
      .then(({ data }) => setData(data))
      .catch((err) => setError(err.response?.data?.detail || "加载失败"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const handleModuleClick = async (mod) => {
    if (mod.status === "locked") return;
    if (mod.status === "in_progress") {
      setCompletingId(mod.id);
      try {
        await completePathModule(mod.id);
        message.success(`模块「${mod.title}」已标记为完成`);
        fetchData();
      } catch {
        message.error("操作失败，请重试");
      } finally {
        setCompletingId(null);
      }
    } else {
      navigate(`/chat?q=${encodeURIComponent(`请详细讲解：${mod.title}`)}`);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: "#f8fafc" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px" }}>
          <Card style={{ borderRadius: 14, marginBottom: 24 }}><Skeleton active paragraph={{ rows: 3 }} /></Card>
          <Card style={{ borderRadius: 14, marginBottom: 24 }}><Skeleton active paragraph={{ rows: 2 }} /></Card>
          <Row gutter={[16, 16]}>
            {[1, 2, 3, 4].map((i) => (
              <Col xs={24} sm={12} md={6} key={i}>
                <Card style={{ borderRadius: 14 }}><Skeleton active paragraph={{ rows: 3 }} /></Card>
              </Col>
            ))}
          </Row>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div style={{ minHeight: "100vh", background: "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Result
          status="error"
          title="加载失败"
          subTitle={error || "未能加载学习路径数据"}
          extra={<Button type="primary" onClick={fetchData} style={{ borderRadius: 10 }}>重试</Button>}
        />
      </div>
    );
  }

  const { title, description, total_modules, completed_modules, phases } = data;
  const progressPercent = total_modules > 0 ? Math.round((completed_modules / total_modules) * 100) : 0;
  const currentPhase = phases[activePhase];

  const phaseStepItems = phases.map((p, i) => ({
    title: p.title,
    description: p.description,
    status:
      i < activePhase ? "finish"
      : i === activePhase ? "process"
      : "wait",
  }));

  const tagColor = (hex) => {
    const map = { "1677ff": "blue", "52c41a": "green", "fa8c16": "orange", "eb2f96": "magenta", "1890ff": "blue" };
    return map[hex] || "default";
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px" }} className="page-container">
        {/* Overview card */}
        <Card className="fade-in-up" style={{ borderRadius: 14, marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 24, flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 200 }}>
              <Title level={3} style={{ marginBottom: 4 }}><CompassOutlined style={{ marginRight: 8, color: "#4f46e5" }} />{title}</Title>
              <Paragraph type="secondary" style={{ marginBottom: 16 }}>{description}</Paragraph>
              <div style={{ display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap" }}>
                <Progress
                  type="circle"
                  percent={progressPercent}
                  size={72}
                  strokeColor={{ "0%": "#4f46e5", "100%": "#4338ca" }}
                />
                <div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: "#4f46e5" }}>
                    {completed_modules} / {total_modules}
                  </div>
                  <div style={{ fontSize: 12, color: "#94a3b8" }}>已完成模块</div>
                  <div style={{ fontSize: 13, color: "#52c41a", marginTop: 4 }}>
                    <ClockCircleFilled style={{ marginRight: 4 }} />
                    预计剩余 {Math.round(Math.max(0, (total_modules - completed_modules)) * 2.5)} 小时
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Phase Steps */}
        <Card className="fade-in-up" style={{ borderRadius: 14, marginBottom: 24, animationDelay: "0.1s" }}>
          <Steps
            current={activePhase}
            onChange={(i) => setActivePhase(i)}
            items={phaseStepItems}
            style={{ cursor: "pointer" }}
          />
        </Card>

        {/* Current phase modules */}
        {currentPhase ? (
          <div className="fade-in-up" style={{ animationDelay: "0.15s" }}>
            <div style={{ marginBottom: 16 }}>
              <Title level={4} style={{ marginBottom: 4 }}>
                当前阶段：{currentPhase.title}
              </Title>
              <Text type="secondary">{currentPhase.description}</Text>
            </div>

            <Row gutter={[16, 16]}>
              {currentPhase.modules.map((mod, idx) => {
                const typeCfg = TYPE_CONFIG[mod.type] || TYPE_CONFIG.knowledge;
                const statusCfg = STATUS_CONFIG[mod.status] || STATUS_CONFIG.locked;
                const isCompleting = completingId === mod.id;

                return (
                  <Col xs={24} sm={12} md={6} key={mod.id}>
                    <Card
                      hoverable={mod.status !== "locked"}
                      onClick={() => handleModuleClick(mod)}
                      className="fade-in-up"
                      style={{
                        borderRadius: 14, height: "100%",
                        opacity: mod.status === "locked" ? 0.55 : 1,
                        cursor: mod.status === "locked" ? "default" : "pointer",
                        borderTop: `3px solid ${mod.status === "locked" ? "#e8e8e8" : typeCfg.color}`,
                        animationDelay: `${0.05 * idx}s`,
                      }}
                      styles={{ body: { padding: "20px 16px", display: "flex", flexDirection: "column", height: "100%" } }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                        <Tag color={tagColor(typeCfg.color.replace("#", ""))}>
                          {typeCfg.icon}
                          <span style={{ marginLeft: 4 }}>{mod.type_label}</span>
                        </Tag>
                        <Tooltip title={
                          mod.status === "in_progress"
                            ? "点击标记为完成"
                            : statusCfg.label
                        }>
                          <span style={{ color: statusCfg.color, fontSize: 20 }}>
                            {isCompleting ? <Spin size="small" /> : statusCfg.icon}
                          </span>
                        </Tooltip>
                      </div>

                      <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 6, lineHeight: 1.4, flex: 1 }}>
                        {mod.title}
                      </div>
                      <Paragraph
                        type="secondary"
                        style={{ fontSize: 12, marginBottom: 10, lineHeight: 1.5 }}
                        ellipsis={{ rows: 2 }}
                      >
                        {mod.description}
                      </Paragraph>
                      <div style={{ fontSize: 12, color: "#94a3b8", display: "flex", alignItems: "center", gap: 4 }}>
                        <ClockCircleFilled />
                        {mod.duration}
                      </div>
                    </Card>
                  </Col>
                );
              })}
            </Row>
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: 60 }}>
            <Empty description="暂未生成学习路径，请先使用错题分析和知识资源功能积累数据" />
          </div>
        )}

        {/* Phase navigation */}
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 24 }}>
          <Button
            disabled={activePhase === 0}
            onClick={() => setActivePhase((p) => p - 1)}
            style={{ borderRadius: 10 }}
          >
            上一阶段
          </Button>
          <Button
            type="primary"
            disabled={activePhase === phases.length - 1}
            onClick={() => setActivePhase((p) => p + 1)}
            style={{ borderRadius: 10 }}
          >
            下一阶段
          </Button>
        </div>
      </div>

      <Footer text="个性化学习路径由 AI 基于你的学习画像自动规划" />
    </div>
  );
}
