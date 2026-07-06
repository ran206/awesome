import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ConfigProvider } from "antd";
import zhCN from "antd/locale/zh_CN";
import ProtectedRoute from "./components/ProtectedRoute";
import MainLayout from "./components/MainLayout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import Profile from "./pages/Profile";
import Chat from "./pages/Chat";
import LearningProfile from "./pages/LearningProfile";
import LearningPath from "./pages/LearningPath";
import KnowledgeResource from "./pages/KnowledgeResource";
import ErrorAnalysis from "./pages/ErrorAnalysis";
import LearningReport from "./pages/LearningReport";

const theme = {
  token: {
    colorPrimary: "#4f46e5",
    borderRadius: 8,
    colorBgContainer: "#ffffff",
    colorBorder: "#e2e8f0",
  },
};

function App() {
  return (
    <BrowserRouter>
      <ConfigProvider locale={zhCN} theme={theme}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <Home />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <Profile />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/chat"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <Chat />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/learning-profile"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <LearningProfile />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/learning-path"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <LearningPath />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/knowledge-resource"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <KnowledgeResource />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/error-analysis"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <ErrorAnalysis />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/learning-report"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <LearningReport />
                </MainLayout>
              </ProtectedRoute>
            }
          />
        </Routes>
      </ConfigProvider>
    </BrowserRouter>
  );
}

export default App;
