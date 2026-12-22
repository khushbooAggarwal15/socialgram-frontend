import { useState } from "react";
import { Button } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { toggleFriend } from "api";
import { setFriends, showNotice } from "state";

/**
 * Adds or removes a friend. Shows nothing for the signed-in user, or for
 * people who are friends already when "addOnly" is set.
 */
const FriendButton = ({ friendId, name, variant = "text", addOnly, onChange }) => {
  const [isSaving, setIsSaving] = useState(false);
  const dispatch = useDispatch();
  const userId = useSelector((state) => state.user?._id);
  const isFriend = useSelector((state) =>
    Boolean(state.user?.friends?.includes(friendId))
  );

  if (friendId === userId || (addOnly && isFriend)) return null;

  const handleToggle = async () => {
    setIsSaving(true);
    try {
      const { friends } = await toggleFriend(userId, friendId);
      dispatch(setFriends({ friends }));
      onChange?.();
    } catch (err) {
      dispatch(showNotice({ message: err.message }));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Button
      size="small"
      variant={variant}
      color={isFriend ? "inherit" : "primary"}
      aria-label={isFriend ? `Remove friend ${name}` : `Add friend ${name}`}
      disabled={isSaving}
      onClick={handleToggle}
      sx={{ flexShrink: 0 }}
    >
      {isFriend ? "Remove friend" : "Add friend"}
    </Button>
  );
};

export default FriendButton;
