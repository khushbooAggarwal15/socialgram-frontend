import { useState } from "react";
import { useDispatch } from "react-redux";
import * as api from "api";
import AvatarPicker from "components/AvatarPicker";
import FormMessage from "components/FormMessage";
import { setLogin } from "state";
import { nameSchema } from "utils/validation";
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

const STEPS = ["email", "code", "password", "name", "photo"];

const NAME_FIELDS = [
  {
    name: "firstName",
    label: "First name",
    autoComplete: "given-name",
    autoFocus: true,
  },
  { name: "lastName", label: "Last name", autoComplete: "family-name" },
];
/** Asks one question per screen, in the same order as Instagram. */
const SignupForm = ({ onRegistered }) => {
  const dispatch = useDispatch();
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [resendIn, setResendIn] = useState(0);
  const [requestId, setRequestId] = useState("");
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
    setRequestId(data.requestId);
    setStep("code");
  };

  const handleCode = async ({ code }) => {
    const data = await api.verifyCode(requestId, email, code);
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
          onResend={async () => {
            const data = await api.sendCode(email);
            setRequestId(data.requestId);
            return data.resendIn;
          }}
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
          <AvatarPicker
            file={values.picture}
            onSelect={(file) => setFieldValue("picture", file)}
            size={140}
          />
        ),
      },
    },
  };

  const position = STEPS.indexOf(step) + 1;
  return (
    <StepScreen
      key={step}
      {...screens[step]}
      progress={{ position, total: STEPS.length }}
      onBack={setStep}
    />
  );
};

export default SignupForm;
