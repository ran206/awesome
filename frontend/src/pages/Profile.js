import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card, Descriptions, Button, Form, Input, Modal, message, Upload, Avatar, Space, Typography,
} from "antd";
import {
  UserOutlined,
  MailOutlined,
  LockOutlined,
  CameraOutlined,
  EditOutlined,
  ClockCircleOutlined,
  LogoutOutlined,
} from "@ant-design/icons";
import { getMe, changePassword, updateProfile, uploadAvatar } from "../api";

const { Title, Text } = Typography;

const CACHE_KEY = "cached_user";

function cacheUser(user) {
  localStorage.setItem(CACHE_KEY, JSON.stringify(user));
}

function getCachedUser() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY));
  } catch {
    return null;
  }
}

export default function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [nicknameModalOpen, setNicknameModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [nicknameSubmitting, setNicknameSubmitting] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [passwordForm] = Form.useForm();
  const [nicknameForm] = Form.useForm();
  const fileRef = useRef(null);
  const navigate = useNavigate();

  const syncUser = (updated) => {
    setUser(updated);
    cacheUser(updated);
  };

  const fetchUser = async () => {
    try {
      const { data } = await getMe();
      syncUser(data);
    } catch {
      const cached = getCachedUser();
      if (cached) {
        setUser(cached);
      } else {
        message.error("获取用户信息失败，请重新登录");
        localStorage.removeItem("token");
        localStorage.removeItem(CACHE_KEY);
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem(CACHE_KEY);
    localStorage.removeItem("tour_shown");
    navigate("/login");
  };

  const handleChangePassword = async (values) => {
    setSubmitting(true);
    try {
      await changePassword(values);
      message.success("密码修改成功，请重新登录");
      passwordForm.resetFields();
      setPasswordModalOpen(false);
      setTimeout(() => {
        localStorage.removeItem("token");
        localStorage.removeItem(CACHE_KEY);
        navigate("/login");
      }, 1500);
    } catch (err) {
      message.error(err.response?.data?.detail || "密码修改失败");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateNickname = async (values) => {
    setNicknameSubmitting(true);
    try {
      const { data } = await updateProfile({
        nickname: values.nickname,
        avatar_url: user.avatar_url,
      });
      syncUser(data);
      message.success("昵称修改成功");
      nicknameForm.resetFields();
      setNicknameModalOpen(false);
    } catch (err) {
      message.error(err.response?.data?.detail || "昵称修改失败");
    } finally {
      setNicknameSubmitting(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/gif", "image/webp"].includes(file.type)) {
      message.error("仅支持 JPG/PNG/GIF/WebP 格式");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      message.error("头像文件不能超过 2MB");
      return;
    }

    setAvatarUploading(true);
    try {
      const { data } = await uploadAvatar(file);
      syncUser(data);
      message.success("头像上传成功");
    } catch (err) {
      message.error(err.response?.data?.detail || "头像上传失败");
    } finally {
      setAvatarUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const displayName = user?.nickname || user?.username || "用户";
  const avatarSrc = user?.avatar_url || undefined;
  const avatarLetter = displayName.charAt(0).toUpperCase();

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc" }}>
      <div style={{ maxWidth: 640, margin: "0 auto", padding: "24px" }} className="page-container">

        {/* Title */}
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <Title level={4} style={{ margin: 0 }}>
            <UserOutlined style={{ marginRight: 8, color: "#4f46e5" }} />
            个人中心
          </Title>
        </div>

        {/* Avatar card */}
        <Card className="fade-in-up" style={{ borderRadius: 14, marginBottom: 24, textAlign: "center" }}>
          <div
            style={{ position: "relative", display: "inline-block", cursor: "pointer" }}
            onClick={() => fileRef.current?.click()}
          >
            <Avatar
              size={96}
              src={avatarSrc}
              style={{
                background: "linear-gradient(135deg, #4f46e5, #4338ca)",
                fontSize: 36, fontWeight: 600,
              }}
            >
              {!avatarSrc && avatarLetter}
            </Avatar>
            <div
              style={{
                position: "absolute", bottom: 0, right: 0,
                width: 32, height: 32, borderRadius: "50%",
                background: "#4f46e5",
                display: "flex", alignItems: "center", justifyContent: "center",
                border: "3px solid #fff",
                transition: "transform 0.2s",
              }}
              className="camera-btn"
            >
              <CameraOutlined style={{ color: "#fff", fontSize: 14 }} />
            </div>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={handleAvatarChange}
          />
          <div style={{ marginTop: 14, fontSize: 20, fontWeight: 700 }}>
            {displayName}
          </div>
          <div style={{ color: "#94a3b8", fontSize: 13, marginTop: 2 }}>
            @{user?.username}
          </div>
          {avatarUploading && (
            <div style={{ marginTop: 8, fontSize: 12, color: "#4f46e5" }}>
              上传中...
            </div>
          )}
          <div style={{ marginTop: 8, fontSize: 11, color: "#94a3b8" }}>点击头像更换</div>
        </Card>

        {/* Info card */}
        <Card
          className="fade-in-up"
          loading={loading}
          style={{ borderRadius: 14, marginBottom: 24, animationDelay: "0.1s" }}
        >
          <Descriptions column={1} bordered size="middle">
            <Descriptions.Item
              label={<><UserOutlined style={{ marginRight: 6 }} />用户名</>}
            >
              {user?.username}
            </Descriptions.Item>
            <Descriptions.Item
              label={<><EditOutlined style={{ marginRight: 6 }} />昵称</>}
            >
              <Space>
                <span>{user?.nickname || "未设置"}</span>
                <Button
                  type="link"
                  size="small"
                  icon={<EditOutlined />}
                  onClick={() => {
                    nicknameForm.setFieldsValue({ nickname: user?.nickname || "" });
                    setNicknameModalOpen(true);
                  }}
                />
              </Space>
            </Descriptions.Item>
            <Descriptions.Item
              label={<><MailOutlined style={{ marginRight: 6 }} />邮箱</>}
            >
              {user?.email}
            </Descriptions.Item>
            <Descriptions.Item
              label={<><ClockCircleOutlined style={{ marginRight: 6 }} />注册时间</>}
            >
              {user?.created_at
                ? new Date(user.created_at).toLocaleString("zh-CN")
                : "-"}
            </Descriptions.Item>
          </Descriptions>
        </Card>

        {/* Actions */}
        <Card
          className="fade-in-up"
          style={{ borderRadius: 14, animationDelay: "0.2s" }}
          styles={{ body: { padding: "20px 24px" } }}
        >
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Button
              type="primary"
              icon={<LockOutlined />}
              onClick={() => setPasswordModalOpen(true)}
              style={{ borderRadius: 10 }}
            >
              修改密码
            </Button>
            <Button
              danger
              icon={<LogoutOutlined />}
              onClick={handleLogout}
              style={{ marginLeft: "auto", borderRadius: 10 }}
            >
              退出登录
            </Button>
          </div>
        </Card>
      </div>

      {/* Change password modal */}
      <Modal
        title="修改密码"
        open={passwordModalOpen}
        onCancel={() => {
          setPasswordModalOpen(false);
          passwordForm.resetFields();
        }}
        footer={null}
        destroyOnClose
      >
        <Form form={passwordForm} onFinish={handleChangePassword} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="old_password"
            label="原密码"
            rules={[{ required: true, message: "请输入原密码" }]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="请输入原密码" />
          </Form.Item>
          <Form.Item
            name="new_password"
            label="新密码"
            rules={[
              { required: true, message: "请输入新密码" },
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
            <Input.Password prefix={<LockOutlined />} placeholder="请输入新密码（至少8位，含大小写字母和数字）" />
          </Form.Item>
          <Form.Item
            name="confirm_password"
            label="确认新密码"
            dependencies={["new_password"]}
            rules={[
              { required: true, message: "请确认新密码" },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("new_password") === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error("两次输入的新密码不一致"));
                },
              }),
            ]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="请再次输入新密码" />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0 }}>
            <Button type="primary" htmlType="submit" loading={submitting} block style={{ borderRadius: 10 }}>
              确认修改
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      {/* Edit nickname modal */}
      <Modal
        title="修改昵称"
        open={nicknameModalOpen}
        onCancel={() => {
          setNicknameModalOpen(false);
          nicknameForm.resetFields();
        }}
        footer={null}
        destroyOnClose
      >
        <Form form={nicknameForm} onFinish={handleUpdateNickname} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="nickname"
            label="昵称"
            rules={[
              { required: true, message: "请输入昵称" },
              { max: 50, message: "昵称不能超过50个字符" },
            ]}
          >
            <Input prefix={<EditOutlined />} placeholder="请输入新的昵称" />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0 }}>
            <Button type="primary" htmlType="submit" loading={nicknameSubmitting} block style={{ borderRadius: 10 }}>
              保存昵称
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
