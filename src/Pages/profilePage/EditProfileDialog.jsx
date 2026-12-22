import { Box, Button, Dialog, DialogTitle } from "@mui/material";
import { useDispatch } from "react-redux";
import * as yup from "yup";
import { updateUser } from "api";
import ImageDropzone from "components/ImageDropzone";
import Form from "Pages/loginPage/Form";
import { setUser, showNotice } from "state";
import { nameSchema } from "utils/validation";

const schema = nameSchema.shape({
  bio: yup.string().trim().max(150, "Use at most 150 characters"),
});

const FIELDS = [
  { name: "firstName", label: "First name", autoComplete: "given-name" },
  { name: "lastName", label: "Last name", autoComplete: "family-name" },
  { name: "bio", label: "Bio", multiline: true, minRows: 2 },
];

const EditProfileDialog = ({ user, onClose }) => {
  const dispatch = useDispatch();

  const handleSubmit = async (values) => {
    dispatch(setUser({ user: await updateUser(user._id, values) }));
    dispatch(showNotice({ message: "Profile saved", severity: "success" }));
    onClose();
  };

  return (
    <Dialog open fullWidth maxWidth="xs" onClose={onClose}>
      <DialogTitle textAlign="center" fontSize="1rem" fontWeight={600}>
        Edit profile
      </DialogTitle>
      <Box px={3} pb={2}>
        <Form
          fields={FIELDS}
          initialValues={{
            firstName: user.firstName,
            lastName: user.lastName,
            bio: user.bio ?? "",
            picture: null,
          }}
          validationSchema={schema}
          submitLabel="Save"
          onSubmit={handleSubmit}
        >
          {({ values, setFieldValue }) => (
            <ImageDropzone
              file={values.picture}
              onSelect={(file) => setFieldValue("picture", file)}
              placeholder={
                user.picturePath ? "Change profile photo" : "Add profile photo"
              }
            />
          )}
        </Form>
        <Button fullWidth color="inherit" onClick={onClose} sx={{ mt: 1 }}>
          Cancel
        </Button>
      </Box>
    </Dialog>
  );
};

export default EditProfileDialog;
