import { useState } from "react";
import { Box, Button, TextField } from "@mui/material";
import { Formik } from "formik";
import FormMessage from "components/FormMessage";

// The label sits inside the box, so it never cuts through the border.
const FIELD_STYLES = {
  bgcolor: "field",
  border: 1,
  borderColor: "divider",
  borderRadius: 1,
  "&:hover, &.Mui-focused, &.Mui-disabled": { bgcolor: "field" },
  "&.Mui-focused": { borderColor: "text.secondary" },
  "&.Mui-error": { borderColor: "error.main" },
};

/**
 * The form used by log in and by every sign-up step. Errors thrown by onSubmit
 * are shown under the button. "children" may be a function of Formik's props.
 */
const Form = ({
  fields,
  initialValues,
  validationSchema,
  submitLabel,
  onSubmit,
  children,
}) => {
  const [error, setError] = useState("");

  const handleSubmit = async (values) => {
    setError("");
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={handleSubmit}
    >
      {(formik) => (
        <Box
          component="form"
          noValidate
          onSubmit={formik.handleSubmit}
          display="flex"
          flexDirection="column"
          gap={1.5}
        >
          {typeof children === "function" ? children(formik) : children}
          {fields.map((field) => {
            const message = formik.touched[field.name] && formik.errors[field.name];
            return (
              <TextField
                key={field.name}
                id={field.name}
                {...field}
                value={formik.values[field.name]}
                onBlur={formik.handleBlur}
                onChange={formik.handleChange}
                error={Boolean(message)}
                helperText={message}
                variant="filled"
                InputProps={{ disableUnderline: true, sx: FIELD_STYLES }}
              />
            );
          })}
          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={formik.isSubmitting}
          >
            {submitLabel}
          </Button>
          {error && <FormMessage>{error}</FormMessage>}
        </Box>
      )}
    </Formik>
  );
};

export default Form;
