import { useState } from "react";
import { Alert, Box, Button, TextField } from "@mui/material";
import { Formik } from "formik";
import { useDispatch } from "react-redux";
import * as yup from "yup";
import * as api from "api";
import ImageDropzone from "components/ImageDropzone";
import { setLogin } from "state";

const requiredText = (label, max) =>
  yup
    .string()
    .trim()
    .required(`${label} is required`)
    .max(max, `Use at most ${max} characters`);

const registerSchema = yup.object({
  email: requiredText("Email", 254).email("Enter a valid email"),
  firstName: requiredText("First name", 50),
  lastName: requiredText("Last name", 50),
  password: yup
    .string()
    .required("Password is required")
    .min(5, "Use at least 5 characters")
    .max(72, "Use at most 72 characters"),
});

const loginSchema = yup.object({
  email: yup
    .string()
    .trim()
    .required("Email is required")
    .email("Enter a valid email"),
  password: yup.string().required("Password is required"),
});

const EMAIL = { name: "email", label: "Email", autoComplete: "email" };
const LOGIN_FIELDS = [
  EMAIL,
  {
    name: "password",
    label: "Password",
    type: "password",
    autoComplete: "current-password",
  },
];
const REGISTER_FIELDS = [
  EMAIL,
  { name: "firstName", label: "First name", autoComplete: "given-name" },
  { name: "lastName", label: "Last name", autoComplete: "family-name" },
  {
    name: "password",
    label: "Password",
    type: "password",
    autoComplete: "new-password",
  },
];

const Form = ({ isLogin, registeredEmail, onRegistered }) => {
  const [error, setError] = useState("");
  const dispatch = useDispatch();
  const fields = isLogin ? LOGIN_FIELDS : REGISTER_FIELDS;
  const initialValues = {
    ...Object.fromEntries(fields.map(({ name }) => [name, ""])),
    email: registeredEmail,
    ...(!isLogin && { picture: null }),
  };

  const handleSubmit = async (values) => {
    setError("");
    try {
      if (isLogin) {
        // Once the user is stored, App redirects to the home page.
        dispatch(setLogin(await api.login(values)));
      } else {
        await api.register(values);
        onRegistered(values.email);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={isLogin ? loginSchema : registerSchema}
      onSubmit={handleSubmit}
    >
      {({
        values,
        errors,
        touched,
        handleBlur,
        handleChange,
        handleSubmit: submitForm,
        setFieldValue,
        isSubmitting,
      }) => (
        <Box
          component="form"
          noValidate
          onSubmit={submitForm}
          display="flex"
          flexDirection="column"
          gap={1}
        >
          {!isLogin && (
            <ImageDropzone
              file={values.picture}
              onSelect={(file) => setFieldValue("picture", file)}
              placeholder="Add profile photo (optional)"
            />
          )}
          {fields.map((field) => (
            <TextField
              key={field.name}
              {...field}
              size="small"
              value={values[field.name]}
              onBlur={handleBlur}
              onChange={handleChange}
              error={Boolean(touched[field.name] && errors[field.name])}
              helperText={touched[field.name] && errors[field.name]}
              InputProps={{ sx: { bgcolor: "field" } }}
            />
          ))}
          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting}
            sx={{ mt: 1 }}
          >
            {isLogin ? "Log in" : "Sign up"}
          </Button>
          {error && <Alert severity="error">{error}</Alert>}
          {registeredEmail && !error && (
            <Alert severity="success">
              Account created. You can log in now.
            </Alert>
          )}
        </Box>
      )}
    </Formik>
  );
};

export default Form;
