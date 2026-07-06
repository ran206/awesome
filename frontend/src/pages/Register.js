import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Form, Input, Button, Card, message, Typography, Progress } from "antd";
import { UserOutlined, LockOutlined, MailOutlined, BulbOutlined } from "@ant-design/icons";
import { register } from "../api";

const { Text } = Typography;

function getPasswordStrength(pwd) {
  if (!pwd) return 0;
  let score = 0;
  if (pwd.length >= 8) score += 20;
  if (pwd.length >= 12) score += 10;
  if (/[A-Z]/.test(pwd)) score += 20;
  if (/[a-z]/.test(pwd)) score += 15;
  if (/[0-9]/.test(pwd)) score += 15;
  if (/[^A-Za-z0-9]/.test(pwd)) score += 20;
  return Math.min(100, score);
}

function getStrengthLabel(score) {
  if (score >= 80) return { text: "强", color: "#10b981" };
  if (score >= 50) return { text: "中", color: "#f59e0b" };
  if (score > 0) return { text: "弱", color: "#ef4444" };
  return { text: "", color: "#cbd5e1" };
}

export default function Register() {
  const [loading, setLoading] = useState(false);
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const pwdScore = getPasswordStrength(password);
  const pwdLabel = getStrengthLabel(pwdScore);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const { data } = await register({
        username: values.username,
        email: values.email,
        password: values.password,
      });
      localStorage.setItem("token", data.access_token);
      localStorage.removeItem("tour_shown");
      message.success("注册成功！欢迎加入高校学习智能体");
      navigate("/");
    } catch (err) {
      const detail = err.response?.data?.detail || "注册失败，请重试";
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
          width: "100%", maxWidth: 440,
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
          <div style={{ fontSize: 20, fontWeight: 700, color: "#1e293b" }}>创建学习账号</div>
          <div style={{ fontSize: 13, color: "#94a3b8", marginTop: 4 }}>开启你的个性化学习之旅</div>
        </div>

        <Form onFinish={onFinish} size="large">
          <Form.Item
            name="username"
            rules={[
              { required: true, message: "请输入用户名" },
              { min: 3, message: "用户名至少3个字符" },
              { max: 20, message: "用户名最多20个字符" },
              { pattern: /^[a-zA-Z0-9_一-龥]+$/, message: "只能包含字母、数字、下划线和中文" },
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
            name="email"
            rules={[
              { required: true, message: "请输入邮箱" },
              { type: "email", message: "邮箱格式不正确" },
            ]}
          >
            <Input prefix={<MailOutlined />} placeholder="邮箱地址" style={{ borderRadius: 8 }} />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[
              { required: true, message: "请输入密码" },
              { min: 8, message: "密码至少8位" },
              {
                validator: (_, value) => {
                  if (!value) return Promise.resolve();
                  if (!/[A-Z]/.test(value)) return Promise.reject(new Error("密码需包含大写字母"));
                  if (!/[a-z]/.test(value)) return Promise.reject(new Error("密码需包含小写字母"));
                  if (!/[0-9]/.test(value)) return Promise.reject(new Error("密码需包含数字"));
                  return Promise.resolve();
                },
              },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="密码（至少8位，含大小写字母和数字）"
              style={{ borderRadius: 8 }}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Form.Item>

          {password && (
            <div style={{ marginTop: -16, marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Progress
                  percent={pwdScore}
                  showInfo={false}
                  size="small"
                  strokeColor={pwdLabel.color}
                  trailColor="#e2e8f0"
                  style={{ flex: 1, margin: 0 }}
                />
                <span style={{ fontSize: 12, color: pwdLabel.color, fontWeight: 500 }}>
                  密码强度：{pwdLabel.text}
                </span>
              </div>
            </div>
          )}

          <Form.Item
            name="confirm"
            dependencies={["password"]}
            rules={[
              { required: true, message: "请确认密码" },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("password") === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error("两次输入的密码不一致"));
                },
              }),
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="确认密码"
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
              {loading ? "注册中..." : "注册"}
            </Button>
          </Form.Item>
          <div style={{ textAlign: "center", fontSize: 13 }}>
            <Text type="secondary">已有账号？</Text>{" "}
            <Link to="/login" style={{ fontWeight: 500 }}>去登录</Link>
          </div>
        </Form>
      </Card>
    </div>
  );
}
