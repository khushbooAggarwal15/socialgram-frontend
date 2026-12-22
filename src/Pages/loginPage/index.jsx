import { useState } from "react";
import { Box, Button, Typography } from "@mui/material";
import Logo from "components/Logo";
import ForgotPasswordForm from "./ForgotPasswordForm";
import LoginForm from "./LoginForm";
import SignupForm from "./SignupForm";

const Card = (props) => (
  <Box
    width="100%"
    maxWidth={440}
    border={{ sm: 1 }}
    borderColor={{ sm: "divider" }}
    borderRadius={2}
    px={{ xs: 3, sm: 5 }}
    {...props}
  />
);

const LoginPage = () => {
  const [view, setView] = useState("login"); // "signup" or "forgot"
  // What the login form shows after one of the other forms is finished.
  const [login, setLogin] = useState({ initialEmail: "", message: "" });
  const isLogin = view === "login";

  const finish = (message) => (email) => {
    setLogin({ initialEmail: email, message });
    setView("login");
  };
  const handleSwitch = () => {
    setLogin({ initialEmail: "", message: "" });
    setView(isLogin ? "signup" : "login");
  };

  return (
    <Box
      component="main"
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      gap={1.5}
      minHeight="100vh"
      py={4}
    >
      <Card py={4}>
        <Logo component="h1" size="3.25rem" textAlign="center" mb={2} />
        {isLogin && <LoginForm {...login} onForgot={() => setView("forgot")} />}
        {view === "signup" && (
          <SignupForm
            onRegistered={finish("Account created. You can log in now.")}
          />
        )}
        {view === "forgot" && (
          <ForgotPasswordForm
            onReset={finish(
              "Password changed. Log in with your new password."
            )}
          />
        )}
      </Card>
      <Card py={2} textAlign="center">
        <Typography component="span">
          {isLogin && "Don't have an account?"}
          {view === "signup" && "Have an account?"}
          {view === "forgot" && "Remember your password?"}
        </Typography>
        <Button size="small" onClick={handleSwitch}>
          {isLogin ? "Sign up" : "Log in"}
        </Button>
      </Card>
    </Box>
  );
};

export default LoginPage;
