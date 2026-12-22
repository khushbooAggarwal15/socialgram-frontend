import { useEffect, useState } from "react";
import { Box, Typography } from "@mui/material";
import { useDispatch } from "react-redux";
import { fetchSuggestions } from "api";
import FriendButton from "components/FriendButton";
import UserRow from "components/UserRow";
import { showNotice } from "state";

const describe = ({ mutualCount, occupation }) => {
  if (mutualCount === 1) return "1 mutual friend";
  if (mutualCount > 1) return `${mutualCount} mutual friends`;
  return occupation || "Suggested for you";
};

/** People the signed-in user may know. Added people stay listed until reload. */
const SuggestionsWidget = ({ onChange }) => {
  const [users, setUsers] = useState([]);
  const dispatch = useDispatch();

  useEffect(() => {
    let isCurrent = true;
    fetchSuggestions()
      .then((data) => isCurrent && setUsers(data))
      .catch(
        (err) => isCurrent && dispatch(showNotice({ message: err.message }))
      );
    return () => {
      isCurrent = false;
    };
  }, [dispatch]);

  if (users.length === 0) return null;

  return (
    <Box display="flex" flexDirection="column" gap={1.5} textAlign="left">
      <Typography fontWeight={600} color="text.secondary">
        Suggested for you
      </Typography>
      {users.map((user) => {
        const name = `${user.firstName} ${user.lastName}`;
        return (
          <Box key={user._id} display="flex" alignItems="center" gap={1}>
            <UserRow
              userId={user._id}
              name={name}
              subtitle={describe(user)}
              picturePath={user.picturePath}
            />
            <FriendButton friendId={user._id} name={name} onChange={onChange} />
          </Box>
        );
      })}
    </Box>
  );
};

export default SuggestionsWidget;
