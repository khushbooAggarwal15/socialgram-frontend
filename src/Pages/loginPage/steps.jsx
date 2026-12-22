/* Screens and fields shared by sign-up and by the forgotten password form. */
import { useEffect, useState } from "react";
import { ArrowBack } from "@mui/icons-material";
import {
  Box,
  Button,
  IconButton,
  LinearProgress,
  Typography,
} from "@mui/material";
import * as yup from "yup";
import FormMessage from "components/FormMessage";
import { requiredText } from "utils/validation";
import Form from "./Form";

export const emailSchema = yup.object({
  email: requiredText("Email", 254).email("Enter a valid email"),
});
export const codeSchema = yup.object({
  code: yup
    .string()
    .trim()
    .required("Code is required")
    .matches(/^\d{6}$/, "Enter the 6-digit code"),
});
export const passwordSchema = yup.object({
  password: yup
    .string()
    .required("Password is required")
    .min(8, "Use at least 8 characters")
    .matches(/[A-Z]/, "Add at least one uppercase letter (A-Z)")
    .matches(/[a-z]/, "Add at least one lowercase letter (a-z)")
    .matches(/\d/, "Add at least one number (0-9)")
    .matches(/[^A-Za-z0-9\s]/, "Add at least one special character, like ! or @")
    .max(72, "Use at most 72 characters"),
  confirmPassword: yup
    .string()
    .required("Enter your password again")
    .oneOf([yup.ref("password")], "Passwords do not match"),
});

export const EMAIL_FIELDS = [
  {
    name: "email",
    label: "Email",
    type: "email",
    autoComplete: "email",
    autoFocus: true,
  },
];
export const CODE_FIELDS = [
  {
    name: "code",
    label: "Confirmation code",
    autoComplete: "one-time-code",
    autoFocus: true,
    inputProps: { inputMode: "numeric" },
  },
];
export const PASSWORD_FIELDS = [
  {
    name: "password",
    label: "Password",
    type: "password",
    autoComplete: "new-password",
    autoFocus: true,
  },
  {
    name: "confirmPassword",
    label: "Re-enter password",
    type: "password",
    autoComplete: "new-password",
  },
];

/** "Resend code" button that stays disabled until the server allows another. */
export const ResendButton = ({ initialWait, onResend }) => {
  const [wait, setWait] = useState(initialWait);
  const [status, setStatus] = useState(null);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    if (wait <= 0) return undefined;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const handleClick = async () => {
    setStatus(null);
    setIsSending(true);
    try {
      setWait(await onResend());
      setStatus({ isError: false, message: "We sent you a new code." });
    } catch (err) {
      setStatus({ isError: true, message: err.message });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <>
      <Button size="small" disabled={wait > 0 || isSending} onClick={handleClick}>
        {wait > 0 ? `Resend code in ${wait}s` : "Resend code"}
      </Button>
      {status && (
        <FormMessage isError={status.isError}>{status.message}</FormMessage>
      )}
    </>
  );
};

/** One question, with the progress above it. `back` is the previous step. */
export const StepScreen = ({
  title,
  hint,
  back,
  form,
  footer,
  progress: { position, total },
  onBack,
}) => (
  <>
    <LinearProgress
      variant="determinate"
      value={(position / total) * 100}
      aria-label={`Step ${position} of ${total}`}
      sx={{ borderRadius: 1, mb: 2 }}
    />
    {back && (
      <IconButton
        aria-label="Back"
        edge="start"
        onClick={() => onBack(back)}
        sx={{ mb: 0.5 }}
      >
        <ArrowBack />
      </IconButton>
    )}
    <Typography component="h2" fontSize={22} fontWeight={700}>
      {title}
    </Typography>
    <Typography
      color="text.secondary"
      mt={0.5}
      mb={2.5}
      sx={{ overflowWrap: "anywhere" }}
    >
      {hint}
    </Typography>
    <Form submitLabel="Next" {...form} />
    {footer && (
      <Box display="flex" flexDirection="column" mt={1}>
        {footer}
      </Box>
    )}
  </>
);
