import { useState } from "react";
import * as api from "api";
import FormMessage from "components/FormMessage";
import {
  codeSchema,
  CODE_FIELDS,
  emailSchema,
  EMAIL_FIELDS,
  passwordSchema,
  PASSWORD_FIELDS,
  ResendButton,
  StepScreen,
} from "./steps";

const STEPS = ["email", "code", "password"];

/** Confirms the email with a code, then asks for a new password. */
const ForgotPasswordForm = ({ onReset }) => {
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [resendIn, setResendIn] = useState(0);
  const [requestId, setRequestId] = useState("");
  const [verificationToken, setVerificationToken] = useState("");
  const [restartReason, setRestartReason] = useState("");

  const handlePassword = async ({ password }) => {
    try {
      await api.resetPassword({ email, password }, verificationToken);
    } catch (err) {
      // It took too long, so the email has to be confirmed again.
      if (err.status !== 403) throw err;
      setRestartReason(err.message);
      setStep("email");
      return;
    }
    onReset(email);
  };

  const screens = {
    email: {
      title: "Forgot your password?",
      hint: "Enter the email of your account. We will send you a code to choose a new password.",
      form: {
        fields: EMAIL_FIELDS,
        initialValues: { email },
        validationSchema: emailSchema,
        submitLabel: "Send code",
        onSubmit: async (values) => {
          setRestartReason("");
          const data = await api.forgotPassword(values.email);
          setEmail(values.email);
          setResendIn(data.resendIn);
          setRequestId(data.requestId);
          setStep("code");
        },
        children: restartReason && <FormMessage>{restartReason}</FormMessage>,
      },
    },
    code: {
      title: "Enter the confirmation code",
      hint: `Enter the 6-digit code we sent to ${email}.`,
      back: "email",
      form: {
        fields: CODE_FIELDS,
        initialValues: { code: "" },
        validationSchema: codeSchema,
        onSubmit: async ({ code }) => {
          const data = await api.verifyCode(requestId, email, code);
          setVerificationToken(data.verificationToken);
          setStep("password");
        },
      },
      footer: (
        <ResendButton
          initialWait={resendIn}
          onResend={async () => {
            const data = await api.forgotPassword(email);
            setRequestId(data.requestId);
            return data.resendIn;
          }}
        />
      ),
    },
    // No way back from here: the code has been used.
    password: {
      title: "Create a new password",
      hint: "You will be logged out on all your devices.",
      form: {
        fields: PASSWORD_FIELDS,
        initialValues: { password: "", confirmPassword: "" },
        validationSchema: passwordSchema,
        submitLabel: "Change password",
        onSubmit: handlePassword,
      },
    },
  };

  return (
    <StepScreen
      key={step}
      {...screens[step]}
      progress={{ position: STEPS.indexOf(step) + 1, total: STEPS.length }}
      onBack={setStep}
    />
  );
};

export default ForgotPasswordForm;
