import { useEffect, useState } from "react";
import { Box, Typography } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { fetchFriends } from "api";
import FriendButton from "components/FriendButton";
import UserRow from "components/UserRow";
import { showNotice } from "state";

const FriendListWidget = ({ userId, onSelect }) => {
  const [friends, setFriends] = useState(null);
  const dispatch = useDispatch();
  // Adding or removing a friend changes this list too, so load it again.
  const ownFriends = useSelector((state) => state.user?.friends);

  useEffect(() => {
    let isCurrent = true;
    fetchFriends(userId)
      .then((data) => isCurrent && setFriends(data))
      .catch(
        (err) => isCurrent && dispatch(showNotice({ message: err.message }))
      );
    return () => {
      isCurrent = false;
    };
  }, [userId, ownFriends, dispatch]);

  return (
    <Box display="flex" flexDirection="column" gap={1.5}>
      {friends?.length === 0 && (
        <Typography color="text.secondary">No friends yet</Typography>
      )}
      {friends?.map((friend) => {
        const name = `${friend.firstName} ${friend.lastName}`;
        return (
          <Box key={friend._id} display="flex" alignItems="center" gap={1}>
            <UserRow
              userId={friend._id}
              name={name}
              subtitle={friend.occupation}
              picturePath={friend.picturePath}
              onClick={onSelect}
            />
            <FriendButton friendId={friend._id} name={name} />
          </Box>
        );
      })}
    </Box>
  );
};

export default FriendListWidget;
