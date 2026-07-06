import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Form, Input, Button, Card, message, Typography } from "antd";
import { UserOutlined, LockOutlined, BulbOutlined } from "@ant-design/icons";
import { login } from "../api";

const { Text } = Typography;

export default function Login() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const { data } = await login(values);
      localStorage.setItem("token", data.access_token);
      message.success("登录成功，欢迎回来！");
      navigate("/");
    } catch (err) {
      const detail = err.response?.data?.detail || "登录失败，请重试";
      message.error(detail);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        background: "#f8fafc",
        padding: "16px",
      }}
    >
      <Card
        className="fade-in-up"
        style={{
          width: "100%", maxWidth: 400,
          borderRadius: 14,
          boxShadow: "0 4px 24px rgba(0,0,0,0.06)",
        }}
        styles={{ body: { padding: "32px 28px" } }}
      >
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div
            style={{
              width: 52, height: 52, borderRadius: 14,
              background: "#eef2ff",
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 16px",
            }}
          >
            <BulbOutlined style={{ fontSize: 26, color: "#4f46e5" }} />
          </div>
          <div style={{ fontSize: 20, fontWeight: 700, color: "#1e293b" }}>高校学习智能体</div>
          <div style={{ fontSize: 13, color: "#94a3b8", marginTop: 4 }}>登录你的学习账号</div>
        </div>

        <Form onFinish={onFinish} size="large">
          <Form.Item
            name="username"
            rules={[
              { required: true, message: "请输入用户名" },
              { min: 3, message: "用户名至少3个字符" },
            ]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="用户名"
              style={{ borderRadius: 8 }}
              autoFocus
            />
          </Form.Item>
          <Form.Item
            name="password"
            rules={[
              { required: true, message: "请输入密码" },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="密码"
              style={{ borderRadius: 8 }}
            />
          </Form.Item>
          <Form.Item style={{ marginBottom: 12 }}>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              style={{ borderRadius: 8, height: 44, fontSize: 15 }}
            >
              {loading ? "登录中..." : "登录"}
            </Button>
          </Form.Item>
          <div style={{ textAlign: "center", fontSize: 13 }}>
            <Text type="secondary">还没有账号？</Text>{" "}
            <Link to="/register" style={{ fontWeight: 500 }}>立即注册</Link>
          </div>
        </Form>
      </Card>
    </div>
  );
}
