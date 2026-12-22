import { Box } from "@mui/material";
import { useDispatch } from "react-redux";
import * as yup from "yup";
import { updateUser } from "api";
import AvatarPicker from "components/AvatarPicker";
import DialogShell from "components/DialogShell";
import Form from "Pages/loginPage/Form";
import { setUser, showNotice } from "state";
import { nameSchema } from "utils/validation";

const schema = nameSchema.shape({
  bio: yup.string().trim().max(150, "Use at most 150 characters"),
});

const FIELDS = [
  { name: "firstName", label: "First name", autoComplete: "given-name" },
  { name: "lastName", label: "Last name", autoComplete: "family-name" },
  { name: "bio", label: "Bio", multiline: true, minRows: 3 },
];

const EditProfileDialog = ({ user, onClose }) => {
  const dispatch = useDispatch();

  const handleSubmit = async (values) => {
    dispatch(setUser({ user: await updateUser(user._id, values) }));
    dispatch(showNotice({ message: "Profile saved", severity: "success" }));
    onClose();
  };

  return (
    <DialogShell title="Edit profile" maxWidth="xs" onClose={onClose}>
      <Box px={3} pt={1} pb={3}>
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
            <AvatarPicker
              file={values.picture}
              currentImage={user.picturePath}
              onSelect={(file) => setFieldValue("picture", file)}
            />
          )}
        </Form>
      </Box>
    </DialogShell>
  );
};

export default EditProfileDialog;
