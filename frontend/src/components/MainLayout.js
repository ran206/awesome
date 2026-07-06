import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Layout, Menu, Avatar, Button, Spin, Tour, Tooltip } from "antd";
import {
  HomeOutlined,
  RobotOutlined,
  UserOutlined,
  IdcardOutlined,
  CompassOutlined,
  LogoutOutlined,
  BookOutlined,
  BugOutlined,
  MenuOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  QuestionCircleOutlined,
  TrophyOutlined,
} from "@ant-design/icons";
import { getMe } from "../api";

const { Sider, Content } = Layout;

const menuItems = [
  { key: "/", icon: <HomeOutlined />, label: "首页" },
  { key: "/chat", icon: <RobotOutlined />, label: "AI 学习助手" },
  { key: "/knowledge-resource", icon: <BookOutlined />, label: "知识资源" },
  { key: "/error-analysis", icon: <BugOutlined />, label: "错题分析" },
  { key: "/profile", icon: <UserOutlined />, label: "个人中心" },
  { key: "/learning-profile", icon: <IdcardOutlined />, label: "学习画像" },
  { key: "/learning-path", icon: <CompassOutlined />, label: "学习路径" },
  { key: "/learning-report", icon: <TrophyOutlined />, label: "学习报告" },
];

export default function MainLayout({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 992);
  const [tourOpen, setTourOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 992;
      setIsMobile(mobile);
      if (mobile) {
        setCollapsed(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    getMe()
      .then(({ data }) => {
        setUser(data);
        localStorage.setItem("cached_user", JSON.stringify(data));

        const created = new Date(data.created_at).getTime();
        const now = Date.now();
        const shown = localStorage.getItem("tour_shown");
        if (now - created < 10 * 60 * 1000 && !shown) {
          setTimeout(() => setTourOpen(true), 800);
        }
      })
      .catch(() => {
        try {
          const cached = JSON.parse(localStorage.getItem("cached_user"));
          if (cached) setUser(cached);
        } catch {}
      })
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("cached_user");
    localStorage.removeItem("tour_shown");
    navigate("/login");
  };

  const selectedKey = "/" + location.pathname.split("/")[1];

  const tourSteps = [
    {
      title: "欢迎使用高校学习智能体",
      description: "这是一个基于大模型的多智能体学习平台，让我带你快速了解核心功能。",
      target: null,
    },
    {
      title: "AI 学习助手",
      description: "在这里你可以向 AI 提问任何学习问题，获得个性化辅导和流式回复。",
      target: () => document.querySelector('.ant-menu-item[data-menu-id="/chat"]'),
    },
    {
      title: "知识资源",
      description: "输入学习主题，AI 自动生成知识点、思维导图、练习题等 5 类学习资源。",
      target: () => document.querySelector('.ant-menu-item[data-menu-id="/knowledge-resource"]'),
    },
    {
      title: "错题分析",
      description: "输入你做错的题目，AI 会诊断错因、给出正确解法和提升建议。",
      target: () => document.querySelector('.ant-menu-item[data-menu-id="/error-analysis"]'),
    },
    {
      title: "学习画像",
      description: "系统自动分析你的学习数据，生成知识掌握度、错题分布等可视化图表。",
      target: () => document.querySelector('.ant-menu-item[data-menu-id="/learning-profile"]'),
    },
    {
      title: "准备好了吗？",
      description: "现在就从 AI 学习助手开始，探索属于你的个性化学习之旅吧！",
      target: null,
    },
  ];

  const renderSider = () => (
    <Sider
      width={240}
      collapsible={!isMobile}
      collapsed={isMobile ? false : collapsed}
      onCollapse={setCollapsed}
      trigger={isMobile ? null : undefined}
      style={{
        overflow: "auto",
        height: "100vh",
        position: "fixed",
        left: 0, top: 0, bottom: 0,
        zIndex: 100,
        background: "#fafbfc",
        borderRight: "1px solid #e2e8f0",
      }}
      theme="light"
    >
      {/* Logo */}
      <div
        style={{
          height: 64,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 16px",
          borderBottom: "1px solid #e2e8f0",
        }}
      >
        <div
          style={{
            width: 34, height: 34, borderRadius: 8,
            background: "linear-gradient(135deg, #4f46e5, #6366f1)",
            display: "flex", alignItems: "center", justifyContent: "center",
            marginRight: collapsed && !isMobile ? 0 : 10,
            flexShrink: 0,
          }}
        >
          <span style={{ color: "#fff", fontSize: 13, fontWeight: 700 }}>学</span>
        </div>
        {!(collapsed && !isMobile) && (
          <span
            style={{
              color: "#1e293b", fontSize: 15, fontWeight: 600,
              whiteSpace: "nowrap",
            }}
          >
            高校学习智能体
          </span>
        )}
      </div>

      {/* User info */}
      <div
        style={{
          padding: "20px 16px",
          borderBottom: "1px solid #e2e8f0",
          textAlign: "center",
        }}
      >
        {loading ? (
          <Spin size="small" />
        ) : (
          <>
            <Avatar
              size={collapsed && !isMobile ? 40 : 52}
              src={user?.avatar_url || undefined}
              style={{
                background: "linear-gradient(135deg, #4f46e5, #6366f1)",
                fontSize: 20, fontWeight: 600,
              }}
            >
              {(user?.nickname || user?.username || "?").charAt(0).toUpperCase()}
            </Avatar>
            {!(collapsed && !isMobile) && (
              <>
                <div
                  style={{
                    color: "#1e293b", fontSize: 14, fontWeight: 600, marginTop: 10,
                    overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                  }}
                >
                  {user?.nickname || user?.username || "同学"}
                </div>
                <div
                  style={{
                    color: "#94a3b8", fontSize: 12, marginTop: 3,
                    overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                  }}
                >
                  {user?.email || ""}
                </div>
              </>
            )}
          </>
        )}
      </div>

      {/* Menu */}
      <Menu
        theme="light"
        mode="inline"
        selectedKeys={[selectedKey]}
        items={menuItems.map(item => ({
          ...item,
          'data-menu-id': item.key,
        }))}
        onClick={({ key }) => {
          navigate(key);
          if (isMobile) setMobileOpen(false);
        }}
        style={{
          borderRight: 0, marginTop: 8, background: "transparent",
          padding: "0 8px",
        }}
        className="light-menu"
      />

      {/* Help button */}
      <div style={{ padding: "0 16px", marginTop: 8 }}>
        <Button
          type="text"
          block
          icon={<QuestionCircleOutlined />}
          onClick={() => {
            localStorage.removeItem("tour_shown");
            setTourOpen(true);
          }}
          style={{
            color: "#94a3b8", justifyContent: "flex-start",
            display: "flex", alignItems: "center",
          }}
        >
          {collapsed && !isMobile ? "" : "功能引导"}
        </Button>
      </div>

      {/* Logout */}
      <div
        style={{
          position: "absolute", bottom: 0, left: 0, right: 0,
          padding: "16px", borderTop: "1px solid #e2e8f0",
        }}
      >
        <Button
          type="text"
          block
          icon={<LogoutOutlined />}
          onClick={handleLogout}
          style={{
            color: "#94a3b8", justifyContent: "flex-start",
            display: "flex", alignItems: "center",
          }}
        >
          {collapsed && !isMobile ? "" : "退出登录"}
        </Button>
      </div>
    </Sider>
  );

  return (
    <Layout style={{ minHeight: "100vh", background: "#f8fafc" }}>
      <Tour
        open={tourOpen}
        onClose={() => {
          setTourOpen(false);
          localStorage.setItem("tour_shown", "1");
        }}
        steps={tourSteps}
        mask={{ color: "rgba(0,0,0,0.4)" }}
      />

      {/* Mobile */}
      {isMobile ? (
        <>
          {mobileOpen && (
            <div
              onClick={() => setMobileOpen(false)}
              style={{
                position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
                background: "rgba(0,0,0,0.3)", zIndex: 99,
              }}
            />
          )}
          <div
            style={{
              position: "fixed",
              left: mobileOpen ? 0 : -240, top: 0, bottom: 0,
              zIndex: 100, transition: "left 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
            }}
          >
            {renderSider()}
          </div>
          <Layout style={{ marginLeft: 0, background: "#f8fafc" }}>
            <Content>
              <div
                style={{
                  padding: "12px 16px", background: "#fff",
                  borderBottom: "1px solid #e2e8f0",
                  display: "flex", alignItems: "center", gap: 12,
                  position: "sticky", top: 0, zIndex: 10,
                }}
              >
                <Button
                  type="text"
                  icon={<MenuOutlined style={{ fontSize: 18 }} />}
                  onClick={() => setMobileOpen(!mobileOpen)}
                />
                <span style={{ fontSize: 15, fontWeight: 600, color: "#4f46e5" }}>
                  高校学习智能体
                </span>
              </div>
              {children}
            </Content>
          </Layout>
        </>
      ) : (
        /* Desktop */
        <>
          {renderSider()}
          <Layout style={{
            marginLeft: collapsed ? 80 : 240,
            transition: "margin-left 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
            background: "#f8fafc",
          }}>
            <Content>{children}</Content>
          </Layout>
        </>
      )}
    </Layout>
  );
}
