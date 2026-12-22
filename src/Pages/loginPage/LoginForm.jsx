import { Button } from "@mui/material";
import { useDispatch } from "react-redux";
import * as yup from "yup";
import * as api from "api";
import FormMessage from "components/FormMessage";
import { setLogin } from "state";
import Form from "./Form";

const schema = yup.object({
  email: yup
    .string()
    .trim()
    .required("Email is required")
    .email("Enter a valid email"),
  password: yup.string().required("Password is required"),
});

const FIELDS = [
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  {
    name: "password",
    label: "Password",
    type: "password",
    autoComplete: "current-password",
  },
];

const LoginForm = ({ initialEmail, message, onForgot }) => {
  const dispatch = useDispatch();

  return (
    <>
      <Form
        fields={FIELDS}
        initialValues={{ email: initialEmail, password: "" }}
        validationSchema={schema}
        submitLabel="Log in"
        // Once the user is stored, App redirects to the home page.
        onSubmit={async (values) => dispatch(setLogin(await api.login(values)))}
      >
        {message && <FormMessage isError={false}>{message}</FormMessage>}
      </Form>
      <Button fullWidth size="small" sx={{ mt: 1.5 }} onClick={onForgot}>
        Forgot password?
      </Button>
    </>
  );
};

export default LoginForm;
