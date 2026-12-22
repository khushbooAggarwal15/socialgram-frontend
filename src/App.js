import { useMemo } from "react";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { createTheme } from "@mui/material/styles";
import { useSelector } from "react-redux";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Notice from "components/Notice";
import ExplorePage from "Pages/explorePage";
import HomePage from "Pages/homePage";
import Layout from "Pages/layout";
import LoginPage from "Pages/loginPage";
import MessagesPage from "Pages/messagesPage";
import PremiumPage from "Pages/premiumPage";
import ProfilePage from "Pages/profilePage";
import RequestsPage from "Pages/requestsPage";
import { themeSettings } from "./theme";

function App() {
  const mode = useSelector((state) => state.mode);
  const isAuth = useSelector((state) => Boolean(state.token && state.user));
  const theme = useMemo(() => createTheme(themeSettings(mode)), [mode]);

  return (
    <div className="app">
      <BrowserRouter>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <Routes>
            <Route
              path="/"
              element={isAuth ? <Navigate to="/home" replace /> : <LoginPage />}
            />
            <Route element={isAuth ? <Layout /> : <Navigate to="/" replace />}>
              <Route path="/home" element={<HomePage />} />
              <Route path="/explore" element={<ExplorePage />} />
              <Route path="/messages" element={<MessagesPage />} />
              <Route path="/messages/:userId" element={<MessagesPage />} />
              <Route path="/requests" element={<RequestsPage />} />
              <Route path="/premium" element={<PremiumPage />} />
              <Route path="/profile/:userId" element={<ProfilePage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <Notice />
        </ThemeProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;
