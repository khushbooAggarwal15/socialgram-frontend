import { useEffect, useState } from "react";
import { ArrowBack } from "@mui/icons-material";
import {
  Box,
  Button,
  IconButton,
  LinearProgress,
  Typography,
} from "@mui/material";
import { useDispatch } from "react-redux";
import * as yup from "yup";
import * as api from "api";
import FormMessage from "components/FormMessage";
import ImageDropzone from "components/ImageDropzone";
import { setLogin } from "state";
import { nameSchema, requiredText } from "utils/validation";
import Form from "./Form";

const STEPS = ["email", "code", "password", "name", "photo"];

const emailSchema = yup.object({
  email: requiredText("Email", 254).email("Enter a valid email"),
});
const codeSchema = yup.object({
  code: yup
    .string()
    .trim()
    .required("Code is required")
    .matches(/^\d{6}$/, "Enter the 6-digit code"),
});
const passwordSchema = yup.object({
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

const EMAIL_FIELDS = [
  {
    name: "email",
    label: "Email",
    type: "email",
    autoComplete: "email",
    autoFocus: true,
  },
];
const CODE_FIELDS = [
  {
    name: "code",
    label: "Confirmation code",
    autoComplete: "one-time-code",
    autoFocus: true,
    inputProps: { inputMode: "numeric" },
  },
];
const NAME_FIELDS = [
  {
    name: "firstName",
    label: "First name",
    autoComplete: "given-name",
    autoFocus: true,
  },
  { name: "lastName", label: "Last name", autoComplete: "family-name" },
];
const PASSWORD_FIELDS = [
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
const ResendButton = ({ initialWait, onResend }) => {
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

/** Asks one question per screen, in the same order as Instagram. */
const SignupForm = ({ onRegistered }) => {
  const dispatch = useDispatch();
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [resendIn, setResendIn] = useState(0);
  const [verificationToken, setVerificationToken] = useState("");
  const [passwords, setPasswords] = useState({
    password: "",
    confirmPassword: "",
  });
  const [name, setName] = useState({ firstName: "", lastName: "" });
  const [restartReason, setRestartReason] = useState("");

  const handleEmail = async (values) => {
    setRestartReason("");
    const data = await api.sendCode(values.email);
    setEmail(values.email);
    setResendIn(data.resendIn);
    setStep("code");
  };

  const handleCode = async ({ code }) => {
    const data = await api.verifyCode(email, code);
    setVerificationToken(data.verificationToken);
    setStep("password");
  };

  const handlePhoto = async ({ picture }) => {
    const { password } = passwords;
    try {
      await api.register(
        { ...name, email, password, picture },
        verificationToken
      );
    } catch (err) {
      // The verification ran out or the email was taken: verify again.
      if (err.status !== 403 && err.status !== 409) throw err;
      setRestartReason(err.message);
      setStep("email");
      return;
    }

    let session;
    try {
      session = await api.login({ email, password });
    } catch {
      // The account exists, so let the user log in themselves.
      onRegistered(email);
      return;
    }
    // Once the user is stored, App redirects to the home page.
    dispatch(setLogin(session));
  };

  const screens = {
    email: {
      title: "What's your email?",
      hint: "Enter an email where you can be contacted. We will send a code to it.",
      form: {
        fields: EMAIL_FIELDS,
        initialValues: { email },
        validationSchema: emailSchema,
        onSubmit: handleEmail,
        children: restartReason && (
          <FormMessage>{restartReason}</FormMessage>
        ),
      },
    },
    code: {
      title: "Enter the confirmation code",
      hint: `To confirm your account, enter the 6-digit code we sent to ${email}.`,
      back: "email",
      form: {
        fields: CODE_FIELDS,
        initialValues: { code: "" },
        validationSchema: codeSchema,
        onSubmit: handleCode,
      },
      footer: (
        <ResendButton
          initialWait={resendIn}
          onResend={async () => (await api.sendCode(email)).resendIn}
        />
      ),
    },
    // No way back from here: the code has been used.
    password: {
      title: "Create a password",
      hint: "Use at least 8 characters, with an uppercase and a lowercase letter, a number and a special character.",
      form: {
        fields: PASSWORD_FIELDS,
        initialValues: passwords,
        validationSchema: passwordSchema,
        onSubmit: (values) => {
          setPasswords(values);
          setStep("name");
        },
      },
    },
    name: {
      title: "What's your name?",
      hint: "This is how friends will find you.",
      back: "password",
      form: {
        fields: NAME_FIELDS,
        initialValues: name,
        validationSchema: nameSchema,
        onSubmit: (values) => {
          setName(values);
          setStep("photo");
        },
      },
    },
    photo: {
      title: "Add a profile picture",
      hint: "Help your friends recognize you. This is optional.",
      back: "name",
      form: {
        fields: [],
        initialValues: { picture: null },
        submitLabel: "Create account",
        onSubmit: handlePhoto,
        children: ({ values, setFieldValue }) => (
          <ImageDropzone
            file={values.picture}
            onSelect={(file) => setFieldValue("picture", file)}
            placeholder="Choose a photo"
            height={200}
          />
        ),
      },
    },
  };

  const { title, hint, back, form, footer } = screens[step];
  const position = STEPS.indexOf(step) + 1;

  return (
    <>
      <LinearProgress
        variant="determinate"
        value={(position / STEPS.length) * 100}
        aria-label={`Step ${position} of ${STEPS.length}`}
        sx={{ borderRadius: 1, mb: 2 }}
      />
      {back && (
        <IconButton
          aria-label="Back"
          edge="start"
          onClick={() => setStep(back)}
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
      <Form key={step} submitLabel="Next" {...form} />
      {footer && (
        <Box display="flex" flexDirection="column" mt={1}>
          {footer}
        </Box>
      )}
    </>
  );
};

export default SignupForm;
