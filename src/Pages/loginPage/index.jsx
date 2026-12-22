import { useState } from "react";
import { Box, Button, Typography } from "@mui/material";
import Logo from "components/Logo";
import Form from "./Form";

const Card = (props) => (
  <Box
    width="100%"
    maxWidth={350}
    border={{ sm: 1 }}
    borderColor={{ sm: "divider" }}
    px={5}
    {...props}
  />
);

const LoginPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [registeredEmail, setRegisteredEmail] = useState("");

  const handleRegistered = (email) => {
    setRegisteredEmail(email);
    setIsLogin(true);
  };
  const handleSwitch = () => {
    setRegisteredEmail("");
    setIsLogin(!isLogin);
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
        {!isLogin && (
          <Typography
            color="text.secondary"
            fontSize={16}
            fontWeight={600}
            textAlign="center"
            mb={2}
          >
            Sign up to see photos from your friends.
          </Typography>
        )}
        <Form
          key={isLogin ? "login" : "register"}
          isLogin={isLogin}
          registeredEmail={registeredEmail}
          onRegistered={handleRegistered}
        />
      </Card>
      <Card py={2} textAlign="center">
        <Typography component="span">
          {isLogin ? "Don't have an account?" : "Have an account?"}
        </Typography>
        <Button size="small" onClick={handleSwitch}>
          {isLogin ? "Sign up" : "Log in"}
        </Button>
      </Card>
    </Box>
  );
};

export default LoginPage;
