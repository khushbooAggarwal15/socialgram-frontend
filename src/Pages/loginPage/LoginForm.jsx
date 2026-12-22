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

const LoginForm = ({ registeredEmail }) => {
  const dispatch = useDispatch();

  return (
    <Form
      fields={FIELDS}
      initialValues={{ email: registeredEmail, password: "" }}
      validationSchema={schema}
      submitLabel="Log in"
      // Once the user is stored, App redirects to the home page.
      onSubmit={async (values) => dispatch(setLogin(await api.login(values)))}
    >
      {registeredEmail && (
        <FormMessage isError={false}>
          Account created. You can log in now.
        </FormMessage>
      )}
    </Form>
  );
};

export default LoginForm;
